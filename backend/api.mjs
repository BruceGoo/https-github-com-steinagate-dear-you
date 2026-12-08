// The site's /api routes (backend-contract.md). Each one answers its real state: a key, a payment
// platform or a store that is not connected answers the contract's honest error instead of failing.

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...headers } });
const fail = (error, status, extra = {}) => json({ ok: false, error, ...extra }, status);
const text = (value) => (typeof value === "string" ? value.trim() : "");

export function apiPath(pathname) {
  return pathname.startsWith("/api/");
}

const SESSION_COOKIE = "shipsite_session";
const clearCookies = `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
const PLAN_LIMITS = { free: { ai_cards: 0, greetings: 0 }, pro: { ai_cards: 60, greetings: 60 }, studio: { ai_cards: 200, greetings: 200 } };
const PERIOD_DAYS = { monthly: 30, yearly: 365 };
// The pricing contract's tiers, as the pages show them: one entry per monthly and annual tier.
const PLANS = [
  { id: "pro", tier_id: "pro", name: "AI 贺卡会员", period: "month", price_usd: 2.7, intro_price_usd: 1.4, entitlements: ["每月 60 张 AI 卡面、60 条祝福语", "保存 100 张贺卡", "全部 500 套模板"] },
  { id: "pro-annual", tier_id: "pro-annual", name: "AI 贺卡会员", period: "year", price_usd: 26.8, entitlements: ["每月 60 张 AI 卡面、60 条祝福语", "保存 100 张贺卡", "全部 500 套模板"] },
  { id: "studio", tier_id: "studio", name: "创意视频会员", period: "month", price_usd: 5.5, entitlements: ["每月 200 张 AI 卡面、200 条祝福语", "视频导出、优先生成", "保存 100 张贺卡"] },
  { id: "studio-annual", tier_id: "studio-annual", name: "创意视频会员", period: "year", price_usd: 54.9, entitlements: ["每月 200 张 AI 卡面、200 条祝福语", "视频导出、优先生成", "保存 100 张贺卡"] },
  { id: "pack-10", tier_id: "pack-10", name: "10 张 AI 贺卡包", period: "once", price_usd: 1.8, entitlements: ["10 张 AI 贺卡，不过期"] }
];
const memory = { contact: new Map(), ai: new Map() };

async function readJson(request) {
  try {
    const raw = await request.text();
    if (!raw.trim()) return {};
    const body = JSON.parse(raw);
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

const hex = (bytes) => Array.from(new Uint8Array((bytes.buffer ? bytes : new Uint8Array(bytes))), (byte) => byte.toString(16).padStart(2, "0")).join("");
const sha256 = async (value) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
const hmac = async (secret, value) => hex(await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]).then((key) => crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value))));
const cookieValue = (request, name) => (request.headers.get("cookie") ?? "").split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1) || "";
const id = (prefix) => `${prefix}${hex(crypto.getRandomValues(new Uint8Array(8)))}`;
const periodNow = () => new Date().toISOString().slice(0, 10);

// Best-effort per-isolate rate limit, for the limits the contract names.
function limited(map, key, max) {
  const now = Date.now();
  const hits = (map.get(key) || []).filter((time) => now - time < 3600000);
  if (hits.length >= max) return true;
  hits.push(now);
  map.set(key, hits);
  return false;
}

async function session(request, env) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token || !env.DB) return null;
  return env.DB.prepare("SELECT * FROM sessions WHERE token_hash = ? AND expires_at > ?").bind(await sha256(token), Date.now()).first().catch(() => null);
}

/** An annual tier has its monthly tier's limits; a pack adds 10 AI cards on top of free. */
function basePlan(plan) {
  return String(plan || "").replace(/-annual$/, "");
}
function limitsOf(plan) {
  const base = basePlan(plan);
  const limits = { ...(PLAN_LIMITS[base] || PLAN_LIMITS.free) };
  if (base === "pack-10") limits.ai_cards += 10;
  return limits;
}

async function planOf(env, row) {
  const sub = await env.DB.prepare("SELECT plan, renews_at FROM subscriptions WHERE account_id = ?").bind(row.account_id).first().catch(() => null);
  return sub && Date.parse(sub.renews_at) > Date.now() ? sub.plan : "free";
}

async function usageOf(env, accountId) {
  const period = periodNow().slice(0, 7);
  const row = await env.DB.prepare("SELECT ai_cards_used, greetings_used FROM usage_counters WHERE account_id = ? AND period = ?").bind(accountId, period).first().catch(() => null);
  return { period, ai_cards: row?.ai_cards_used || 0, greetings: row?.greetings_used || 0 };
}

async function bump(env, accountId, period, column) {
  await env.DB.prepare("INSERT INTO usage_counters (account_id, period, ai_cards_used, greetings_used) VALUES (?, ?, ?, ?) ON CONFLICT(account_id, period) DO UPDATE SET ai_cards_used = ai_cards_used + excluded.ai_cards_used, greetings_used = greetings_used + excluded.greetings_used")
    .bind(accountId, period, column === "ai_cards" ? 1 : 0, column === "greetings" ? 1 : 0).run().catch(() => null);
}

export async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "");
  const method = request.method;
  const ip = request.headers.get("cf-connecting-ip") || "unknown";

  // Sign-in: Google, once the owner saves this site's own client.
  if (path === "/api/auth/config") return json({ sign_in_ready: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET), provider: "google" });
  if (path === "/api/auth/me") {
    const row = await session(request, env);
    if (!row) return json({ signed_in: false, account_id: null, plan: null });
    return json({ signed_in: true, account_id: row.account_id, plan: planOf !== "free" ? await planOf(env, row) : "free", user: { email: row.email, name: row.name ?? null, picture: row.picture ?? null } });
  }
  if (path === "/api/auth/google/start" || path === "/api/auth/google/callback") {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return fail("not_connected", 503, { reason: "google_sign_in" });
    if (path.endsWith("/start")) return googleStart(request, env);
    return googleCallback(request, env);
  }
  if (path === "/api/auth/logout") {
    if (method !== "POST") return fail("method_not_allowed", 405);
    const browser = (request.headers.get("accept") ?? "").includes("text/html") && request.headers.get("x-requested-with") !== "fetch";
    if (browser) return new Response(null, { status: 303, headers: { Location: "/", "Set-Cookie": clearCookies } });
    return json({ ok: true }, 200, { "Set-Cookie": clearCookies });
  }

  // Payments. Without the owner's payment keys nothing is for sale: checkout says so.
  const stripeKey = env.STRIPE_SECRET_KEY || "";
  if (path === "/api/pay/status") return json({ keysBound: Boolean(stripeKey), mode: /^(sk|rk)_live_/.test(stripeKey) ? "live" : "test", provider: stripeKey ? "stripe" : null });
  if (path === "/api/pay/plan") {
    const row = await session(request, env);
    const plans = PLANS.map(({ id, tier_id, name, period, price_usd, entitlements }) => ({ id, tier_id, name, period, price_usd, entitlements }));
    if (!row) return json({ plan: "free", ai_card_allowance: 0, ai_card_used: 0, greeting_allowance: 0, greeting_used: 0, plans });
    const plan = await planOf(env, row);
    const limits = limitsOf(plan);
    const used = await usageOf(env, row.account_id);
    return json({ plan, ai_card_allowance: limits.ai_cards, ai_card_used: used.ai_cards, greeting_allowance: limits.greetings, greeting_used: used.greetings, plans });
  }
  if (path === "/api/pay/checkout") {
    if (method !== "POST") return fail("method_not_allowed", 405);
    const row = await session(request, env);
    if (!row) return fail("sign_in_required", 401);
    if (!stripeKey) return fail("pay_not_connected", 503);
    const body = await readJson(request);
    const plan = text(body?.plan);
    const isPack = plan === "pack-10";
    const period = isPack ? "once" : text(body?.period) === "yearly" ? "yearly" : "monthly";
    const priceId = env[`STRIPE_PRICE_${plan.replace(/-/g, "_").toUpperCase()}_${period.toUpperCase()}`];
    if (!PLANS.some((p) => p.id === plan) || !priceId) return fail("unknown_plan", 400);
    if (limited(memory.ai, `checkout:${row.account_id}`, 6)) return fail("rate_limited", 429);
    const origin = url.origin;
    const params = new URLSearchParams({
      mode: "subscription",
      "line_items[0][price]": priceId,
      success_url: `${origin}/api/pay/return?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing/`,
      client_reference_id: row.account_id,
      "subscription_data[metadata][account_id]": row.account_id,
      "subscription_data[metadata][plan]": plan,
      "subscription_data[metadata][period]": period,
    });
    const before = await env.DB.prepare("SELECT account_id FROM subscriptions WHERE account_id = ?").bind(row.account_id).first().catch(() => null);
    if (!before && env.STRIPE_PROMO_FIRST_TIME) params.set("subscription_data[promotion_code]", env.STRIPE_PROMO_FIRST_TIME);
    const created = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { Authorization: `Bearer ${stripeKey}`, "Content-Type": "application/x-www-form-urlencoded" }, body: params }).then((res) => res.json()).catch(() => null);
    if (!created?.url) return fail("checkout_failed", 502);
    return json({ checkout_url: created.url, id: created.id });
  }
  if (path === "/api/pay/webhook") {
    if (method !== "POST") return fail("method_not_allowed", 405);
    const event = await readStripeEvent(request, env);
    if (!event) return fail("bad_signature", 400);
    await applyStripeEvent(env, event, stripeKey);
    return json({ received: true });
  }
  if (path === "/api/pay/return") {
    return new Response(null, { status: 303, headers: { Location: "/?paid=1" } });
  }
  if (path === "/api/pay/portal") {
    if (method !== "POST") return fail("method_not_allowed", 405);
    const row = await session(request, env);
    if (!row) return fail("sign_in_required", 401);
    const sub = await env.DB.prepare("SELECT customer_id FROM subscriptions WHERE account_id = ?").bind(row.account_id).first().catch(() => null);
    if (!stripeKey || !sub?.customer_id) return fail("pay_not_connected", 503);
    const origin = url.origin;
    const portal = await fetch("https://api.stripe.com/v1/billing_portal/sessions", { method: "POST", headers: { Authorization: `Bearer ${stripeKey}`, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ customer: sub.customer_id, return_url: `${origin}/pricing/` }) }).then((res) => res.json()).catch(() => null);
    if (!portal?.url) return fail("portal_failed", 502);
    return json({ portal_url: portal.url });
  }
  if (path.startsWith("/api/pay/")) return fail("not_found", 404);

  // AI: the owner's provider keys do the work; without them the route says so.
  if (path === "/api/ai/card" || path === "/api/ai/greeting") {
    if (method !== "POST") return fail("method_not_allowed", 405);
    const row = await session(request, env);
    if (!row) return fail("sign_in_required", 401);
    const plan = await planOf(env, row);
    const limits = limitsOf(plan);
    if (plan === "free") return fail("upgrade_required", 402, { plan });
    if (limited(memory.ai, `${path}:${row.account_id}`, 10)) return fail("rate_limited", 429);
    const body = await readJson(request);
    if (!body) return fail("bad_request", 400);
    const used = await usageOf(env, row.account_id);
    let result;
    if (path.endsWith("/card")) {
      if (used.ai_cards >= limits.ai_cards) return fail("allowance_exceeded", 429, { ai_card_used: used.ai_cards, ai_card_allowance: limits.ai_cards });
      const theme = text(body.theme).slice(0, 60);
      const prompt = text(body.prompt).slice(0, 1000) || theme;
      if (!prompt) return fail("bad_request", 400);
      if (!env.REPLICATE_API_TOKEN) return fail("replicate_not_connected", 503);
      try {
        result = { image_url: await aiCard(env, theme, prompt), ai_card_used: used.ai_cards + 1, ai_card_allowance: limits.ai_cards };
        await bump(env, row.account_id, used.period, "ai_cards");
      } catch (error) {
        console.error(`ai-failed card: ${error?.message ?? error}`);
        return fail("provider_failed", 502);
      }
    } else {
      if (used.greetings >= limits.greetings) return fail("allowance_exceeded", 429, { greeting_used: used.greetings, greeting_allowance: limits.greetings });
      if (!env.LLM_API_KEY) return fail("gemini_not_connected", 503);
      try {
        result = { greeting: await aiGreeting(env, body), greeting_used: used.greetings + 1 };
        await bump(env, row.account_id, used.period, "greetings");
      } catch (error) {
        console.error(`ai-failed greeting: ${error?.message ?? error}`);
        return fail("provider_failed", 502);
      }
    }
    return json({ ok: true, ...result });
  }

  // Saved cards are a paid feature and belong to an account.
  if (path === "/api/cards") {
    const row = await session(request, env);
    if (!row) return fail("sign_in_required", 401);
    if ((await planOf(env, row)) === "free") return fail("upgrade_required", 402);
    if (method === "GET") {
      const rows = await env.DB.prepare("SELECT id, link_payload, created_at FROM saved_cards WHERE account_id = ? ORDER BY created_at DESC").bind(row.account_id).all();
      return json({ ok: true, cards: rows.results });
    }
    if (method === "POST") {
      const body = await readJson(request);
      const linkPayload = text(body?.link_payload);
      if (!linkPayload) return fail("bad_request", 400);
      if (linkPayload.length > 2000) return fail("too_long", 413);
      const cardId = id("c_");
      await env.DB.prepare("INSERT INTO saved_cards (id, account_id, link_payload, created_at) VALUES (?, ?, ?, ?)").bind(cardId, row.account_id, linkPayload, new Date().toISOString()).run();
      return json({ ok: true, id: cardId });
    }
    return fail("method_not_allowed", 405);
  }
  if (path.startsWith("/api/cards/")) {
    const row = await session(request, env);
    if (!row) return fail("sign_in_required", 401);
    if ((await planOf(env, row)) === "free") return fail("upgrade_required", 402);
    if (method !== "DELETE") return fail("method_not_allowed", 405);
    const gone = await env.DB.prepare("DELETE FROM saved_cards WHERE id = ? AND account_id = ?").bind(decodeURIComponent(path.slice("/api/cards/".length)), row.account_id).run().catch(() => null);
    if (!gone?.meta?.changes) return fail("not_found", 404);
    return json({ ok: true });
  }

  if (path === "/api/_site/contact") return contact(request, env, ip);
  return fail("not_found", 404, { route: path });
}

async function googleStart(request, env) {
  const origin = new URL(request.url).origin;
  const state = hex(crypto.getRandomValues(new Uint8Array(16)));
  const verifier = hex(crypto.getRandomValues(new Uint8Array(32)));
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const challenge = btoa(String.fromCharCode(...digest)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const target = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  target.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  target.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
  target.searchParams.set("response_type", "code");
  target.searchParams.set("scope", "openid email profile");
  target.searchParams.set("state", state);
  target.searchParams.set("code_challenge", challenge);
  target.searchParams.set("code_challenge_method", "S256");
  const cookie = `shipsite_oauth=${state}.${verifier}; Path=/; Max-Age=600; HttpOnly; Secure; SameSite=Lax`;
  return new Response(null, { status: 302, headers: { Location: target.toString(), "Set-Cookie": cookie } });
}

async function googleCallback(request, env) {
  const url = new URL(request.url);
  const saved = cookieValue(request, "shipsite_oauth").split(".");
  const origin = url.origin;
  const failPage = () => new Response(null, { status: 303, headers: { Location: "/?signin=failed", "Set-Cookie": "shipsite_oauth=; Path=/; Max-Age=0; Secure; SameSite=Lax" } });
  if (!env.DB || saved.length !== 2 || !saved[0] || saved[0] !== url.searchParams.get("state") || !url.searchParams.get("code")) return failPage();
  const token = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code: url.searchParams.get("code"), client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: `${origin}/api/auth/google/callback`, grant_type: "authorization_code", code_verifier: saved[1] }) }).then((res) => res.json()).catch(() => null);
  let claims = null;
  try {
    claims = token?.id_token ? JSON.parse(atob(token.id_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))) : null;
  } catch {
    claims = null;
  }
  if (!claims?.email_verified || !claims.email) return failPage();
  const token2 = hex(crypto.getRandomValues(new Uint8Array(32)));
  // One account per email address, so a plan bought earlier is still there after signing in again.
  const known = await env.DB.prepare("SELECT account_id FROM sessions WHERE email = ? ORDER BY expires_at DESC LIMIT 1").bind(claims.email).first().catch(() => null);
  const accountId = known?.account_id || id("acc_");
  await env.DB.prepare("INSERT INTO sessions (id, account_id, token_hash, email, name, picture, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(id("sess_"), accountId, await sha256(token2), claims.email, claims.name ?? null, claims.picture ?? null, Date.now() + 30 * 86400000).run();
  return new Response(null, { status: 303, headers: { Location: "/", "Set-Cookie": `${SESSION_COOKIE}=${token2}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax` } });
}

async function readStripeEvent(request, env) {
  const signature = request.headers.get("stripe-signature") || "";
  const parts = Object.fromEntries(signature.split(",").map((part) => part.split("=")).filter((part) => part.length === 2));
  if (!env.STRIPE_WEBHOOK_SECRET || !parts.t || !parts.v1 || Math.abs(Date.now() / 1000 - Number(parts.t)) > 300) return null;
  const payload = await request.text();
  if ((await hmac(env.STRIPE_WEBHOOK_SECRET, `${parts.t}.${payload}`)) !== parts.v1) return null;
  try {
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

// A signed Stripe event updates the subscription table and, on a renewal, starts the period's counters again.
async function applyStripeEvent(env, event, stripeKey) {
  if (!env.DB || !["checkout.session.completed", "customer.subscription.updated", "customer.subscription.deleted"].includes(event.type)) return;
  const stripe = async (path) => fetch(`https://api.stripe.com/v1${path}`, { headers: { Authorization: `Bearer ${stripeKey}` } }).then((res) => res.json()).catch(() => null);
  let meta;
  let sub;
  if (event.type === "checkout.session.completed") {
    const object = event.data.object;
    meta = object.subscription_data?.metadata || object.metadata || {};
    sub = object.subscription ? await stripe(`/subscriptions/${object.subscription}`) : null;
  } else {
    sub = event.data.object;
    meta = sub.metadata || {};
  }
  const accountId = meta.account_id;
  const plan = meta.plan;
  if (!accountId || !PLAN_LIMITS[plan] || plan === "free" || !sub) return;
  const ended = event.type === "customer.subscription.deleted" || sub.status === "canceled" || sub.status === "incomplete_expired";
  const renewsAt = ended ? new Date().toISOString() : new Date((sub.current_period_end || Date.now() / 1000 + 30 * 86400) * 1000).toISOString();
  const before = await env.DB.prepare("SELECT renews_at, plan FROM subscriptions WHERE account_id = ?").bind(accountId).first().catch(() => null);
  const changed = !before || before.plan !== plan || before.renews_at !== renewsAt;
  await env.DB.prepare("INSERT INTO subscriptions (account_id, plan, period, renews_at, pack_credits, customer_id, subscription_id) VALUES (?, ?, ?, ?, 0, ?, ?) ON CONFLICT(account_id) DO UPDATE SET plan = excluded.plan, period = excluded.period, renews_at = excluded.renews_at, customer_id = excluded.customer_id, subscription_id = excluded.subscription_id")
    .bind(accountId, plan, meta.period || "monthly", renewsAt, sub.customer || null, sub.id).run();
  if (changed && !ended) await env.DB.prepare("UPDATE usage_counters SET ai_cards_used = 0, greetings_used = 0 WHERE account_id = ? AND period = ?").bind(accountId, periodNow().slice(0, 7)).run().catch(() => null);
}

