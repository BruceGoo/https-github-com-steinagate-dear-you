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
  if (!/^[a-z][a-z0-9_]{0,63}$/.test(name)) return json({ ok: false, error: "bad_name" }, 400);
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
  try {
    if (env.DB) {
      await env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)").bind(id, name, path, propsJson, occurredAt, sid).run();
      if (Math.random() < 0.02) {
        // The record keeps 90 days; now and then one request sweeps what is older.
        const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000).toISOString();
        await env.DB.prepare("DELETE FROM shipsite_events WHERE occurred_at < ?").bind(cutoff).run().catch(() => null);
      }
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

function hex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
