// POST /api/_site/events (owner-accounts.md, Analytics): the page's own events, stored as shipsite_events rows.
// The Worker's payment code alone writes the four payment names, straight into the store.

const REFUSED = ["purchase", "refund", "checkout_started", "checkout_completed"];
const MAX_PROPS = 2000;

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
  const createdAt = new Date().toISOString();
  const ip = (request.headers.get("cf-connecting-ip") || "").slice(0, 64);
  try {
    if (env.DB) {
      await env.DB.prepare("INSERT INTO shipsite_events (id, name, props, ip, created_at) VALUES (?, ?, ?, ?, ?)").bind(id, name, propsJson, ip, createdAt).run();
    } else {
      await env.EVENT_STORE.put(`events/${createdAt.slice(0, 7)}/${createdAt}/${id}.json`, JSON.stringify({ id, name, props: clean, ip, created_at: createdAt }));
    }
  } catch {
    return json({ ok: false, error: "store_failed" }, 503);
  }
  return json({ ok: true });
}

function hex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
