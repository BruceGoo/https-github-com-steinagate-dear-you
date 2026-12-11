import Link from "next/link";
import type { ReactNode } from "react";
import { Footer, Header } from "../Layout";
import { SiteHeader, SiteFooter } from "./SiteChrome";
import { SiteStyles } from "./SiteStyles";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

/** The page's shell: the skip link, the header, the main landmark, the footer and the site's styles. */
export function PageShell({ currentPath, children }: { currentPath?: string; children: ReactNode }) {
  const s = uiStringsFor(siteConfig.language);
  return (
    <>
      <SiteStyles />
      <a className="site-skip" href="#main">{s.skipToContent}</a>
      <SiteHeader config={siteConfig} />
      <main id="main">{children}</main>
      <SiteFooter config={siteConfig} />
    </>
  );
}

/** Copy text with [words](/href/) links, as the content files write them. */
export function rich(text: string | undefined | null): ReactNode[] {
  if (!text) return [];
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<Link key={i++} href={m[2]}>{m[1]}</Link>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export { Link };
