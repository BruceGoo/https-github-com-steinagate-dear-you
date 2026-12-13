"use client";

import { useEffect, useRef } from "react";
import { CARD_H, CARD_W, THEMES, drawCard, type ThemeId } from "../../lib/card-engine";

/** A cover drawn by the real card engine, so a theme shows exactly what the tool makes from it. */
export function ThemeCover({ theme, label }: { theme: ThemeId; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    const draw = () => {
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
    };
    // Draw now, and again once the Chinese web fonts are in (a canvas draws tofu for a font it does not have yet).
    draw();
    const fonts = document.fonts;
    if (fonts) {
      for (const f of ['400 54px "ZCOOL QingKe HuangYou"', '400 54px "Noto Sans SC"']) fonts.load(f).catch(() => undefined);
      fonts.ready.then(() => { if (!cancelled) draw(); });
    }
    return () => { cancelled = true; };
  }, [theme]);

  return <canvas ref={ref} className="tpl-cover" data-theme={theme} role="img" aria-label={label} />;
}
