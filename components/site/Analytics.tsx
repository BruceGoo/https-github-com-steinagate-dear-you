"use client";

import { useEffect } from "react";
import { installAnalytics } from "@/lib/analytics";

/** Mounts the site's event helper (page_view, tool events, the selling funnel) on every page. */
export function Analytics() {
  useEffect(() => {
    installAnalytics();
  }, []);
  return null;
}
