// The card itself: its themes, the link that carries it, and the papercut
// drawing. Pure functions on a canvas, used by the maker, the share step and
// the recipient's player. Nothing here touches the network: a card lives in
// the link's # fragment and in the visitor's own browser.

export type Motif =
  | "lanterns" | "balloons" | "snow" | "moon" | "hearts" | "flowers"
  | "trees" | "stars" | "leaves" | "pumpkins";

export type Theme = {
  id: string;
  label: string;
  /** Sky, top to bottom. Dark enough for cream text at 4.5:1. */
  sky: [string, string];
  /** Papercut layers, back to front. */
  layers: string[];
  accent: string;
  motif: Motif;
};

export const CREAM = "#FFF4E6";
export const TREE_GREEN = "#2E5D4B";

export const THEMES: readonly Theme[] = [
  { id: "spring-festival", label: "春节", sky: ["#8C1D18", "#5A100D"], layers: ["#A8321F", "#7A1A14", "#4A0C09"], accent: "#F5B841", motif: "lanterns" },
  { id: "birthday", label: "生日", sky: ["#6A1410", "#3E0B08"], layers: ["#8C2A1C", "#5E1710", "#3A0B08"], accent: "#F5B841", motif: "balloons" },
  { id: "christmas", label: "圣诞", sky: ["#143D33", "#0B231D"], layers: ["#1E5A48", "#153F33", "#0C2620"], accent: "#F5B841", motif: "snow" },
  { id: "new-year", label: "新年", sky: ["#5A100D", "#2A0A06"], layers: ["#8C1D18", "#5E130E", "#330906"], accent: "#F5B841", motif: "stars" },
  { id: "mid-autumn", label: "中秋", sky: ["#2A1B3F", "#140C1F"], layers: ["#3F2A5A", "#2A1B3F", "#170F24"], accent: "#F5B841", motif: "moon" },
  { id: "valentine", label: "情人节", sky: ["#8C1D40", "#4A0B22"], layers: ["#A8325A", "#6E1840", "#3E0A1C"], accent: "#F5B841", motif: "hearts" },
  { id: "mothers-day", label: "母亲节", sky: ["#7A2A4A", "#3E1024"], layers: ["#96406A", "#62203E", "#360C1E"], accent: "#F5B841", motif: "flowers" },
  { id: "fathers-day", label: "父亲节", sky: ["#1F3A5A", "#0E1C30"], layers: ["#2E5D4B", "#1F3A5A", "#0C1828"], accent: "#F5B841", motif: "trees" },
  { id: "teachers-day", label: "教师节", sky: ["#2E5D4B", "#16302A"], layers: ["#3F7A62", "#2A5244", "#122822"], accent: "#F5B841", motif: "flowers" },
  { id: "childrens-day", label: "儿童节", sky: ["#1F5A8C", "#0E2A4A"], layers: ["#2E7AB8", "#1F4A78", "#0C2038"], accent: "#F5B841", motif: "stars" },
  { id: "thanksgiving", label: "感恩节", sky: ["#6A3A10", "#3A1E08"], layers: ["#8C5A1A", "#6A3A10", "#3A2008"], accent: "#F5B841", motif: "leaves" },
  { id: "halloween", label: "万圣节", sky: ["#2A1A08", "#140B04"], layers: ["#4A2A0E", "#2E1A08", "#180E04"], accent: "#F5B841", motif: "pumpkins" },
];

export const PHRASES: readonly { value: string; label: string }[] = [
  { value: "p1", label: "新年快乐，岁岁平安" },
  { value: "p2", label: "生日快乐，愿你想要的都得到" },
  { value: "p3", label: "圣诞快乐，平安喜乐" },
  { value: "p4", label: "中秋团圆，人月两圆" },
  { value: "p5", label: "谢谢你，辛苦了" },
  { value: "p6", label: "天天开心，万事顺意" },
];

export const MAX_PHOTOS = 6;

export type CardData = { theme: Theme; greeting: string; photos: string[] };

export type ParsedLink =
  | { ok: true; card: CardData }
  | { ok: false; reason: "empty" | "unsupported" };

