// The site's event helper (owner-accounts.md, Analytics): page_view per page load, the tool's
// task_start / task_complete / task_error / export with an in-memory attempt id, and the selling
// funnel delegate, copied unchanged. Events go to the site's own Worker at POST /api/_site/events.
export type EventProps = Record<string, string | number | boolean>;
type FunnelState = { version: string; ref: string; events: unknown[] };

export function track(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({ name, props });
  const url = "/api/_site/events";
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "application/json" }))) return;
  } catch {}
  fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
}

let attemptId = "";
const toolState = { started: false };

/** The tool reports its own start, result and error through these. */
export function toolEvent(kind: "task_start" | "task_complete" | "task_error" | "export", extra: EventProps = {}): void {
  if (!attemptId) attemptId = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
  if (kind === "task_start") {
    const first = !toolState.started;
    toolState.started = true;
    track("task_start", { attempt_id: attemptId, ...(first ? {} : { retry: true }), ...extra });
  } else track(kind, { attempt_id: attemptId, ...extra });
}

export function installShipsiteFunnel(track: (name: string, props: EventProps) => void): FunnelState | null {
  if (typeof window === "undefined" || typeof document === "undefined") return null;
  const w = window as unknown as { __shipsiteFunnel?: FunnelState };
  if (w.__shipsiteFunnel) return w.__shipsiteFunnel;
  var MOMENTS = ["wait", "limit", "result", "export", "return", "page"];
  var TAG = /^[a-z0-9][a-z0-9_.-]{0,39}$/i;
  var VARIANT = /^(?:[a-z0-9][a-z0-9_.-]{0,39}|[a-z][a-z0-9_]{2,15}:[a-z][a-z0-9_]{0,7}(?:,[a-z][a-z0-9_]{2,15}:[a-z][a-z0-9_]{0,7})*)$/;
  var ref = Array.from(crypto.getRandomValues(new Uint8Array(8)), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  var state: FunnelState = { version: "selling-funnel.v1", ref: ref, events: [] };
  w.__shipsiteFunnel = state;
  function own(el: Element): Record<string, string> {
    var out: Record<string, string> = {};
    var moment = el.getAttribute("data-shipsite-moment");
    if (moment && MOMENTS.indexOf(moment) >= 0) out.moment = moment;
    var offer = el.getAttribute("data-shipsite-offer");
    if (offer && TAG.test(offer)) out.offer_id = offer;
    var variant = el.getAttribute("data-shipsite-variant");
    if (variant && variant.length <= 80 && VARIANT.test(variant)) out.variant = variant;
    return out;
  }
  function tagsOf(el: Element): Record<string, string> {
    var out = own(el);
    var wall = el.closest("[data-shipsite-paywall]");
    if (wall && wall !== el) { var w2 = own(wall); for (var key in w2) if (!(key in out)) out[key] = w2[key]; }
    return out;
  }
  function report(name: string, props: Record<string, string>) {
    var body = Object.assign({}, props, { ref: ref });
    state.events.push({ name: name, props: body, at: new Date().toISOString() });
    try { track(name, body); } catch (e) {}
  }
  function decorate(a: Element | null) {
    if (!a || !(a instanceof HTMLAnchorElement) || !a.getAttribute("href")) return;
    try {
      var url = new URL(a.getAttribute("href") || "", window.location.href);
      if (url.origin !== window.location.origin) return;
      var t = tagsOf(a);
      url.searchParams.set("sfr", ref);
      if (t.offer_id) url.searchParams.set("offer", t.offer_id);
      if (t.variant) url.searchParams.set("variant", t.variant);
      if (t.moment) url.searchParams.set("moment", t.moment);
      var next = url.pathname + url.search + url.hash;
      if (a.getAttribute("href") !== next) a.setAttribute("href", next);
    } catch (e) {}
  }
  function shown(el: Element): boolean {
    if (el.closest("[hidden]") || el.closest("[aria-hidden=true]")) return false;
    var r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return false;
    var s = getComputedStyle(el);
    return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity || 1) > 0;
  }
  var showing = new WeakSet<Element>();
  function scan() {
    document.querySelectorAll("[data-shipsite-paywall]").forEach(function (el) {
      var now = shown(el);
      if (now && !showing.has(el)) { showing.add(el); report("paywall_shown", tagsOf(el)); }
      else if (!now && showing.has(el)) showing.delete(el);
    });
    document.querySelectorAll("a[data-shipsite-cta]").forEach(decorate);
  }
  document.addEventListener("click", function (event) {
    var target = event.target;
    var el = target instanceof Element && target.closest ? target.closest("[data-shipsite-cta]") : null;
    if (!el) return;
    var a = el.closest("a[href]");
    if (a) decorate(a);
    report("cta_click", tagsOf(el));
  }, true);
  var pending = false;
  function later() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; scan(); });
  }
  new MutationObserver(later).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class", "style", "open", "data-state", "aria-hidden"] });
  document.addEventListener("transitionend", later, true);
  document.addEventListener("animationend", later, true);
  window.addEventListener("load", later);
  scan();
  return state;
}

let installed = false;
/** Called once from a client component mounted on every page. */
export function installAnalytics(): void {
  if (typeof window === "undefined" || installed) return;
  installed = true;
  installShipsiteFunnel(track);
  track("page_view", { path: new URL(document.URL).pathname });
}
