// The card engine: draws a paper-cut greeting card on a canvas 2D context.
// Pure drawing code, no React and no DOM beyond the canvas; it runs on the
// visitor's device and uploads nothing.

export type ThemeId = "spring" | "birthday" | "moon" | "christmas" | "newyear";

export type Theme = {
  id: ThemeId;
  name: string;
  bg: string;
  layers: string[]; // paper layers, back to front
  panel: string; // the card the words sit on
  ink: string; // words on the panel
  accent: string;
};

export const THEMES: Record<ThemeId, Theme> = {
  spring: { id: "spring", name: "春节", bg: "#a61b22", layers: ["#c9302f", "#e04a3a", "#f07a4b", "#f6b26b"], panel: "#fff6e8", ink: "#7a1418", accent: "#f2c14e" },
  birthday: { id: "birthday", name: "生日", bg: "#f6d6c4", layers: ["#f3b9a0", "#ee9a86", "#e3786f", "#c9565e"], panel: "#fffdf8", ink: "#5a2a3a", accent: "#e8a23a" },
  moon: { id: "moon", name: "中秋", bg: "#14243f", layers: ["#1f3a5e", "#2f5680", "#4b7aa4", "#86a9c6"], panel: "#f4efe2", ink: "#1d2b45", accent: "#f0cf7a" },
  christmas: { id: "christmas", name: "圣诞", bg: "#14382c", layers: ["#1f5340", "#2f7053", "#4f9270", "#a9c9b4"], panel: "#fbf7ee", ink: "#14382c", accent: "#d7483f" },
  newyear: { id: "newyear", name: "新年", bg: "#1b1f3a", layers: ["#33305e", "#514a7e", "#8a6aa0", "#d7a05b"], panel: "#fff8ea", ink: "#26204a", accent: "#f2c14e" },
};

export const CARD_W = 1080;
export const CARD_H = 1440;

export type PhotoSource = CanvasImageSource & { width: number; height: number };

type Opts = { theme: Theme; greeting: string; photos: PhotoSource[]; fontDisplay: string; fontText: string };

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wave(y: number, amp: number, seg: number, seed: number, w = CARD_W, h = CARD_H) {
  // a paper-cut edge: a row of scallops of varying height
  const path = new Path2D();
  path.moveTo(0, h);
  path.lineTo(0, y);
  let x = 0;
  let i = seed;
  while (x < w) {
    const bw = seg * (0.7 + ((i * 7919) % 100) / 160);
    const up = amp * (0.5 + ((i * 104729) % 100) / 100);
    path.quadraticCurveTo(x + bw / 2, y - up, x + bw, y + (((i * 31) % 7) - 3));
    x += bw;
    i += 1;
  }
  path.lineTo(w, h);
  path.closePath();
  return path;
}

function lantern(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, theme: Theme) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = theme.accent;
  ctx.fillRect(-s * 0.08, -s * 0.75, s * 0.16, s * 0.5);
  ctx.fillStyle = "#f6b26b";
  rr(ctx, -s * 0.3, -s * 0.28, s * 0.6, s * 0.14, s * 0.04);
  ctx.fill();
  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.05, s * 0.5, s * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = theme.bg;
  ctx.lineWidth = s * 0.03;
  for (const k of [-0.3, 0, 0.3]) {
    ctx.beginPath();
    ctx.ellipse(k * s * 0.9, s * 0.05, s * 0.14, s * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#f6b26b";
  rr(ctx, -s * 0.3, s * 0.44, s * 0.6, s * 0.12, s * 0.04);
  ctx.fill();
  ctx.fillStyle = theme.accent;
  for (const k of [-0.2, 0, 0.2]) ctx.fillRect(k * s - s * 0.03, s * 0.56, s * 0.06, s * 0.36);
  ctx.restore();
}

function cloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, colour: string) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, s * 0.3, 0, Math.PI * 2);
  ctx.arc(x + s * 0.4, y - s * 0.1, s * 0.24, 0, Math.PI * 2);
  ctx.arc(x + s * 0.8, y, s * 0.3, 0, Math.PI * 2);
  ctx.rect(x, y - s * 0.02, s * 0.8, s * 0.32);
  ctx.fill();
}

