// POST /api/_site/events (owner-accounts.md, Events): the page's own events, stored as shipsite_events rows in the
// contract's shape (id, name, path, props JSON text, occurred_at ISO, sid), which Shipsite's copy reads.
// The Worker's payment code alone writes the four payment names, straight into the store.

const REFUSED = ["purchase", "refund", "checkout_started", "checkout_completed"];
const MAX_PROPS = 2000;
const RETENTION_DAYS = 90;

export function isEventsPath(path) {
  return path === "/api/_site/events";
}

export async function events(request, env, json) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!env.DB && !env.EVENT_STORE) return json({ ok: false, error: "store_unavailable" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  const name = typeof body?.name === "string" ? body.name : "";
  if (!/^[a-z][a-z0-9_]{1,39}$/.test(name)) return json({ ok: false, error: "bad_name" }, 400);
  if (REFUSED.includes(name)) return json({ ok: false, error: "reserved_name" }, 400);
  const props = body.props && typeof body.props === "object" && !Array.isArray(body.props) ? body.props : {};
  const clean = {};
  for (const [key, value] of Object.entries(props).slice(0, 30)) {
    if (!/^[a-z0-9_]{1,64}$/i.test(key)) continue;
    if (["string", "number", "boolean"].includes(typeof value)) clean[key] = String(value).slice(0, 500);
  }
  let propsJson = JSON.stringify(clean);
  if (propsJson.length > MAX_PROPS) propsJson = JSON.stringify({ truncated: true });
  const id = `evt_${hex(crypto.getRandomValues(new Uint8Array(8)))}`;
  const occurredAt = typeof body?.occurred_at === "string" && !Number.isNaN(Date.parse(body.occurred_at)) ? new Date(body.occurred_at).toISOString() : new Date().toISOString();
  const path = typeof body?.path === "string" ? body.path.slice(0, 2048) : "";
  const sid = typeof body?.sid === "string" && /^[0-9a-f]{16}$/.test(body.sid) ? body.sid : null;
  const insert = () =>
    env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)").bind(id, name, path, propsJson, occurredAt, sid).run();
  try {
    if (env.DB) {
      try {
        await insert();
      } catch (err) {
        // A database created after the migration ran, or an older table of another shape: make the table
        // the contract's shape (keeping the rows already there) and write the event once more.
        if (!/no such table|has no column/i.test(String(err?.message ?? err))) throw err;
        READY.delete(env);
        await ensureTable(env);
        await insert();
      }
      if (Math.random() < 0.02) {
        // The record keeps 90 days; now and then one request sweeps what is older.
        const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000).toISOString();
        await env.DB.prepare("DELETE FROM shipsite_events WHERE occurred_at < ?").bind(cutoff).run().catch(() => null);
      }
      try { await backfill(env); } catch { /* the next request tries again */ }
    } else if (env.EVENT_STORE) {
      // Only without a D1 binding (local development): the same row as one JSON object.
      await env.EVENT_STORE.put(`events/${occurredAt.slice(0, 7)}/${occurredAt}/${id}.json`, JSON.stringify({ id, name, path, props: propsJson, occurred_at: occurredAt, sid }));
    }
  } catch {
    // The store refused (a transient fault): the event is dropped, never an error to the page,
    // whose own job does not depend on it.
    return json({ ok: true, stored: false });
  }
  return json({ ok: true, stored: true });
}

// Before this site had its D1 binding, events went to the R2 EVENT_STORE as one JSON object each. Once the
// binding exists they are copied into shipsite_events (INSERT OR IGNORE: an id already there is kept), once per
// isolate, in batches, so no stored row is lost. A failure leaves them for the next request; a pass that
// hit its limit continues after the key it stopped at, and the next request goes on from there.
// State survives only in this isolate, so the pass starts again in the next one; INSERT OR IGNORE keeps that harmless.
// The table in the contract's shape, as migrations/0005_events.sql makes it. Once per isolate and binding;
// a table that already exists keeps its rows and only gains a column it lacks.
const READY = new WeakSet();
const COLUMNS = ["id", "name", "path", "props", "occurred_at", "sid"];
export async function ensureTable(env) {
  if (READY.has(env)) return;
  const db = env.DB;
  const columns = new Set(
    ((await db.prepare("PRAGMA table_info(shipsite_events)").all().catch(() => ({ results: [] }))).results ?? []).map(
      (c) => String(c.name),
    ),
  );
  if (columns.size === 0) {
    await db
      .prepare(
        "CREATE TABLE shipsite_events (id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT, props TEXT, occurred_at TEXT, sid TEXT)",
      )
      .run();
  } else {
    for (const column of COLUMNS) {
      if (!columns.has(column)) {
        const type = column === "name" ? "TEXT NOT NULL DEFAULT ''" : "TEXT";
        await db.prepare(`ALTER TABLE shipsite_events ADD COLUMN ${column} ${type}`).run();
      }
    }
  }
  await db.prepare("CREATE INDEX IF NOT EXISTS shipsite_events_occurred ON shipsite_events (occurred_at)").run();
  READY.add(env);
}

let backfillAt = null; // the R2 key after which a pass that hit its row limit continues (null: from the start)
const BACKFILLED = new WeakSet();
async function backfill(env) {
  if (!env.EVENT_STORE || BACKFILLED.has(env)) return;
  const rows = [];
  let more = false;
  let startAfter = backfillAt;
  for (let year = new Date().getUTCFullYear(); year >= 2020 && !more; year--) {
    const prefix = `events/${year}-`;
    let cursor;
    do {
      const page = await env.EVENT_STORE.list({ prefix, cursor });
      for (const object of page.objects) {
        if (startAfter) { if (object.key === startAfter) startAfter = null; continue; }
        if (rows.length >= 400) { more = true; backfillAt = object.key; break; }
        let row = null;
        try { const stored = await env.EVENT_STORE.get(object.key); row = stored ? JSON.parse(await stored.text()) : null; } catch { row = null; }
        if (row && typeof row.id === "string" && /^[a-z][a-z0-9_]{1,39}$/.test(String(row.name))) rows.push(row);
      }
      cursor = page.truncated ? page.cursor : undefined;
    } while (!more && cursor);
  }
  if (rows.length) {
    const statements = rows.map((row) =>
      env.DB.prepare("INSERT OR IGNORE INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(row.id, String(row.name), typeof row.path === "string" ? row.path : "", typeof row.props === "string" ? row.props : JSON.stringify(row.props ?? {}), typeof row.occurred_at === "string" ? row.occurred_at : "", typeof row.sid === "string" ? row.sid : null));
    await env.DB.batch(statements);
  }
  if (!more) { backfillAt = null; BACKFILLED.add(env); }
}

function hex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