export function themeById(id: string | undefined): Theme | undefined {
  return THEMES.find((theme) => theme.id === id);
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, "%20"));
  } catch {
    return "";
  }
}

/** Reads the #c= payload of a link. Unknown theme or broken pairs: unsupported. */
export function parseCardLink(raw: string): ParsedLink {
  const text = (raw ?? "").trim();
  const at = text.indexOf("#c=");
  if (at < 0) return { ok: false, reason: "empty" };
  const payload = text.slice(at + 3);
  const pairs: Record<string, string> = {};
  for (const pair of payload.split("&")) {
    const eq = pair.indexOf("=");
    if (eq < 0) return { ok: false, reason: "unsupported" };
    pairs[pair.slice(0, eq)] = safeDecode(pair.slice(eq + 1));
  }
  const theme = themeById(pairs.t);
  if (!theme) return pairs.t === undefined && pairs.g === undefined ? { ok: false, reason: "empty" } : { ok: false, reason: "unsupported" };
  if (typeof pairs.g !== "string") return { ok: false, reason: "unsupported" };
  const count = Number.parseInt(pairs.p ?? "0", 10);
  if (!Number.isFinite(count) || count < 0 || count > MAX_PHOTOS) return { ok: false, reason: "unsupported" };
  const photos: string[] = [];
  for (let index = 1; index <= count; index += 1) {
    const source = pairs[`p${index}`];
    if (typeof source !== "string" || !source.startsWith("data:image/")) return { ok: false, reason: "unsupported" };
    photos.push(source);
  }
  return { ok: true, card: { theme, greeting: pairs.g, photos } };
}

export function cardHash(card: CardData): string {
  const parts = [`t=${card.theme.id}`, `g=${encodeURIComponent(card.greeting)}`, `p=${card.photos.length}`];
  card.photos.forEach((photo, index) => parts.push(`p${index + 1}=${encodeURIComponent(photo)}`));
  return `#c=${parts.join("&")}`;
}

/** The hash a whole link points at, when the visitor pasted a full URL. */
export function hashOf(raw: string): string {
  const at = (raw ?? "").indexOf("#c=");
  return at >= 0 ? raw.slice(at) : "";
}

/** A phone photo (12 MP, 3–6 MB) becomes a 360px JPEG so the link stays sendable. */
/** One photo's room in the link, in characters; six photos keep the link under about 125 KB. */
export const PHOTO_BUDGET = 20000;

export function shrinkPhoto(file: Blob, maxSide = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const context = document.createElement("canvas").getContext("2d");
      if (!context) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas unavailable"));
        return;
      }
      const canvas = context.canvas;
      // Keep the photo as large as its room in the link allows: the side steps down before the quality does.
      const steps: Array<[number, number]> = [[maxSide, 0.62], [maxSide, 0.5], [Math.round(maxSide * 0.78), 0.5], [Math.round(maxSide * 0.6), 0.45]];
      let data = "";
      for (const [side, quality] of steps) {
        const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        data = canvas.toDataURL("image/jpeg", quality);
        if (data.length <= PHOTO_BUDGET) break;
      }
      URL.revokeObjectURL(url);
      resolve(data);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("not an image"));
    };
    image.src = url;
  });
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image failed"));
    image.src = src;
  });
}

/** Wraps CJK text by character and Latin text by word, to the canvas's measure. */
export function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.replace(/\r/g, "").split("\n")) {
    let line = "";
    let word = "";
    const flushWord = () => {
      if (!word) return;
      const next = line ? `${line}${word}` : word;
      if (line && context.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
      word = "";
    };
    for (const character of Array.from(paragraph)) {
      if (/[A-Za-z0-9'’-]/.test(character)) {
        word += character;
        continue;
      }
      flushWord();
      const next = line + character;
      if (line && context.measureText(next).width > maxWidth) {
        lines.push(line);
        line = character === " " ? "" : character;
      } else {
        line = next;
      }
    }
    flushWord();
    lines.push(line);
  }
  return lines;
}

type Point = { x: number; y: number };

/** One seeded random source per card, so the same card always draws the same way. */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function roundRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + w, y, x + w, y + h, radius);
  context.arcTo(x + w, y + h, x, y + h, radius);
  context.arcTo(x, y + h, x, y, radius);
  context.arcTo(x, y, x + w, y, radius);
  context.closePath();
}

