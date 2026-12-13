import type { ReactNode } from "react";
import type { PageContent, PageSection } from "../../lib/content";
import { rich, Link } from "./PageShell";
import { ContentSection } from "./ContentBlocks";

/** A legal or policy page's heading: the h1, its lead, and the copy's calls to action as links. */
export function DocHero({ content, aside }: { content: PageContent; aside?: ReactNode }) {
  return (
    <header className="page-intro ss-container">
      <h1>{content.h1}</h1>
      <p>{rich(content.heroText)}</p>
      {content.ctas?.length ? (
        <p className="page-intro-action ss-closing-action">
          {content.ctas.map((cta) => (
            <Link key={cta.href} href={cta.href}>{cta.label}</Link>
          ))}
        </p>
      ) : null}
      {aside}
    </header>
  );
}

/** In-page contents: one link to each section, in the copy's order. */
export function DocContents({ sections, title }: { sections: PageSection[]; title: string }) {
  return (
    <nav className="ss-doc-nav" aria-label={title}>
      <h2>{title}</h2>
      <ol>
        {sections.map((section) => (
          <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>
        ))}
      </ol>
    </nav>
  );
}

/** Every section of the page in the copy's order. */
export function DocSections({ sections }: { sections: PageSection[] }) {
  return <div className="ss-doc-main">{sections.map((section) => <ContentSection key={section.id} section={section} />)}</div>;
}
