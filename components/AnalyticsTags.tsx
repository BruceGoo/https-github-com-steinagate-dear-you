"use client";

// The site's own analytics tags (owner-accounts.md, Analytics): the owner's
// ids sit in lib/site-config.json `analyticsTags`; this mounts the vendor
// script each one names, once, on the production site only (a preview is
// never measured). lib/shipsite-events.ts then sends each event to the loaded
// platform.
import { useEffect } from "react";
import { isPreviewDeployment, siteConfig } from "../lib/site-config";

type Tag = { id?: string; src?: string; [key: string]: unknown };

function loadScript(src: string, attrs: Record<string, string>) {
  const s = document.createElement("script");
  s.src = src;
  s.async = true;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
}

export default function AnalyticsTags() {
  useEffect(() => {
    if (isPreviewDeployment()) return;
    if ((window as unknown as { __shipsiteAnalytics?: boolean }).__shipsiteAnalytics) return;
    (window as unknown as { __shipsiteAnalytics?: boolean }).__shipsiteAnalytics = true;
    const tags = (siteConfig as unknown as { analyticsTags?: Record<string, Tag | null> }).analyticsTags;
    if (!tags) return;

    const ga = tags.ga4 ?? tags.gtag;
    if (ga?.id) {
      const w = window as unknown as { dataLayer: unknown[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push(["js", new Date()]);
      w.dataLayer.push(["config", ga.id]);
      loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga.id)}`, {});
    }

    const gtm = tags.gtm;
    if (gtm?.id) {
      const w = (window as unknown as { dataLayer?: unknown[] });
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm.id)}`, {});
    }

    const plausible = tags.plausible;
    if (plausible?.src && plausible.domain) {
      loadScript(plausible.src, {
        "data-domain": String(plausible.domain),
        ...(plausible["data-api"] ? { "data-api": String(plausible["data-api"]) } : {}),
      });
    }

    const clarity = tags.clarity;
    if (clarity?.id) {
      loadScript("https://www.clarity.ms/tag/" + encodeURIComponent(clarity.id), {});
    }

    const umami = tags.umami;
    if (umami?.src && umami.websiteId) {
      loadScript(String(umami.src), {
        "data-website-id": String(umami.websiteId),
        ...(umami.hostUrl ? { "data-host-url": String(umami.hostUrl) } : {}),
      });
    }
  }, []);
  return null;
}
