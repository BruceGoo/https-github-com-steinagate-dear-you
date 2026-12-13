"use client";

// The card-maker tool. Its hooks (tool-specs.json card-maker): [data-tool="card-maker"] with data-state,
// #ec-theme, #ec-greet, #ec-phrase + its append button, #ec-file, [data-photo] thumbnails, [data-card-canvas]
// the 1080px card, [data-greeting] the words as text, and the download button.

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import type { UiStrings } from "../../lib/ui-strings";
import { fill, themeNames } from "../../lib/ui-strings";
import { CARD_H, CARD_W, THEMES, drawCard, type ThemeId } from "../../lib/card-engine";
import { track } from "../../lib/shipsite-events";

const MAX_PHOTOS = 6;
const MAX_BYTES = 20 * 1024 * 1024;
const PHRASES = [
  "愿你新的一年，平安喜乐，事事顺心。",
  "生日快乐！愿你眼里有光，心中有暖，所遇皆美好。",
  "花好月圆，人长久。",
  "花好月圆，愿你与家人团圆，日子甜甜。",
  "圣诞快乐，愿你被温柔以待，冬天也暖暖的。",
  "谢谢过去一年有你，新的一年也要一起走。",
  "辛苦啦，愿你好好休息，健康最重要。",
  "恭喜恭喜，愿你财源广进，笑口常开。",
  "新岁启封，万事胜意。",
];

// a card needs words: with none written, the theme's own line is used
const PHRASE_BY_KEY: [RegExp, number][] = [
  [/生日|birth/i, 1],
  [/中秋|autumn|moon/i, 2],
  [/元宵|lantern/i, 3],
  [/圣诞|christmas|xmas/i, 4],
  [/教师|teacher/i, 6],
  [/财|wealth|caishen/i, 7],
  [/开业|opening/i, 8],
  [/新年|new.?year|元旦|拜年/i, 0],
];
const defaultGreeting = (id: ThemeId): string => {
  const hit = PHRASE_BY_KEY.find(([re]) => re.test(`${id} ${themeNames[id]}`));
  return PHRASES[hit ? hit[1] : 0];
};

const themeByNames: Record<string, ThemeId> = Object.fromEntries((Object.entries(themeNames) as [ThemeId, string][]).map(([id, name]) => [name, id])) as Record<string, ThemeId>;

type Photo = { source: CanvasImageSource & { width: number; height: number }; url: string; name: string };

type Phase = "idle" | "working" | "success" | "error";

