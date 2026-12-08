import { Analytics } from "@/components/site/Analytics";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import config from "@/lib/site-config.json";
import { uiStringsFor } from "@/lib/ui-strings";
import { NavLinks, type NavItem } from "./NavLinks";
import { PhoneMenu } from "./PhoneMenu";

const language = config.language || "zh";
const s = uiStringsFor(language);
const nav: NavItem[] = (config.nav || []).map((item) => ({ label: item.label, href: item.href }));

function Brand({ className }: { className?: string }) {
  return (
    <Link href="/" className={`brand${className ? ` ${className}` : ""}`}>
      {config.brandLogo ? <img src={config.brandLogo} alt="" width={34} height={34} /> : null}
      <span>{config.brandName}</span>
    </Link>
  );
}

/** One row on a desktop: brand at the left, the nav grouped close at the right; the same links as one short row on a phone. */
export function SiteHeader(_props: Record<string, never> = {}) {
  return (
    <header className="site-header" data-chrome="header">
      <Analytics />
      <div className="container">
        <div className="bar">
          <Brand />
          <nav className="nav" aria-label={s.menuLabel}>
            <NavLinks items={nav} />
          </nav>
          <PhoneMenu label={s.menuLabel} closeLabel={s.menuCloseLabel} />
        </div>
        <nav id="phone-nav" className="phone-nav" aria-label={s.menuLabel}>
          <NavLinks items={nav} />
        </nav>
      </div>
    </header>
  );
}

/** The footer's groups and its smallprint: every top-level page is reachable from here. */
export function SiteFooter(_props: Record<string, never> = {}) {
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
            <Brand />
            {config.footerNote ? <p>{config.footerNote}</p> : null}
          </div>
          {groups.map((group) => (
            <div key={group.title} className="footer-group">
              <h2>{group.title}</h2>
              <NavLinks items={group.items} />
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
