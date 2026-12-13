import { PageShell, rich } from "../site/PageShell";
import { Section } from "../Layout";
import { ClosingSection, ContentSection, Faq, SectionList } from "../site/ContentBlocks";
import { THEMES, type ThemeId } from "../../lib/card-engine";
import type { NativeRouteProps } from "./registry";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

// Only the cover themes the generator really has, in the generator's own order.
const THEME_ORDER: ThemeId[] = ["spring", "birthday", "newyear", "moon", "christmas"];

/**
 * The templates page: the five real cover themes first (each cover drawn from its own colours,
 * a click opens the tool with that theme), then the page's sections in their approved order,
 * the questions, and back to the tool.
 */
export default function TemplatesPage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const styles = sections.find((x) => x.id === "styles");
  const closing = sections.find((x) => x.id === "start") ?? sections.find((x) => x.id === "closing");

  return (
    <PageShell currentPath="/templates">
      <header className="page-intro ss-container">
        <h1>{content.h1}</h1>
        <p>{rich(content.heroText)}</p>
      </header>

      {styles ? (
        <Section id={styles.id} title={styles.title} className="tpl-section">
          <div className="tpl-grid">
            {THEME_ORDER.map((slug) => {
              const theme = THEMES[slug];
              return (
                <article className="tpl-card" key={slug}>
                  <div
                    className="tpl-cover"
                    data-theme={slug}
                    role="img"
                    aria-label={`${theme.name}主题封面`}
                    style={{ "--tpl-top": theme.layers[1], "--tpl-bottom": theme.bg, "--tpl-ink": theme.accent } as React.CSSProperties}
                  />
                  <h3>{theme.name}主题</h3>
                  <Link href={`/?theme=${slug}#card-maker`} data-theme-link={slug}>{s.makeWithTheme.replace("{theme}", theme.name)}</Link>
                </article>
              );
            })}
          </div>
          {styles.body ? <p className="tpl-lead">{rich(styles.body)}</p> : null}
          <SectionList items={styles.items ?? []} />
        </Section>
      ) : null}

      {sections.filter((x) => x.id !== "styles" && x.id !== closing?.id).map((section) => (
        <ContentSection key={section.id} section={section} className="tpl-section" />
      ))}

      <Faq items={content.faq ?? []} title={s.faqTitle} />

      {closing ? <ClosingSection section={closing} href="/#card-maker" label={s.closingAction} /> : null}
    </PageShell>
  );
}
