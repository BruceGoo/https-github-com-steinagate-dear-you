// Writes lib/shipsite-funnel.js, the selling funnel's marks that components/SiteEvents.tsx imports
// (its declaration is lib/shipsite-funnel.d.ts). The platform used to emit it at build time; the
// template ships without it, so the site writes it itself before `next build`.
import { writeFileSync } from "node:fs";
import { existsSync, readFileSync } from "node:fs";

const target = new URL("../lib/shipsite-funnel.js", import.meta.url);
// The platform ships the kit's own newer file and rewrites it on every build: it is kept as it is, and
// this site's substitute is written only while the file is missing.
if (existsSync(target) && /selling-funnel\.ts/.test(readFileSync(target, "utf8"))) process.exit(0);

const source = `// The selling funnel's marks (platform-owned measurement kit: rewritten on every build by
// scripts/emit-funnel-module.mjs). Reports paywall_shown for each element carrying data-shipsite-paywall
// once per page load, and cta_click for a press on data-shipsite-cta, with the marks' moment, offer and variant.
var TAG = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

function tagsOf(el) {
  var get = function (name) {
    var v = el.getAttribute(name) || "";
    return TAG.test(v) ? v : "";
  };
  return { moment: get("data-shipsite-moment"), offer: get("data-shipsite-offer"), variant: get("data-shipsite-variant") };
}

export function installShipsiteFunnel(track) {
  if (typeof window === "undefined" || typeof document === "undefined" || typeof track !== "function") return function () {};
  var shown = new WeakSet();
  var send = function (name, el) {
    var t = tagsOf(el);
    var props = { moment: t.moment, offer: t.offer };
    if (t.variant) props.variant = t.variant;
    track(name, props);
  };
  var seen = function () {
    var els = document.querySelectorAll("[data-shipsite-paywall]");
    for (var i = 0; i < els.length; i++) {
      if (shown.has(els[i])) continue;
      shown.add(els[i]);
      var r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) send("paywall_shown", els[i]);
    }
  };
  var pressed = function (e) {
    var el = e.target && e.target.closest ? e.target.closest("[data-shipsite-cta]") : null;
    if (el) send("cta_click", el);
  };
  document.addEventListener("click", pressed);
  var mo = null;
  if (typeof MutationObserver !== "undefined") {
    mo = new MutationObserver(seen);
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", seen);
  else seen();
  return function () {
    document.removeEventListener("click", pressed);
    if (mo) mo.disconnect();
  };
}
`;

writeFileSync(new URL("../lib/shipsite-funnel.js", import.meta.url), source);
