import { PageShell, Link, rich } from "../site/PageShell";
import { Section } from "../Layout";
import { ClosingSection, ContentSection, Faq, Steps } from "../site/ContentBlocks";
import { THEMES, type ThemeId } from "../../lib/card-engine";
import type { NativeRouteProps } from "./registry";
import { siteConfig } from "../../lib/site-config";
import { themeNames, uiStringsFor } from "../../lib/ui-strings";

// Only the cover themes the generator really has, in the generator's own order.
const THEME_ORDER: ThemeId[] = ["spring", "birthday", "newyear", "moon", "christmas"];
const themeByTitle: Record<string, ThemeId> = {};
for (const id of THEME_ORDER) themeByTitle[themeNames[id]] = id;

// The sections this page writes in a fixed order; the rest follow the FAQ, unchanged.
/* "styles" is already the cover grid above; listing it again repeated every theme line. */
const BEFORE_FAQ = ["button-preset", "only-real", "send-four-steps", "wechat-share", "saved"];

/** The templates page: each theme's cover drawn from its own colours, what to write with it, and a button into the tool with that theme preselected. */
export default function TemplatesPage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const styles = sections.find((x) => x.id === "styles");
  const closing = sections.find((x) => x.id === "closing");
  const beforeFaq = BEFORE_FAQ.map((id) => sections.find((x) => x.id === id)).filter((x) => x !== undefined);
  const afterFaq = sections.filter((x) => x.id !== "closing" && x.id !== "styles" && !BEFORE_FAQ.includes(x.id));
  const items = (styles?.items ?? []).filter((item) => themeByTitle[item.title] !== undefined);

  return (
    <PageShell currentPath="/templates">
      <header className="page-intro ss-container">
        <h1>{content.h1}</h1>
        <p>{rich(content.heroText)}</p>
      </header>

      {styles ? (
        <Section id={styles.id} title={styles.title} lead={rich(styles.body)} className="tpl-section">
          <div className="tpl-grid">
            {items.map((item) => {
              const slug = themeByTitle[item.title];
              const theme = THEMES[slug];
              return (
                <article className="tpl-card" key={item.title}>
                  <div
                    className="tpl-cover"
                    data-theme={slug}
                    role="img"
                    aria-label={`${theme.name}主题封面`}
                    style={{ "--tpl-top": theme.layers[1], "--tpl-bottom": theme.bg, "--tpl-ink": theme.accent } as React.CSSProperties}
                  />
                  <h3>{theme.name}主题</h3>
                  <p>{rich(item.body)}</p>
                  <Link href={`/?theme=${slug}#card-maker`} data-theme-link={slug}>用{theme.name}主题做</Link>
                </article>
              );
            })}
          </div>
        </Section>
      ) : null}

      {beforeFaq.map((section) => (
        <Section key={section.id} id={section.id} title={section.title} lead={rich(section.body)} className="tpl-section">
          <ul className="ss-points">
            {(section.items ?? []).map((item) => {
              const slug = themeByTitle[item.title];
              return (
                <li key={item.title}>
                  <strong className="ss-point-title">{item.title}</strong>
                  <span> {rich(item.body)}</span>
                  {slug && item.title.startsWith("用") ? (
                    <>
                      {" "}
                      <Link href={`/?theme=${slug}#card-maker`} data-theme-link={slug}>{item.title}</Link>
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {section.steps ? <Steps steps={section.steps} /> : null}
        </Section>
      ))}

      <Faq items={content.faq ?? []} title="常见问题：照片最多六张、要注册吗" />

      {afterFaq.map((section) => (
        <ContentSection key={section.id} section={section} className="tpl-section" />
      ))}

      {closing ? <ClosingSection section={closing} href="/?theme=spring#card-maker" label="用春节主题做" /> : null}
    </PageShell>
  );
}