function drawHeart(context: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  context.beginPath();
  context.moveTo(x, y + size * 0.3);
  context.bezierCurveTo(x, y, x - size * 0.5, y, x - size * 0.5, y + size * 0.3);
  context.bezierCurveTo(x - size * 0.5, y + size * 0.6, x, y + size * 0.8, x, y + size);
  context.bezierCurveTo(x, y + size * 0.8, x + size * 0.5, y + size * 0.6, x + size * 0.5, y + size * 0.3);
  context.bezierCurveTo(x + size * 0.5, y, x, y, x, y + size * 0.3);
  context.closePath();
}

function drawStar(context: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  context.beginPath();
  for (let index = 0; index < 8; index += 1) {
    const radius = index % 2 === 0 ? r : r * 0.38;
    const angle = (Math.PI / 4) * index - Math.PI / 2;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (index === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
}

function drawMotif(context: CanvasRenderingContext2D, theme: Theme, w: number, h: number): void {
  const random = seeded([...theme.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0));
  context.save();
  switch (theme.motif) {
    case "lanterns": {
      for (const [fraction, size] of [[0.14, 0.2], [0.84, 0.17], [0.5, 0.13]] as const) {
        const cx = w * fraction;
          const body = h * size;
        const top = -h * 0.02;
        context.strokeStyle = theme.accent;
        context.lineWidth = Math.max(2, w * 0.006);
        context.beginPath();
        context.moveTo(cx, 0);
        context.lineTo(cx, top);
        context.stroke();
        context.fillStyle = "#D9442B";
        roundRect(context, cx - body * 0.34, top, body * 0.68, body * 0.78, body * 0.3);
        context.fill();
        context.strokeStyle = "rgba(90,16,13,.5)";
        context.lineWidth = Math.max(1, w * 0.004);
        for (const offset of [-0.17, 0, 0.17]) {
          context.beginPath();
          context.moveTo(cx + body * offset, top + body * 0.05);
          context.lineTo(cx + body * offset, top + body * 0.73);
          context.stroke();
        }
        context.fillStyle = theme.accent;
        context.fillRect(cx - body * 0.2, top - body * 0.04, body * 0.4, body * 0.07);
        context.fillRect(cx - body * 0.2, top + body * 0.78, body * 0.4, body * 0.06);
        context.strokeStyle = theme.accent;
        context.lineWidth = Math.max(2, w * 0.008);
        for (const offset of [-0.1, 0, 0.1]) {
          context.beginPath();
          context.moveTo(cx + body * offset, top + body * 0.84);
          context.lineTo(cx + body * offset, top + body * 1.02);
          context.stroke();
        }
      }
      break;
    }
    case "balloons": {
      const colours = [theme.accent, "#E8603C", CREAM, "#E8A0B8"];
      for (let index = 0; index < 7; index += 1) {
        const r = w * (0.045 + random() * 0.04);
        const cx = w * (0.08 + random() * 0.84);
        const cy = h * (0.03 + random() * 0.1);
        context.strokeStyle = "rgba(255,244,230,.7)";
        context.lineWidth = Math.max(1.5, w * 0.004);
        context.beginPath();
        context.moveTo(cx, cy + r * 1.25);
        context.quadraticCurveTo(cx + r * 0.5, cy + r * 1.8, cx - r * 0.2, cy + r * 2.4);
        context.stroke();
        context.fillStyle = colours[index % colours.length];
        context.beginPath();
        context.ellipse(cx, cy, r * 0.86, r, 0, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.moveTo(cx - r * 0.14, cy + r * 0.98);
        context.lineTo(cx + r * 0.14, cy + r * 0.98);
        context.lineTo(cx, cy + r * 1.22);
        context.closePath();
        context.fill();
        context.fillStyle = "rgba(90,16,13,.28)";
        context.beginPath();
        context.ellipse(cx + r * 0.3, cy + r * 0.2, r * 0.42, r * 0.6, 0.3, 0, Math.PI * 2);
        context.fill();
      }
      break;
    }
    case "snow": {
      context.fillStyle = CREAM;
      for (let index = 0; index < 46; index += 1) {
        const r = w * (0.004 + random() * 0.009);
        context.globalAlpha = 0.45 + random() * 0.5;
        context.beginPath();
        context.arc(w * random(), h * random() * 0.78, r, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      break;
    }
    case "moon": {
      context.fillStyle = theme.accent;
      context.beginPath();
      context.arc(w * 0.8, h * 0.17, w * 0.15, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "rgba(90,16,13,.16)";
      for (const [dx, dy, r] of [[-0.04, -0.03, 0.035], [0.05, 0.04, 0.025], [-0.01, 0.06, 0.018]] as const) {
        context.beginPath();
        context.arc(w * (0.8 + dx), h * (0.17 + dy), w * r, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = CREAM;
      for (let index = 0; index < 14; index += 1) {
        context.globalAlpha = 0.5 + random() * 0.5;
        drawStar(context, w * random(), h * random() * 0.5, w * (0.006 + random() * 0.008));
        context.fill();
      }
      context.globalAlpha = 1;
      break;
    }
    case "hearts": {
      for (let index = 0; index < 12; index += 1) {
        const size = w * (0.05 + random() * 0.07);
        context.fillStyle = index % 3 === 0 ? theme.accent : "#E8607A";
        context.globalAlpha = 0.55 + random() * 0.45;
        drawHeart(context, w * random(), h * random() * 0.5, size);
        context.fill();
      }
      context.globalAlpha = 1;
      break;
    }
    case "flowers": {
      for (let index = 0; index < 10; index += 1) {
        const cx = w * random();
        const cy = h * (0.02 + random() * 0.42);
        const r = w * (0.028 + random() * 0.03);
        context.fillStyle = index % 2 === 0 ? "#F3C9B8" : "#E8A0B8";
        for (let petal = 0; petal < 5; petal += 1) {
          const angle = (Math.PI * 2 * petal) / 5;
          context.beginPath();
          context.ellipse(cx + Math.cos(angle) * r * 0.9, cy + Math.sin(angle) * r * 0.9, r * 0.62, r * 0.42, angle, 0, Math.PI * 2);
          context.fill();
        }
        context.fillStyle = theme.accent;
        context.beginPath();
        context.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
        context.fill();
      }
      break;
    }
    case "trees": {
      context.fillStyle = "#1A3A2C";
      for (const [fraction, size] of [[0.12, 0.3], [0.26, 0.22], [0.88, 0.26], [0.74, 0.18]] as const) {
        const base = h * 0.62;
        const width = w * size * 0.8;
        const height = h * size;
        for (let tier = 0; tier < 3; tier += 1) {
          const tierW = width * (1 - tier * 0.24);
          const tierY = base - height * 0.3 * tier;
          context.beginPath();
          context.moveTo(w * fraction - tierW / 2, tierY);
          context.lineTo(w * fraction + tierW / 2, tierY);
          context.lineTo(w * fraction, tierY - height * 0.5);
          context.closePath();
          context.fill();
        }
      }
      break;
    }
    case "stars": {
      for (let index = 0; index < 22; index += 1) {
        const x = w * random();
        const y = h * random() * 0.5;
        const r = w * (0.012 + random() * 0.03);
        context.fillStyle = index % 2 === 0 ? theme.accent : "#E8603C";
        context.globalAlpha = 0.6 + random() * 0.4;
        for (let ray = 0; ray < 6; ray += 1) {
          const angle = (Math.PI * 2 * ray) / 6 + random();
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(x + Math.cos(angle - 0.12) * r, y + Math.sin(angle - 0.12) * r);
          context.lineTo(x + Math.cos(angle + 0.12) * r, y + Math.sin(angle + 0.12) * r);
          context.closePath();
          context.fill();
        }
        context.globalAlpha = 1;
        context.fillStyle = CREAM;
        context.beginPath();
        context.arc(x, y, r * 0.16, 0, Math.PI * 2);
        context.fill();
      }
      break;
    }
    case "leaves": {
      for (let index = 0; index < 14; index += 1) {
        const x = w * random();
        const y = h * (0.02 + random() * 0.5);
        const size = w * (0.03 + random() * 0.04);
        const angle = random() * Math.PI;
        context.save();
        context.translate(x, y);
        context.rotate(angle);
        context.fillStyle = ["#D9702B", "#E8A03C", "#A8321F"][index % 3];
        context.globalAlpha = 0.7 + random() * 0.3;
        context.beginPath();
        context.ellipse(0, 0, size, size * 0.5, 0, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = "rgba(58,30,8,.6)";
        context.lineWidth = Math.max(1, w * 0.004);
        context.beginPath();
        context.moveTo(-size, 0);
        context.lineTo(size, 0);
        context.stroke();
        context.restore();
      }
      break;
    }
    case "pumpkins": {
      for (const [fraction, size] of [[0.16, 0.2], [0.5, 0.14], [0.84, 0.17]] as const) {
        const cx = w * fraction;
        const cy = h * 0.1;
        const r = w * size * 0.5;
        context.fillStyle = "#E8702B";
        for (const offset of [-0.5, 0, 0.5]) {
          context.beginPath();
          context.ellipse(cx + r * offset * 1.1, cy, r * 0.62, r, 0, 0, Math.PI * 2);
          context.fill();
        }
        context.fillStyle = "#3E2410";
        roundRect(context, cx - r * 0.09, cy - r * 1.28, r * 0.18, r * 0.3, r * 0.06);
        context.fill();
        context.fillStyle = "#2A0A06";
        for (const side of [-1, 1]) {
          context.beginPath();
          context.moveTo(cx + side * r * 0.36, cy - r * 0.16);
          context.lineTo(cx + side * r * 0.6, cy - r * 0.4);
          context.lineTo(cx + side * r * 0.14, cy - r * 0.3);
          context.closePath();
          context.fill();
        }
        context.beginPath();
        context.moveTo(cx - r * 0.3, cy + r * 0.4);
        context.lineTo(cx, cy + r * 0.26);
        context.lineTo(cx + r * 0.3, cy + r * 0.4);
        context.lineTo(cx, cy + r * 0.56);
        context.closePath();
        context.fill();
      }
      break;
    }
  }
  context.restore();
}

/** The papercut layers: sine waves of the theme's tones, back to front, filling the lower half. */
function drawLayers(context: CanvasRenderingContext2D, theme: Theme, w: number, h: number): void {
  const count = theme.layers.length;
  theme.layers.forEach((colour, index) => {
    const depth = count - 1 - index;
    const base = h * (0.62 + depth * 0.1);
    const amplitude = h * (0.035 + depth * 0.012);
    const wavelength = w * (1.1 - index * 0.2);
    const phase = index * 1.7 + 0.4;
    context.fillStyle = colour;
    context.beginPath();
    context.moveTo(0, h);
    context.lineTo(0, base + Math.sin(phase) * amplitude);
    for (let x = 0; x <= w; x += 6) {
      context.lineTo(x, base + Math.sin((x / wavelength) * Math.PI * 2 + phase) * amplitude);
    }
    context.lineTo(w, h);
    context.closePath();
    context.fill();
  });
}

/** Photos in cream paper frames, cropped square-ish, in the middle of the card. */
function drawPhotos(context: CanvasRenderingContext2D, photos: HTMLImageElement[], w: number, h: number, area: Point): void {
  const columns = photos.length === 1 ? 1 : photos.length === 2 || photos.length === 4 ? 2 : 3;
  const rows = Math.ceil(photos.length / columns);
  const gap = w * 0.035;
  const frame = w * 0.022;
  const availableW = w * 0.8;
  const availableH = h * 0.3;
  const cellW = Math.min((availableW - gap * (columns - 1)) / columns, (availableH * 0.78) / 1);
  const cellH = Math.min(cellW * 0.78, (availableH - gap * (rows - 1)) / rows);
  const totalW = columns * cellW + (columns - 1) * gap;
  const totalH = rows * cellH + (rows - 1) * gap;
  const left = (w - totalW) / 2;
  const top = area.y;
  context.fillStyle = "rgba(42,10,6,.35)";
  roundRect(context, left - frame + w * 0.012, top - frame + h * 0.012, totalW + frame * 2, totalH + frame * 2, w * 0.03);
  context.fill();
  context.fillStyle = CREAM;
  roundRect(context, left - frame, top - frame, totalW + frame * 2, totalH + frame * 2, w * 0.03);
  context.fill();
  photos.forEach((photo, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = left + column * (cellW + gap);
    const y = top + row * (cellH + gap);
    const scale = Math.max(cellW / photo.naturalWidth, cellH / photo.naturalHeight);
    const sourceW = cellW / scale;
    const sourceH = cellH / scale;
    const sx = (photo.naturalWidth - sourceW) / 2;
    const sy = (photo.naturalHeight - sourceH) / 2;
    context.save();
    roundRect(context, x, y, cellW, cellH, w * 0.018);
    context.clip();
    context.drawImage(photo, sx, sy, sourceW, sourceH, x, y, cellW, cellH);
    context.restore();
  });
}

export type CardBrand = { maker: string; tagline?: string };

/**
 * Draws the whole card onto a canvas at the canvas's own pixel size (3:4).
 * `images` are decoded photos in card order; fewer images than photos is fine.
 */
export function drawCard(canvas: HTMLCanvasElement, card: CardData, images: readonly (HTMLImageElement | undefined)[], brand: CardBrand): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  const w = canvas.width;
  const h = canvas.height;
  const theme = card.theme;
  context.clearRect(0, 0, w, h);
  const sky = context.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, theme.sky[0]);
  sky.addColorStop(1, theme.sky[1]);
  context.fillStyle = sky;
  context.fillRect(0, 0, w, h);
  drawMotif(context, theme, w, h);
  drawLayers(context, theme, w, h);

  const photos = images.filter((image): image is HTMLImageElement => Boolean(image));
  const photoTop = h * 0.31;
  if (photos.length) drawPhotos(context, photos, w, h, { x: 0, y: photoTop });

  // Greeting: cream display type, centred, above the layers.
  // The greeting sits in the sky at the top, where the motif leaves the type clear.
  const greetingTop = photos.length ? h * 0.12 : h * 0.13;
  const fontSize = Math.round(w * (card.greeting.length > 40 ? 0.062 : 0.082));
  context.font = `500 ${fontSize}px "ZCOOL QingKe HuangYou","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "rgba(42,10,6,.45)";
  const lines = wrapText(context, card.greeting, w * 0.82).slice(0, 5);
  const lineHeight = fontSize * 1.45;
  lines.forEach((line, index) => context.fillText(line, w / 2 + w * 0.004, greetingTop + index * lineHeight + w * 0.004));
  context.fillStyle = CREAM;
  lines.forEach((line, index) => context.fillText(line, w / 2, greetingTop + index * lineHeight));

  // Paper grain: a faint grid of lighter dots so the layers read as cut paper.
  context.fillStyle = "rgba(255,244,230,.05)";
  for (let y = h * 0.1; y < h; y += h * 0.05) {
    for (let x = ((y / (h * 0.05)) % 2) * w * 0.03; x < w; x += w * 0.06) {
      context.fillRect(x, y, Math.max(1, w * 0.006), Math.max(1, w * 0.006));
    }
  }

  // The maker's name, small, in the bottom margin.
  const margin = Math.round(w * 0.034);
  context.font = `400 ${Math.round(w * 0.03)}px "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.fillStyle = "rgba(255,244,230,.78)";
  context.fillText(brand.maker, w / 2, h - margin);
}

/** Draws the card again at 1080 × 1440 for the exported PNG. */
export async function exportCardPng(card: CardData, fullPhotos: readonly string[], brand: CardBrand): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1440;
  const images = await Promise.all(fullPhotos.map((src) => loadImage(src).catch(() => undefined)));
  drawCard(canvas, card, images, brand);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("export failed"))), "image/png");
  });
}
