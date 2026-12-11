"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Footer, Header } from "../Layout";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "../../lib/site-config";

export type SiteHeaderProps = { config: SiteConfig; currentPath?: string };
export type SiteFooterProps = { config: SiteConfig; currentPath?: string };

const norm = (p?: string) => (p ? `/${p.replace(/^\/+|\/+$/g, "")}` : "/");

function isCurrent(href: string, current?: string) {
  const h = norm(href);
  const c = norm(current);
  if (h === "/") return c === "/" || c === "";
  return c === h || c.startsWith(`${h}/`);
}

/** A link whose words come from the config's nav entries (label, href), with its aria-current. */
export function ConfigNavLink({ href, label, current }: { href: string; label: string; current?: string }) {
  return (
    <Link href={href} aria-current={isCurrent(href, current) ? "page" : undefined}>
      {label}
    </Link>
  );
}

/** The header: the brand (config.brandLogo) on the left, config.nav links grouped, the account end; one drawer on a phone. */
export function SiteHeader({ config, currentPath }: SiteHeaderProps) {
  const s = uiStringsFor(config.language);
  const pathname = usePathname();
  const current = pathname ?? currentPath;
  const nav = config.nav ?? [];
  return (
    <Header
      className="site-header"
      menuLabel={s.menu}
      brand={
        <Link href="/" className="site-brand" aria-label={siteConfig.brandName}>
          {siteConfig.brandLogo ? <img src={siteConfig.brandLogo} alt="" width="36" height="36" /> : null}
          <span>{siteConfig.brandName}</span>
        </Link>
      }
      links={nav.map((item) => (
        <ConfigNavLink key={item.href} href={item.href} label={item.label} current={current} />
      ))}
    />
  );
}

/** The footer: one column per group in config.footerGroups, then the small print (config.footerNote). */
export function SiteFooter({ config }: SiteFooterProps) {
  const groups = config.footerGroups ?? [];
  const pathname = usePathname();
  return (
    <Footer
      className="site-footer"
      smallprint={
        <>
          <p>{config.footerNote}</p>
          <p>© {new Date().getFullYear()} {config.brandName}</p>
        </>
      }
    >
      {groups.map((group) => (
        <div className="site-footer-col" key={group.title}>
          <p className="site-footer-title">{group.title}</p>
          <ul>
            {group.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={isCurrent(link.href, pathname) ? "page" : undefined}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Footer>
  );
}

/** The named buttons and links the chrome contract looks for. */
export type { ReactNode };
