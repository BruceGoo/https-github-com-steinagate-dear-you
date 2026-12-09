"use client";

// The card's stage: the papercut card drawn on a canvas, the envelope that
// seals it, the seal that breaks it and the paper tree whose lights come on.
// Both the maker and the recipient's player set the same states on it.

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CREAM, TREE_GREEN, drawCard, loadImage, type CardData, type CardBrand } from "@/lib/card-link";

export type EnvelopeState = "none" | "sealed" | "playing" | "opened";

export type StageStrings = {
  sealLabel: string;
  sealPause: string;
  sealReplay: string;
  treeLabel: string;
  cardAlt: string;
  brandName: string;
};

export function describeCard(card: CardData, brandName: string): string {
  return `${card.theme.label}主题，${card.greeting}`;
}

/** Pixels per step of the drawing: the stage draws at 540 wide, the export at 1080. */
export function useCardImages(card: CardData | null) {
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [failed, setFailed] = useState(false);
  const sources = card ? card.photos.join("|") : "";
  useEffect(() => {
    let alive = true;
    if (!card || card.photos.length === 0) {
      setImages([]);
      setFailed(false);
      return;
    }
    setFailed(false);
    Promise.all(card.photos.map((src) => loadImage(src).catch(() => null)))
      .then((loaded) => {
        if (!alive) return;
        const good = loaded.filter((image): image is HTMLImageElement => image !== null);
        setImages(good);
        setFailed(good.length !== loaded.length);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
    // The photo list is compared as one string so a redraw is not triggered per keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources, Boolean(card)]);
  return { images, failed };
}

export function CardCanvas({ card, images, brand, className }: {
  card: CardData | null;
  images: readonly HTMLImageElement[];
  brand: CardBrand;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !card) return;
    canvas.width = 540;
    canvas.height = 720;
    drawCard(canvas, card, images, brand);
  }, [card, images, brand]);
  if (!card) return null;
  return <canvas ref={ref} className={className} width={540} height={720} role="img" aria-label={`${brand.maker}：${card.theme.label}贺卡`} />;
}

/** The paper tree's nodes, bottom to top; `data-lit` turns the gold on from the trunk upward. */
export function PaperTree({ lit, label, className }: { lit: boolean; label: string; className?: string }) {
  const nodes = [
    [50, 86], [50, 76], [34, 68], [66, 68], [22, 58], [50, 58], [78, 58],
    [32, 46], [68, 46], [50, 36], [50, 22],
  ] as const;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" data-tree data-lit={lit ? "true" : "false"} role="img">
      <title>{label}</title>
      <path d="M46 100 L54 100 L52 78 L48 78 Z" fill="#5A3A1E" />
      <path d="M50 4 L82 50 L64 50 L88 84 L12 84 L36 50 L18 50 Z" fill={TREE_GREEN} />
      <path d="M50 4 L82 50 L64 50 L88 84 L50 84 Z" fill="#1F3F33" opacity=".55" />
      {nodes.map(([x, y], index) => (
        <circle
          key={index}
          className="tree-node"
          cx={x}
          cy={y}
          r={2.6}
          fill="#F5B841"
          opacity={lit ? 1 : 0.18}
          style={{ transitionDelay: lit ? `${index * 110}ms` : "0ms" }}
        />
      ))}
    </svg>
  );
}

/**
 * Runs the opening: seal breaks, flap lifts, the card rises, the tree lights.
 * Pause returns to sealed; replay starts again from sealed.
 */
export function useEnvelope(initial: EnvelopeState = "none") {
  const [state, setState] = useState<EnvelopeState>(initial);
  const timers = useRef<number[]>([]);
  const clear = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);
  const play = useCallback(() => {
    clear();
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const at = (ms: number, next: EnvelopeState) => timers.current.push(window.setTimeout(() => setState(next), ms));
    setState("sealed");
    timers.current.push(window.requestAnimationFrame(() => setState("playing")));
    at(2300, "opened");
  }, [clear]);
  const pause = useCallback(() => {
    clear();
    setState("sealed");
  }, [clear]);
  return { state, play, pause, seal: () => setState("sealed"), reset: () => { clear(); setState("none"); } };
}

export function Envelope({ state, onSeal, sealLabel, children }: {
  state: EnvelopeState;
  onSeal?: () => void;
  sealLabel: string;
  children?: ReactNode;
}) {
  if (state === "none") return null;
  const open = state === "playing" || state === "opened";
  return (
    <div className="envelope" data-envelope data-state={state} aria-hidden={open ? "true" : undefined}>
      <div className="env-card">{children}</div>
      <div className="env-flap" />
      <div className="env-pocket" />
      {onSeal ? (
        <button type="button" className="seal" data-seal-button onClick={onSeal} disabled={open} aria-label={sealLabel} hidden={open}>
          <svg viewBox="0 0 40 40" aria-hidden="true" width="34" height="34">
            <circle cx="20" cy="20" r="15" fill="none" stroke="#F5B841" strokeWidth="1.6" />
            <path d="M20 10 L23 17 L30 17 L24.5 21.5 L26.5 29 L20 24.5 L13.5 29 L15.5 21.5 L10 17 L17 17 Z" fill="#F5B841" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}

export function PlayButton({ state, onPlay, labels, className }: {
  state: EnvelopeState;
  onPlay: () => void;
  labels: { play: string; pause: string; replay: string };
  className?: string;
}) {
  const label = state === "playing" ? labels.pause : state === "opened" ? labels.replay : labels.play;
  const playing = state === "playing";
  return (
    <button type="button" className={`btn btn-secondary play-btn${playing ? " is-playing" : ""}${className ? ` ${className}` : ""}`} onClick={onPlay} aria-pressed={playing} data-play-control>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        {playing ? <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <path d="M3 2l11 6-11 6z" />}
      </svg>
      {label}
    </button>
  );
}

/** The stage itself: the card, the tree, the envelope over it. */
export function CardStage({ card, images, brand, envelope, onSeal, sealLabel, treeLabel, className }: {
  card: CardData | null;
  images: readonly HTMLImageElement[];
  brand: CardBrand;
  envelope: EnvelopeState;
  onSeal?: () => void;
  sealLabel: string;
  treeLabel: string;
  className?: string;
}) {
  return (
    <div className={`card-stage${className ? ` ${className}` : ""}${envelope !== "none" ? " has-envelope" : ""}`} data-stage={envelope}>
      {card ? (
        <div className="card-face">
          <CardCanvas card={card} images={images} brand={brand} className="card-canvas" />
        </div>
      ) : null}
      {envelope === "playing" || envelope === "opened" ? (
        <PaperTree lit={envelope === "opened"} label={treeLabel} className="paper-tree" />
      ) : null}
      <Envelope state={envelope} onSeal={onSeal} sealLabel={sealLabel} />
    </div>
  );
}

export { CREAM };