function burst(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, colour: string, n: number) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = s * 0.06;
  ctx.lineCap = "round";
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * s * 0.35, y + Math.sin(a) * s * 0.35);
    ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 1.2, s * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
  }
}

function candle(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, colour: string, flame: string) {
  ctx.fillStyle = colour;
  rr(ctx, x - s * 0.1, y - s * 0.6, s * 0.2, s * 0.6, s * 0.03);
  ctx.fill();
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(x, y - s * 0.72, s * 0.07, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawMotif(ctx: CanvasRenderingContext2D, theme: Theme, ox: number, oy: number) {
  switch (theme.id) {
    case "spring":
      lantern(ctx, ox + 150, oy + 60, 190, theme);
      lantern(ctx, ox + 930, oy + 40, 150, theme);
      break;
    case "moon":
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(ox + 850, oy + 210, 150, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.bg;
      ctx.beginPath();
      ctx.arc(ox + 900, oy + 180, 140, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(ox + 850, oy + 210, 150, Math.PI * 0.9, Math.PI * 1.9);
      ctx.fill();
      cloud(ctx, ox + 90, oy + 230, 260, theme.layers[2]);
      break;
    case "christmas":
      for (const [px, s] of [[120, 150], [960, 130], [820, 90]] as const) {
        ctx.fillStyle = theme.layers[1];
        ctx.beginPath();
        ctx.moveTo(px, oy + 40);
        ctx.lineTo(px + s * 0.6, oy + 40 + s);
        ctx.lineTo(px - s * 0.6, oy + 40 + s);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = theme.layers[3];
        ctx.beginPath();
        ctx.moveTo(px, oy + 40);
        ctx.lineTo(px + s * 0.22, oy + 40 + s * 0.38);
        ctx.lineTo(px - s * 0.22, oy + 40 + s * 0.38);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = theme.accent;
      for (let i = 0; i < 26; i += 1) {
        ctx.beginPath();
        ctx.arc(((i * 431) % 1000) + 40, oy + ((i * 271) % 360) + 20, 6 + (i % 3) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case "birthday":
      ctx.fillStyle = theme.layers[3];
      rr(ctx, ox + 70, oy + 170, 260, 150, 18);
      ctx.fill();
      ctx.fillStyle = theme.panel;
      rr(ctx, ox + 70, oy + 170, 260, 46, 18);
      ctx.fill();
      for (const dx of [130, 200, 270]) candle(ctx, ox + dx, oy + 170, 110, theme.accent, theme.accent);
      for (let i = 0; i < 14; i += 1) {
        ctx.save();
        ctx.translate(ox + 720 + ((i * 137) % 300), oy + 60 + ((i * 211) % 300));
        ctx.rotate(i * 0.7);
        ctx.fillStyle = [theme.accent, theme.layers[3], theme.layers[2]][i % 3];
        ctx.fillRect(-14, -8, 28, 16);
        ctx.restore();
      }
      break;
    case "newyear":
      burst(ctx, ox + 170, oy + 170, 130, theme.accent, 10);
      burst(ctx, ox + 900, oy + 120, 110, theme.layers[3], 12);
      burst(ctx, ox + 760, oy + 330, 70, "#fff3d6", 8);
      break;
  }
}

function drawPhotos(ctx: CanvasRenderingContext2D, photos: PhotoSource[], theme: Theme) {
  const n = photos.length;
  if (!n) return;
  const slotW = n <= 3 ? 250 : n === 4 ? 210 : 176;
  const gap = n <= 3 ? 36 : 22;
  const total = n * slotW + (n - 1) * gap;
  let x = (CARD_W - total) / 2;
  const y = CARD_H - 470;
  photos.forEach((photo, i) => {
    const tilt = (((i * 37) % 7) - 3) * 0.022;
    const h = slotW + 26;
    ctx.save();
    ctx.translate(x + slotW / 2, y + h / 2);
    ctx.rotate(tilt);
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = "#ffffff";
    rr(ctx, -slotW / 2 - 10, -h / 2 - 10, slotW + 20, h + 20, 10);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    rr(ctx, -slotW / 2, -h / 2, slotW, h, 6);
    ctx.clip();
    const pw = photo.width;
    const ph = photo.height;
    const scale = Math.max(slotW / pw, h / ph);
    const dw = pw * scale;
    const dh = ph * scale;
    ctx.drawImage(photo, (slotW - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.restore();
    ctx.restore();
    x += slotW + gap;
  });
}

function layoutText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, startSize: number, minSize: number, maxLines: number) {
  const paragraphs = text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  let size = startSize;
  let lines: string[] = [];
  for (;;) {
    ctx.font = `500 ${size}px ${fontStack}`;
    lines = [];
    for (const p of paragraphs) {
      let line = "";
      for (const ch of p) {
        if (ch === " " && !line) continue;
        if (ctx.measureText(line + ch).width > maxWidth && line) {
          lines.push(line);
          line = ch === " " ? "" : ch;
        } else line += ch;
      }
      if (line) lines.push(line);
      if (lines.length > maxLines) break;
    }
    if (lines.length <= maxLines || size <= minSize) break;
    size -= 6;
  }
  const cut = lines.length > maxLines;
  const out = lines.slice(0, maxLines);
  if (cut && out.length) out[out.length - 1] = out[out.length - 1].slice(0, -1) + "…";
  return { lines: out, size, cut };
}

let fontStack = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';

/** Draw one card. Returns how the text was set (size, lines, whether it was cut). */
export function drawCard(ctx: CanvasRenderingContext2D, opts: Opts) {
  const { theme } = opts;
  ctx.save();
  ctx.clearRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  drawMotif(ctx, theme, 0, 0);

  // paper layers from the bottom
  const base = CARD_H - 560;
  theme.layers.forEach((colour, i) => {
    const y = base + i * 110;
    ctx.shadowColor = "rgba(0,0,0,0.22)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = -10;
    ctx.fillStyle = colour;
    ctx.fill(wave(y, 70 - i * 8, 230, i * 3 + theme.id.length));
  });
  ctx.shadowColor = "transparent";

  // the card panel the words sit on
  const px = 90;
  const pw = CARD_W - 180;
  const ph = opts.photos.length ? 600 : 720;
  const py = 440;
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = theme.panel;
  rr(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.shadowColor = "transparent";
  // a stitched edge, as a paper card carries
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 3;
  ctx.setLineDash([2, 14]);
  ctx.lineCap = "round";
  rr(ctx, px + 26, py + 26, pw - 52, ph - 52, 8);
  ctx.stroke();
  ctx.setLineDash([]);

  // title mark of the occasion
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `400 54px ${opts.fontDisplay}, ${fontStack}`;
  ctx.fillStyle = theme.ink;
  ctx.fillText(theme.name === "新年" ? "恭贺新禧" : `${theme.name}快乐`, CARD_W / 2, py + 92);

  ctx.font = `500 30px ${fontStack}`;
  ctx.fillStyle = theme.accent;
  ctx.fillRect(CARD_W / 2 - 60, py + 134, 120, 4);

  const greeting = opts.greeting.replace(/\s+/g, " ").trim();
  const laid = layoutText(ctx, greeting, pw - 150, 46, 22, Math.floor((ph - 250) / 56));
  ctx.font = `500 ${laid.size}px ${fontStack}`;
  ctx.fillStyle = theme.ink;
  const lh = laid.size * 1.55;
  const blockH = laid.lines.length * lh;
  let ty = py + 200 + Math.max(0, (ph - 250 - blockH) / 2);
  for (const line of laid.lines) {
    ctx.fillText(line, CARD_W / 2, ty + lh / 2);
    ty += lh;
  }
  ctx.restore();
  drawPhotos(ctx, opts.photos, theme);
  return { size: laid.size, lines: laid.lines.length, cut: laid.cut, text: laid.lines.join("\n") };
}

export function setFontDisplay(name: string) {
  // nothing else: callers pass their display font per draw
  void name;
}
