"use client";

import { useEffect, useRef } from "react";
import { CARD_H, CARD_W, THEMES, drawCard, type ThemeId } from "../../lib/card-engine";

/** A cover drawn by the real card engine, so a theme shows exactly what the tool makes from it. */
export function ThemeCover({ theme, label }: { theme: ThemeId; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const w = canvas.clientWidth || 270;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const h = Math.round((w * CARD_H) / CARD_W);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale((w * dpr) / CARD_W, (h * dpr) / CARD_H);
    drawCard(ctx, { theme: THEMES[theme], greeting: "", photos: [], fontDisplay: '"ZCOOL QingKe HuangYou"', fontText: "" });
  }, [theme]);

  return <canvas ref={ref} className="tpl-cover" data-theme={theme} role="img" aria-label={label} />;
}
