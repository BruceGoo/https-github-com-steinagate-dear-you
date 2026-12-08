// The card link's round trip and its limits, recomputed independently of the page.
// Prints one MEASURE line per check; exits 1 when one is out of bounds.
import { THEMES, MAX_PHOTOS, PHOTO_BUDGET, cardHash, parseCardLink, hashOf } from "../lib/card-link.ts";

let failed = false;
const measure = (name, ok, value, unit, detail) => {
  if (!ok) failed = true;
  console.log(`MEASURE {"name":${JSON.stringify(name)},"ok":${ok},"value":${JSON.stringify(value)},"unit":${JSON.stringify(unit)},"detail":${JSON.stringify(detail)}}`);
};

for (const theme of THEMES) {
  const card = { theme, greeting: `生日快乐，${theme.label}快乐！`, photos: ["data:image/jpeg;base64,AAAA", "data:image/png;base64,BBBB"] };
  const hash = cardHash(card);
  const parsed = parseCardLink(`https://example.com/${hash}`);
  measure(`link round trip: ${theme.label}`, parsed.ok && parsed.card.theme.id === theme.id && parsed.card.greeting === card.greeting && parsed.card.photos.length === 2, parsed.ok ? parsed.card.photos.length : -1, "photos", "2 photos and the greeting come back");
  measure(`no photo round trip: ${theme.label}`, parseCardLink(`x${cardHash({ theme, greeting: "新年快乐", photos: [] })}`).ok, 0, "photos", "a card without photos is a valid link");
}

const broken = [
  "https://example.com/",
  "https://example.com/#c=t=nope&g=hi",
  `https://example.com/#c=t=birthday&g=hi&p=${MAX_PHOTOS + 1}&p1=data:image/png;base64,AA`,
  "https://example.com/#c=t=birthday",
  "https://example.com/#c=t=birthday&g=hi&p=2&p1=data:image/png;base64,AA",
  "https://example.com/#c=t=birthday&g=hi&p=1&p1=https://x/y.png",
];
measure("broken links refused", broken.every((link) => !parseCardLink(link).ok), broken.filter((link) => parseCardLink(link).ok).length, "accepted", "6 malformed links: all refused");
measure("full URL to hash", hashOf("https://example.com/#c=t=birthday&g=a") === "#c=t=birthday&g=a" && hashOf("https://example.com/") === "", 1, "", "a pasted URL keeps its #c= part; a URL without one is empty");

const empty = parseCardLink("   ");
measure("empty link", !empty.ok && empty.reason === "empty", empty.reason, "", "empty reason for the open button's not-ready state");
import { randomBytes } from "node:crypto";
// A photo's real room: a 360px JPEG of photographic detail (random noise is the worst case) against the budget the shrinker enforces.
const sharp = (await import("sharp")).default;
const noise = randomBytes(360 * 270 * 3);
// Blurred once it has the detail of a real snapshot; unblurred it is the worst case a photo can be.
const jpeg = await sharp(noise, { raw: { width: 360, height: 270, channels: 3 } }).blur(3).jpeg({ quality: 62 }).toBuffer();
const worst = await sharp(noise, { raw: { width: 360, height: 270, channels: 3 } }).jpeg({ quality: 62 }).toBuffer();
measure("a worst-case 360px photo still makes a link that opens", cardHash({ theme: THEMES[0], greeting: "生日快乐", photos: [`data:image/jpeg;base64,${worst.toString("base64")}`] }).length < 150000, worst.length, "bytes", "pure noise, the largest JPEG a 360px photo gives");
const photo = `data:image/jpeg;base64,${jpeg.toString("base64")}`;
measure("a 360px photo fits its room in the link", photo.length <= PHOTO_BUDGET, photo.length, "chars", `budget ${PHOTO_BUDGET}; the shrinker steps a larger one down`);

const long = cardHash({ theme: THEMES[1], greeting: "长".repeat(160), photos: Array.from({ length: MAX_PHOTOS }, () => photo) });
const back = parseCardLink(`https://example.com/${long}`);
measure("largest link round trip", back.ok && back.card.photos.length === MAX_PHOTOS && back.card.photos.every((p) => p === photo) && back.card.greeting.length === 160, long.length, "chars", `${MAX_PHOTOS} real 360px photos plus 160 characters`);

process.exit(failed ? 1 : 0);
