"use client";

// The home page's one instrument: three tool specs (paper-card-maker,
// card-share, card-link-player) around one set of shared fields and one stage.
// The card is drawn in the browser, carried in the link's # fragment, and
// exported as PNG here; nothing is uploaded.

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  MAX_PHOTOS, PHRASES, THEMES, cardHash, exportCardPng, hashOf, parseCardLink, shrinkPhoto,
  type CardData,
} from "@/lib/card-link";
import { CardStage, PlayButton, useCardImages, useEnvelope } from "./card-stage";
import { toolEvent } from "@/lib/analytics";

type Photo = { small: string; full: string };
type Shown = { card: CardData; link: string; fulls: string[] };
type SpecState = "idle" | "working" | "success" | "error";

/** The acceptance sample the contract asks the shared fields to open with. */

/**
 * `base` is the absolute address of the page this card maker is mounted on,
 * passed in by the server-rendered page (site origin plus the route path).
 * The link a visitor copies is that address plus the card's # fragment.
 */
export default function CardMaker({ s, idPrefix, base, pickedTheme }: { s: Record<string, string>; idPrefix: string; base: string; pickedTheme?: string }) {
  const [themeId, setThemeId] = useState<string>(pickedTheme ?? "birthday");
  // A template picked on /templates/ opens the same editor with that cover.
  useEffect(() => { if (pickedTheme) setThemeId(pickedTheme); }, [pickedTheme]);
  const [phrase, setPhrase] = useState("");
  const linkTimer = useRef<number | undefined>(undefined);
  const [greeting, setGreeting] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoWarning, setPhotoWarning] = useState("");
  const [dragover, setDragover] = useState(false);
  const [linkText, setLinkText] = useState("");
  const [linkError, setLinkError] = useState("");
  const [makerState, setMakerState] = useState<SpecState>("idle");
  const [shareState, setShareState] = useState<SpecState>("idle");
  const [playerState, setPlayerState] = useState<SpecState>("idle");
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState(0);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [made, setMade] = useState<Shown | null>(null);
  const [opened, setOpened] = useState<Shown | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const envelope = useEnvelope();

  const theme = THEMES.find((item) => item.id === themeId) ?? THEMES[0];
  const draft: CardData = useMemo(() => ({ theme, greeting, photos: photos.map((photo) => photo.small) }), [theme, greeting, photos]);
  const shown = made ?? opened;
  const { images } = useCardImages(shown?.card ?? draft);
  const fulls = made ? made.fulls : shown ? shown.card.photos : [];
  const ready = greeting.trim().length > 0;
  const steps = [s.themeLabel, s.stepPhotos, s.stepDraw];
  const greetId = `${idPrefix}-greeting`;
  const linkId = `${idPrefix}-link`;
  const countText = (n: number) => s.photoCount.replace("{count}", String(n));

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const all = Array.from(files);
    const room = MAX_PHOTOS - photos.length;
    const good = all.filter((file) => file.type.startsWith("image/")).slice(0, Math.max(0, room));
    if (all.length - good.length > 0) setPhotoWarning(room <= 0 ? s.tooManyPhotos : s.badPhoto.replace("{n}", "1"));
    const slots: Photo[] = good.map((file) => ({ small: "", full: URL.createObjectURL(file) }));
    setPhotos((current) => [...current, ...slots]);
    const shrunk = await Promise.all(slots.map(async (slot) => {
      try {
        const bytes = await fetch(slot.full).then((r) => r.arrayBuffer());
        return await shrinkPhoto(new Blob([bytes]));
      } catch {
        return "";
      }
    }));
    setPhotos((current) => current.map((photo) => {
      const index = slots.findIndex((slot) => slot.full === photo.full);
      return photo.small === "" && index >= 0 && shrunk[index] ? { ...photo, small: shrunk[index] } : photo;
    }));
  }, [photos.length, s.tooManyPhotos, s.badPhoto]);

  const onFiles = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) void addFiles(event.target.files);
    event.target.value = "";
  };
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragover(false);
    if (event.dataTransfer.files?.length) void addFiles(event.dataTransfer.files);
  };

  const share = (next: Shown) => {
    setShareState("success");
    setCopied(false);
    setLinkError("");
  };

  const make = async () => {
    if (!ready) {
      document.getElementById(greetId)?.focus();
      return;
    }
    setMakerState("working");
    toolEvent("task_start", { tool_id: "paper-card-maker", photos: photos.length, theme: themeId });
    setProgress(10); setStep(0);
    await new Promise((resolve) => setTimeout(resolve, 140));
    setProgress(50); setStep(1);
    await new Promise((resolve) => setTimeout(resolve, 160));
    setProgress(84); setStep(2);
    await new Promise((resolve) => setTimeout(resolve, 180));
    const card: CardData = { theme, greeting: greeting.trim(), photos: photos.filter((photo) => photo.small).map((photo) => photo.small) };
    const fullsNow = photos.filter((photo) => photo.small).map((photo) => photo.full);
    const link = cardHash(card);
    setProgress(100);
    setMade({ card, link, fulls: fullsNow });
    setOpened(null);
    setLinkText(link);
    setMakerState("success");
    toolEvent("task_complete", { tool_id: "paper-card-maker", photos: made?.card.photos.length ?? 0, theme: themeId });
    share({ card, link, fulls: fullsNow });
    envelope.seal();
  };

  const readLink = (value: string, andOpen: boolean) => {
    const parsed = parseCardLink(value);
    if (!value.trim() || !parsed.ok) {
      setLinkError(value.trim() ? s.linkInvalid : s.linkEmpty);
      setPlayerState("error");
      setShareState("error");
      return false;
    }
    setLinkError("");
    const next = { card: parsed.card, link: hashOf(value) || value, fulls: parsed.card.photos };
    setOpened(next);
    setPlayerState("success");
    share(next);
    if (andOpen) envelope.play(); else envelope.seal();
    return true;
  };

  const openCard = () => {
    setPlayerState("working");
    readLink(linkText, true);
  };

  const copy = async () => {
    const text = shown?.link ?? "";
    if (!text) return;
    const absolute = `${base}${text}`;
    try {
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setLinkError(s.copyFailed);
    }
  };

  const exportPng = async () => {
    if (!shown || exporting) return;
    setExporting(true);
    try {
      const blob = await exportCardPng(shown.card, fulls, { maker: s.brandName });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${s.brandName}-${shown.card.theme.label}贺卡.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      toolEvent("export", { tool_id: "paper-card-maker", format: "png" });
    } catch (error) {
      toolEvent("task_error", { tool_id: "paper-card-maker", reason: "export_failed" });
      setLinkError(s.exportFailed ?? String(error));
    } finally {
      setExporting(false);
    }
  };

  // A link a recipient opened (#c=…) shows its card at once and runs the opening.
  useEffect(() => {
    const hash = new URL(document.URL).hash;
    if (!hash.startsWith("#c=")) return;
    const whole = `${base}${hash}`;
    setLinkText(whole);
    window.setTimeout(() => readLink(whole, true), 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => { photos.forEach((photo) => URL.revokeObjectURL(photo.full)); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const photoCount = shown?.card.photos.length ?? photos.length;
  return (
    <div className="maker" data-instrument>
      <div className="maker-grid">
        <section className="maker-controls" data-capability="paper-card-maker" data-operation="tool-spec" aria-label={s.brandName}>
          <div className="row2">
            <label className="field-label" htmlFor={`${idPrefix}-theme`}>
              <span>{s.themeLabel}</span>
              <select name="ecTheme" id={`${idPrefix}-theme`} data-tool-input="ectheme" value={themeId} onChange={(event) => setThemeId(event.target.value)}>
                {THEMES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <label className="field-label" htmlFor={`${idPrefix}-phrase`}>
              <span>{s.phraseLabel}</span>
              <span className="phrase-row">
                <select name="ecPhrase" id={`${idPrefix}-phrase`} data-tool-input="ecphrase" value={phrase} onChange={(event) => setPhrase(event.target.value)}>
                  <option value="">{s.phrasePlaceholder}</option>
                  {PHRASES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
                <button type="button" className="btn btn-secondary phrase-add" onClick={() => { const chosen = PHRASES.find((item) => item.value === phrase); if (!chosen) return; setGreeting(chosen.label); document.getElementById(greetId)?.focus(); }}>{"加入祝福语"}</button>
              </span>
            </label>
          </div>
          <label className="field-label" htmlFor={greetId}>
            <span>{s.greetingLabel}</span>
            <textarea name="ecGreeting" id={greetId} data-tool-input="ecgreeting" rows={3} maxLength={160} placeholder={s.greetingPlaceholder} value={greeting} onChange={(event) => setGreeting(event.target.value)} />
          </label>
          <div
            className={`drop photo-drop${dragover ? " dragover" : ""}`}
            data-drop-zone
            role="group"
            aria-label={s.photosLabel}
            onDragOver={(event) => { event.preventDefault(); setDragover(true); }}
            onDragLeave={() => setDragover(false)}
            onDrop={onDrop}
          >
            <input ref={fileInput} type="file" name="ecFile" id={`${idPrefix}-file`} data-tool-input="ecfile" accept="image/*" multiple className="file-input" onChange={onFiles} />
            <button type="button" className="btn btn-secondary" onClick={() => fileInput.current?.click()}>{s.choosePhotos}</button>
            <span className="drop-text">{photos.length ? countText(photos.length) : s.photosHint}</span>
            <span hidden data-photo-count>{countText(photoCount)}</span>
          </div>
          {photoWarning ? <p className="inline-warning" role="status">{photoWarning}</p> : null}
          {makerState === "working" ? (
            <div className="maker-progress" role="progressbar" aria-label={s.stepDraw} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <div className="bar"><span style={{ width: `${progress}%` }} /></div>
              <p>{steps[step]}</p>
            </div>
          ) : null}
          <button
            type="button"
            className="btn btn-primary maker-primary"
            data-tool-primary
            data-jtbd-action
            aria-disabled={!ready || makerState === "working"}
            onClick={() => void make()}
          >
            {makerState === "working" ? s.stepDraw : ready ? s.start : s.startNotReady}
          </button>
          <p className="hint">{s.hintLine}</p>
          {makerState === "success" && made ? (
            <div className="maker-answer" data-tool-output data-state={makerState} aria-live="polite" data-result>
              <p className="result-title">{s.done}</p>
              <p className="greeting" data-live-greeting>{made.card.greeting}</p>
              <p className="result-line" data-photo-count>{made.card.photos.length ? countText(made.card.photos.length) : s.photosEmpty}</p>
            </div>
          ) : null}
        </section>

        <section className="maker-stage" data-capability="card-link-player" data-operation="tool-spec" data-state={playerState} aria-label={s.openCard}>
          <CardStage card={shown?.card ?? draft} images={images} brand={{ maker: s.brandName }} envelope={envelope.state} onSeal={() => envelope.play()} sealLabel={s.sealLabel} treeLabel={s.treeLabel} />
          {draft.greeting.trim() ? <p className="greeting stage-greeting" data-live-greeting>{draft.greeting.trim()}</p> : null}
          <div data-tool-output data-tool-result data-state={playerState} className="maker-output player-output">
            {playerState === "success" && opened ? (
              <p className="greeting" data-live-greeting>{opened.card.greeting}</p>
            ) : playerState === "error" ? (
              <p className="inline-warning" role="alert">{linkError}</p>
            ) : null}
            <p className="hint">{s.senderHint}</p>
          </div>
          <label className="field-label" htmlFor={linkId}>
            <span>{s.playerLinkLabel}</span>
            <textarea className="field" name="cardLink" id={linkId} data-tool-input="cardlink" rows={2} placeholder={s.playerLinkPlaceholder} value={linkText} onChange={(event) => { const value = event.target.value; setLinkText(value); if (!value.trim() || parseCardLink(value).ok) { setPlayerState("idle"); setLinkError(""); } else readLink(value, false); window.clearTimeout(linkTimer.current); linkTimer.current = window.setTimeout(() => { if (!value.trim() || !parseCardLink(value).ok) return; readLink(value, true); }, 500); }} spellCheck={false} aria-invalid={playerState === "error"} />
          </label>
          <button type="button" className="btn btn-secondary maker-open" data-jtbd-action onClick={openCard} aria-disabled={!linkText.trim()}>
            {linkText.trim() ? s.openCard : s.openCardNotReady}
          </button>
        </section>

        <section className="maker-share" data-capability="card-share" data-operation="tool-spec" data-state={shareState} aria-label={s.linkLabel}>
          {shareState === "error" && !shown ? (
            <div data-tool-output data-tool-result data-state={shareState} className="maker-output share-output" role="alert">
              <p className="inline-warning">{linkError}</p>
            </div>
          ) : shown ? (
            <div data-tool-output data-tool-result data-state={shareState} className="maker-output share-output">
              <p className="result-title">{s.resultTitle}</p>
              <p className="result-line">{s.resultMeta.replace("{theme}", shown.card.theme.label).replace("{count}", String(shown.card.photos.length))}</p>
              <p className="link-readout" data-card-link>{shown.link}</p>
              <div className="result-actions">
                <button type="button" className="btn btn-secondary" data-jtbd-action data-copy-link onClick={() => void copy()}>{copied ? s.copied : s.copyLink}</button>
                <button type="button" className="btn btn-secondary" data-export-png onClick={() => void exportPng()} aria-busy={exporting}>{exporting ? s.exportDrawing : s.downloadPng}</button>
                <PlayButton state={envelope.state} labels={{ play: s.playLabel, pause: s.pauseLabel, replay: s.replayLabel }} onPlay={() => (envelope.state === "playing" ? envelope.pause() : envelope.play())} />
              </div>
              <p className="hint">{linkError || (shown.link.length > 12000 ? s.linkLong : s.exportHint)}</p>
            </div>
          ) : null}
        </section>
      </div>

    </div>
  );
}