async function aiCard(env, theme, prompt) {
  const headers = { Authorization: `Bearer ${env.REPLICATE_API_TOKEN}`, "Content-Type": "application/json", Prefer: "wait" };
  const model = env.REPLICATE_MODEL || "black-forest-labs/flux-schnell";
  const subject = theme ? `${theme} greeting card artwork, ` : "";
  const run = await fetch(`https://api.replicate.com/v1/models/${model}/predictions`, { method: "POST", headers, body: JSON.stringify({ input: { prompt: `Paper-cut style ${subject}layered colored paper collage, soft shadows between the layers, no text, ${prompt}`, aspect_ratio: "4:5", num_outputs: 1 } }) }).then((res) => res.json());
  if (!run.output) throw new Error(run.detail ? JSON.stringify(run.detail) : "no_output");
  const output = Array.isArray(run.output) ? run.output[0] : run.output;
  if (typeof output !== "string" || !output) throw new Error("no_output");
  return output;
}

async function aiGreeting(env, body) {
  const details = [text(body.occasion), text(body.recipient) ? `收卡人：${text(body.recipient)}` : "", text(body.style) ? `语气：${text(body.style)}` : ""].filter(Boolean);
  const reply = await fetch(`${(env.LLM_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai").replace(/\/$/, "")}/chat/completions`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.LLM_API_KEY}` }, body: JSON.stringify({ model: env.LLM_MODEL || "gemini-2.5-flash", temperature: 0.9, response_format: { type: "json_object" }, messages: [{ role: "system", content: '为电子贺卡写一条中文祝福语，60 字以内，温暖具体，不用标题不用落款。只输出 JSON：{"greeting": "祝福语"}。' }, { role: "user", content: details.join("；") || "通用节日" }] }) }).then((res) => res.json());
  const greeting = JSON.parse(reply?.choices?.[0]?.message?.content || "{}").greeting;
  if (typeof greeting !== "string" || !greeting.trim()) throw new Error("no_greeting");
  return greeting.trim().slice(0, 300);
}

async function contact(request, env, ip) {
  if (request.method !== "POST") return fail("method_not_allowed", 405);
  if (limited(memory.contact, ip, 5)) return fail("rate_limited", 429);
  const body = await readJson(request) || {};
  const email = text(body.email).slice(0, 200);
  const message = text(body.message).slice(0, 5000);
  const topic = text(body.topic).slice(0, 60);
  if (!message) return fail("message_required", 400);
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail("email_invalid", 400);
  const createdAt = new Date().toISOString();
  const record = { id: id("msg_"), email, topic, message, created_at: createdAt };
  // The messages belong in the site's database; until the owner's account can hold one, the bucket keeps them.
  if (env.DB) {
    try {
      await env.DB.prepare("INSERT INTO shipsite_contact_messages (id, email, topic, message, created_at) VALUES (?, ?, ?, ?, ?)").bind(record.id, email, topic, message, createdAt).run();
      return json({ ok: true, id: record.id });
    } catch (error) {
      console.error(`contact-store-failed: ${error?.message ?? error}`);
    }
  }
  if (env.CONTACT_STORE) {
    try {
      await env.CONTACT_STORE.put(`messages/${createdAt}/${record.id}.json`, JSON.stringify(record));
      return json({ ok: true, id: record.id });
    } catch (error) {
      console.error(`contact-store-failed: ${error?.message ?? error}`);
    }
  }
  return fail("store_unavailable", 503);
}
