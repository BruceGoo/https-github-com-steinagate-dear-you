"use client";

// The owner's analytics tags (owner-accounts.md, Analytics): read from lib/site-config.json key
// analyticsTags, a platform only when its id is there. Production site only, never a preview. Nothing is
// in the static HTML: each tag is a script element appended at run time.
import { useEffect } from "react";
import siteConfig from "@/lib/site-config.json";

type PlausibleTag = { src?: string; domain?: string };
type AnalyticsTagsConfig = {
  ga4?: string;
  clarity?: string;
  cloudflare?: string;
  gtm?: string;
  plausible?: PlausibleTag;
};

const tags = (siteConfig as { analyticsTags?: AnalyticsTagsConfig }).analyticsTags ?? {};

function onProductionSite(): boolean {
  if (process.env.NEXT_PUBLIC_BUILD_ENV === "production") return true;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return !(host === "localhost" || host === "127.0.0.1" || host.endsWith(".workers.dev"));
}

function appendScript(src: string, attrs: Record<string, string> = {}): void {
  const s = document.createElement("script");
  s.src = src;
  s.async = true;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
}

function AnalyticsTags() {
  useEffect(() => {
    if (!onProductionSite()) return;
    const w = window as unknown as Record<string, any>;

    if (tags.ga4) {
      w.dataLayer = Array.isArray(w.dataLayer) ? w.dataLayer : [];
      w.gtag = function () { w.dataLayer.push(arguments); };
      w.gtag("js", new Date());
      w.gtag("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    if (tags.gtm) {
      w.dataLayer = Array.isArray(w.dataLayer) ? w.dataLayer : [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    if (tags.plausible?.src) {
      appendScript(tags.plausible.src, tags.plausible.domain ? { "data-domain": tags.plausible.domain } : {});
    }

    if (tags.clarity) {
      w.clarity = w.clarity || function () { w.clarity.q.push(arguments); };
      w.clarity.q = w.clarity.q || [];
      appendScript(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }
  }, []);

  return null;
}

export default AnalyticsTags;
