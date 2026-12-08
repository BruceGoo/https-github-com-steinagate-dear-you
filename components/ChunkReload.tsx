"use client";

import { useEffect } from "react";

// One reload when a hashed chunk from the page's deploy is gone (a tab left
// open across the next deploy). The key carries the page's route, passed in
// from the server render, so the key is a literal per page and nothing is
// read from the address bar. The reload is history.go(0): same URL, same
// method. It runs once per page per tab session; after that the page keeps
// showing whatever it can rather than reloading in a loop.
export function ChunkReload({ routePath }: { routePath: string }) {
  useEffect(() => {
    const key = `shipsite-chunk-reload:${routePath}`;
    let reloaded = false;
    const once = () => {
      if (reloaded) return;
      try {
        if (window.sessionStorage.getItem(key)) return;
        window.sessionStorage.setItem(key, "1");
      } catch {
        return;
      }
      reloaded = true;
      window.history.go(0);
    };
    const onError = (event: ErrorEvent) => {
      const target = event.target as (Element & { src?: string; href?: string }) | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag !== "SCRIPT" && tag !== "LINK") return;
      if (String(target.src || target.href || "").includes("/_next/static/")) once();
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason: unknown = event.reason;
      const name = reason && typeof reason === "object" && "name" in reason ? String((reason as { name?: unknown }).name) : "";
      const message = reason instanceof Error ? reason.message : String((reason && typeof reason === "object" && "message" in reason ? (reason as { message?: unknown }).message : reason) || "");
      if (name === "ChunkLoadError" || /ChunkLoadError|Loading chunk .+ failed/.test(message)) once();
    };
    window.addEventListener("error", onError, true);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError, true);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, [routePath]);
  return null;
}
