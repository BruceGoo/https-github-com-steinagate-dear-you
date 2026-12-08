"use client";

// The nav's links, marked with aria-current from the path the visitor is on.
// Items and words come in as props: a client component never reads the config.

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { label: string; href: string };

function isCurrent(pathname: string, href: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  const target = href.replace(/\/+$/, "") || "/";
  return path === target || (target !== "/" && path.startsWith(`${target}/`));
}

export function NavLinks({ items, className }: { items: NavItem[]; className?: string }) {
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
