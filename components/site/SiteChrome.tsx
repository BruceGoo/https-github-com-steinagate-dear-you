"use client";

// The shared header and footer. A client file: the header marks the current
// page's link with usePathname. The config comes in as a prop.

import { Analytics } from "@/components/site/Analytics";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

type LinkItem = { label: string; href: string };

function isCurrent(pathname: string, href: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  const target = href.replace(/\/+$/, "") || "/";
  return path === target || (target !== "/" && path.startsWith(`${target}/`));
}

function Links({ items, className }: { items: LinkItem[]; className?: string }) {
  const pathname = usePathname() || "/";
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Brand({ config, className }: { config: SiteConfig; className?: string }) {
  return (
    <Link href="/" className={`brand${className ? ` ${className}` : ""}`}>
      {config.brandLogo ? <img src={config.brandLogo} alt="" width={34} height={34} /> : null}
      <span>{config.brandName}</span>
    </Link>
  );
}

/** One row on a desktop: brand at the left, the nav grouped close beside it; one short row of links on a phone. */
export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }) {
  const pathname = usePathname() || currentPath || "/";
  const s = uiStringsFor(config.language || "zh");
  const nav: { label: string; href: string }[] = (config.nav || []).map((item) => ({ label: item.label, href: item.href }));
  void pathname;
  return (
    <header className="site-header" data-chrome="header">
      <Analytics />
      <div className="container">
        <div className="bar">
          <Brand config={config} />
          <nav className="nav" aria-label={s.menuLabel}>
            <Links items={nav} />
          </nav>
        </div>
        <nav id="phone-nav" className="phone-nav" aria-label={s.menuLabel}>
          <Links items={nav} />
        </nav>
      </div>
    </header>
  );
}

/** The footer's groups and its smallprint: every top-level page is reachable from here. */
export function SiteFooter({ config }: { config: SiteConfig }) {
  const s = uiStringsFor(config.language || "zh");
  const groups = (config.footerGroups || []).map((group) => ({
    title: group.title,
    items: (group.links || []).map((item) => ({ label: item.label, href: item.href })),
  }));
  const freePlan = config.publicSalesAllowed === false && !config.runtimeRequirements?.requiresBilling;
  return (
    <footer className="site-footer" data-chrome="footer">
      <div className="container">
        <div className="footer-grid" style={{ "--groups": groups.length || 1 } as CSSProperties}>
          <div className="footer-about">
            <Brand config={config} />
            {config.footerNote ? <p>{config.footerNote}</p> : null}
          </div>
          {groups.map((group) => (
            <div key={group.title} className="footer-group">
              <h2>{group.title}</h2>
              <Links items={group.items} />
            </div>
          ))}
        </div>
        <div className="footer-small">
          <span>© {new Date().getFullYear()} {config.brandName}</span>
          {freePlan ? (
            <a href="https://shipsite.ai" target="_blank" rel="noopener">
              {s.freePlanCredit}
            </a>
          ) : null}
        </div>
      </div>
    </footer>
  );
}

/** The first focusable thing on every page. */
export function SkipLink({ children }: { children?: ReactNode }) {
  return <a className="skip-link" href="#main">{children ?? "跳到主要内容"}</a>;
}
