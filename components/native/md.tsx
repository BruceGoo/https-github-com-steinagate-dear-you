import type { ReactNode } from "react";
import Link from "next/link";

/** Renders [label](href) in approved copy as a link; everything else as text. */
export function mdInline(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
    const match = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!match) return part;
    const [, label, href] = match;
    return href.startsWith("/") ? (
      <Link key={index} href={href}>{label}</Link>
    ) : (
      <a key={index} href={href} rel="noopener noreferrer">{label}</a>
    );
  });
}

export type CopySection = {
  id: string;
  title: string;
  body: string;
  items?: { title: string; body: string }[];
  steps?: { title: string; body: string }[];
  table?: { columns?: string[]; rows?: (string | { text: string; ok?: boolean })[][] } & Record<string, unknown>;
};

export type PageCopy = {
  h1?: string;
  heroText?: string;
  sections?: CopySection[];
  faq?: { question: string; answer: string }[];
  ctas?: { label: string; href: string; primary?: boolean }[];
};