async function loadPhoto(file: File): Promise<Photo> {
  const url = URL.createObjectURL(file);
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return { source: canvas, url, name: file.name };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

export function CardMaker({ strings, initialTheme }: { strings: UiStrings; initialTheme?: string }) {
  const startTheme = (initialTheme && initialTheme in THEMES ? initialTheme : "spring") as ThemeId;
  const [theme, setTheme] = useState<ThemeId>(startTheme);
  const [greeting, setGreeting] = useState("");
  const [phrase, setPhrase] = useState(PHRASES[0]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<{ where: "greet" | "photo" | "render"; text: string } | null>(null);
  const [note, setNote] = useState("");
  const [over, setOver] = useState(false);
  const [workingLine, setWorkingLine] = useState("");
  const [resultInfo, setResultInfo] = useState<{ size: number; lines: number; cut: boolean } | null>(null);
  const [downloadUrl, setDownloadUrl] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // the shown canvas is mounted only with a result; the first draw lands on this one
  const spareCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const photosRef = useRef<Photo[]>([]);
  const greetRef = useRef<HTMLTextAreaElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const fontsReady = useRef(false);

  useEffect(() => {
    document.fonts?.load('400 54px "ZCOOL QingKe HuangYou"').catch(() => undefined);
    document.fonts?.ready.then(() => {
      fontsReady.current = true;
    });
  }, []);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  // when the result's own canvas mounts, it receives the card drawn on the spare one
  useEffect(() => {
    const shown = canvasRef.current;
    const spare = spareCanvasRef.current;
    if (phase !== "success" || !shown || !spare) return;
    shown.width = spare.width;
    shown.height = spare.height;
    shown.getContext("2d")?.drawImage(spare, 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const anyCanvas = () => canvasRef.current ?? (spareCanvasRef.current ??= document.createElement("canvas"));

  const render = useCallback(
    async (list: Photo[], text: string, themeId: ThemeId, progress?: (line: string) => void) => {
      const canvas = anyCanvas();
      if (canvas.width !== CARD_W) {
        canvas.width = CARD_W;
        canvas.height = CARD_H;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      if (progress) {
        // give the browser a frame to paint the working state and each photo as it is placed
        for (let i = 0; i < list.length; i += 1) {
          progress(fill(strings.makingPhotos, { n: i + 1 }));
          await new Promise((r) => requestAnimationFrame(() => r(null)));
        }
      }
      try {
        await document.fonts?.load('400 54px "ZCOOL QingKe HuangYou"');
      } catch {
        /* the system font stands in */
      }
      return drawCard(ctx, { theme: THEMES[themeId], greeting: text, photos: list.map((p) => p.source), fontDisplay: '"ZCOOL QingKe HuangYou"', fontText: "" });
    },
    [strings.makingPhotos],
  );

  const makeDownloadUrl = useCallback(() => {
    const canvas = anyCanvas();
    if (!canvas) return;
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    canvas.toBlob((blob) => {
      if (blob) setDownloadUrl(URL.createObjectURL(blob));
    }, "image/png");
  }, [downloadUrl]);

  // a live preview once there is a result: a change updates the same card
  useEffect(() => {
    if (phase !== "success") return;
    let alive = true;
    render(photos, greeting, theme).then((info) => {
      if (!alive || !info) return;
      setResultInfo({ size: info.size, lines: info.lines, cut: info.cut });
      setNote(info.cut ? strings.longGreeting : "");
      makeDownloadUrl();
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, greeting, photos]);

  // The site's events (prd.md Measurement), reported through the one helper at the moment each happens; this tool is
  // the site's own element (no ToolFrame), so the kit does not see its steps.
  const startedAt = useRef(0);
  const everMade = useRef(false);
  const photoCount = useRef(0);
  const markStart = (retry: boolean) =>
    track("task_start", { template: theme, device: window.innerWidth < 768 ? "mobile" : "desktop", in_wechat: /MicroMessenger/i.test(navigator.userAgent), retry });
  const markDone = () => {
    const photos = photoCount.current;
    track("task_complete", { template: theme, photo_count: photos, duration_ms: Math.max(0, Math.round(performance.now() - startedAt.current)), in_wechat: /MicroMessenger/i.test(navigator.userAgent) });
  };

  const generate = async () => {
    if (phase === "working") return;
    const text = greeting.trim() || defaultGreeting(theme);
    if (!greeting.trim()) setGreeting(text);
    setError(null);
    setNote("");
    const retry = everMade.current;
    setPhase("working");
    startedAt.current = performance.now();
    markStart(retry);
    setWorkingLine(strings.making);
    // Photos chosen a moment ago may still be decoding (a 12 MP phone photo takes a second or two):
    // the press waits for them instead of drawing a card without them.
    await photosPending.current;
    const info = await render(photosRef.current, text, theme, setWorkingLine);
    if (!info) {
      setPhase("error");
      track("task_error", { reason: "render_failed", template: theme });
      setError({ where: "render", text: strings.errorRender });
      return;
    }
    setWorkingLine("");
    setResultInfo({ size: info.size, lines: info.lines, cut: info.cut });
    setNote(info.cut ? strings.longGreeting : "");
    setPhase("success");
    everMade.current = true;
    photoCount.current = photosRef.current.length;
    markDone();
    makeDownloadUrl();
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };

  const photosPending = useRef<Promise<void>>(Promise.resolve());
  const addFiles = async (files: FileList | File[] | null, viaInput: boolean) => {
    if (!files) return;
    photosPending.current = addFilesInner(files, viaInput).catch(() => {});
    await photosPending.current;
  };
  const addFilesInner = async (files: FileList | File[], viaInput: boolean) => {
    const list = Array.from(files);
    if (list.some((f) => !f.type.startsWith("image/"))) {
      setError({ where: "photo", text: strings.errorPhotoOnly });
      return;
    }
    const tooBig = list.find((f) => f.size > MAX_BYTES);
    if (tooBig) {
      setError({ where: "photo", text: fill(strings.errorTooLarge, { limit: "20 MB" }) });
      return;
    }
    setError(null);
    const room = MAX_PHOTOS - photos.length;
    const accepted = list.slice(0, Math.max(0, room));
    const loaded: Photo[] = [];
    let broken = 0;
    for (const file of accepted) {
      try {
        loaded.push(await loadPhoto(file));
      } catch {
        broken += 1;
      }
    }
    if (broken) setError({ where: "photo", text: strings.errorPhotoBroken });
    else if (list.length > room) setError({ where: "photo", text: strings.errorTooManyPhotos });
    setPhotos((prev) => [...prev, ...loaded]);
    if (viaInput && fileRef.current) fileRef.current.value = "";
    if (broken) throw new Error("photo-broken");
  };

  const onPick = (e: ChangeEvent<HTMLInputElement>) => void addFiles(e.target.files, true);
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOver(false);
    void addFiles(e.dataTransfer.files, false);
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(photos[index].url);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const appendPhrase = () => {
    if (!phrase) return;
    const text = greeting.trim() ? `${greeting.replace(/\s+$/, "")}\n${phrase}` : phrase;
    setGreeting(text);
    greetRef.current?.focus();
  };

  const downloadName = `${themeNames[theme]}贺卡.png`;
  // A link such as /?theme=birthday#card-maker (from the templates page) preselects that cover theme.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const wanted = new URLSearchParams(window.location.search).get("theme");
    if (wanted && wanted in THEMES) setTheme(wanted as ThemeId);
  }, []);

  const state = error ? "error" : phase === "idle" ? "idle" : phase === "success" ? "success" : phase;

  return (
    <div className="ec-tool" data-capability="card-maker" data-operation="generate" data-tool-implementation="implemented" data-tool="card-maker" data-state={state} data-error={error ? (error.where === "render" ? "render_failed" : "empty_input") : undefined}>
      <div className="ec-inputs">
        <div className="ec-field">
          <label htmlFor="ec-theme">{strings.themeLabel}</label>
          <select id="ec-theme" data-tool-input="theme" className="ec-select" value={themeNames[theme]} onChange={(e) => setTheme(themeByNames[e.target.value])}>
            {(Object.keys(THEMES) as ThemeId[]).map((id) => (
              <option key={id} value={themeNames[id]}>{themeNames[id]}</option>
            ))}
          </select>
        </div>

        <div className="ec-field">
          <div className="ec-label-row">
            <label htmlFor="ec-greet">{strings.greetLabel}</label>
            <output className="ec-count" htmlFor="ec-greet">{fill(strings.greetCount, { count: greeting.length })}</output>
          </div>
          <textarea
            id="ec-greet"
            data-tool-input="greeting"
            ref={greetRef}
            className="ec-textarea"
            rows={3}
            maxLength={6000}
            placeholder={strings.greetPlaceholder}
            value={greeting}
            onChange={(e) => {
              setGreeting(e.target.value);
              if (error?.where === "greet") setError(null);
            }}
          />
          {error?.where === "greet" ? (
            <p className="ec-error" role="alert">{error.text}</p>
          ) : null}
          <div className="ec-phrase">
            <label className="ec-visually-hidden" htmlFor="ec-phrase">{strings.phraseLabel}</label>
            <select id="ec-phrase" data-tool-input="ec-phrase" className="ec-select" value={phrase} onChange={(e) => setPhrase(e.target.value)}>
              <option value="">{strings.phraseLabel}</option>
              {PHRASES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <button type="button" className="ec-secondary" onClick={appendPhrase} disabled={!phrase}>
              {strings.phraseAppend}
            </button>
          </div>
        </div>

        <div className="ec-field">
          <span className="ec-label" id="ec-file-label">{strings.photosLabel}</span>
          <div
            className="ec-drop"
            data-over={over ? "" : undefined}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={onDrop}
          >
            <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="22" height="18" rx="3" />
              <circle cx="10" cy="11" r="2" />
              <path d="M3 19l6-5 5 4 4-3 7 6M14 9v8M10.5 13.5L14 9l3.5 4.5" />
            </svg>
            <span>{photos.length ? strings.photosHint : strings.dropHint}</span>
            <button type="button" className="ec-secondary" onClick={() => fileRef.current?.click()}>{strings.choosePhotos}</button>
            <input ref={fileRef} id="ec-file" data-tool-input="photos" type="file" accept="image/*" multiple className="ec-file" onChange={onPick} aria-labelledby="ec-file-label" />
          </div>
          <p className="ec-hint">{strings.photosHint}</p>
          {error?.where === "photo" ? (
            <p className="ec-error" role="alert">{error.text}</p>
          ) : null}
          {photos.length ? (
            <ul className="ec-photos" aria-label={strings.photosLabel}>
              {photos.map((p, i) => (
                <li key={p.url} className="ec-photo" data-photo={p.name}>
                  <img src={p.url} alt={fill(strings.photoAlt, { n: i + 1 })} />
                  <button type="button" className="ec-photo-remove" aria-label={fill(strings.removePhoto, { n: i + 1 })} onClick={() => removePhoto(i)}>
                    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 2l8 8M10 2l-8 8" /></svg>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="ec-actions">
          <button type="button" className="ss-primary ec-primary primary" data-tool-action="primary" data-primary onClick={generate} aria-disabled={phase === "working" ? true : undefined} aria-busy={phase === "working"}>
            {phase === "working" ? strings.making : phase === "success" ? strings.regenerate : strings.generate}
          </button>
        </div>
      </div>

      <div className="ec-result" data-tool-output="card" ref={resultRef} aria-live="polite">
        {phase === "working" ? (
          <div className="ec-working" role="status">
            <div className="ec-progress" role="progressbar" aria-label={strings.making} aria-valuemin={0} aria-valuemax={100} aria-valuenow={50} />
            <p>{workingLine}</p>
          </div>
        ) : null}
        {phase === "error" && error?.where === "render" ? (
          <p className="ec-error" role="alert">{error.text}</p>
        ) : null}
        {phase === "success" ? (
          <figure className="ec-card-figure" data-result>
            <div className="ec-card-frame">
              <canvas ref={canvasRef} data-card-canvas width={CARD_W} height={CARD_H} role="img" aria-label={fill(strings.previewAlt, { theme: themeNames[theme] })} />
            </div>
            <figcaption>
              <strong>{strings.resultTitle}</strong>
              <p className="ec-greeting" data-greeting>{resultInfo?.cut ? `${greeting.trim().slice(0, 60)}…` : greeting.trim()}</p>
              {note ? <p className="ec-hint">{note}</p> : null}
              {downloadUrl ? (
                <a className="ss-primary ec-primary ec-download" href={downloadUrl} download={downloadName} data-download="png" onClick={() => track("export", { kind: "card_png", template: theme })}>
                  {strings.download}
                </a>
              ) : (
                <span className="ss-primary ec-primary primary" aria-disabled="true" aria-busy="true">{strings.download}</span>
              )}
              <p className="ec-hint">{strings.downloadHint}</p>
            </figcaption>
          </figure>
        ) : null}
      </div>
    </div>
  );
}
