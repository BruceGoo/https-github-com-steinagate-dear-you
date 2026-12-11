import { PageShell, Link, rich } from "../site/PageShell";
import { Section } from "../Layout";
import { ContentSection, ClosingSection, Faq } from "../site/ContentBlocks";
import { Steps } from "../site/ContentBlocks";
import type { NativeRouteProps } from "./registry";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

const SLUG: Record<string, string> = { 生日: "birthday", 新年与春节: "spring", 中秋: "midautumn", 教师节: "teacher", 母亲节与父亲节: "parents", 圣诞节: "christmas", 毕业与告别: "graduate" };

/** The templates page: each theme's cover drawn from its own colours, what to write with it, and a way into the tool. */
export default function TemplatesPage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const styles = sections.find((x) => x.id === "styles");
  const closing = sections.find((x) => x.id === "closing");
  return (
    <PageShell currentPath="/templates">
      <header className="page-intro ss-container">
        <h1>{content.h1}</h1>
        <p>{rich(content.heroText)}</p>
        <div className="page-intro-action ss-closing-action">
          <Link href="/#card-maker">{s.useTemplate}</Link>
        </div>
      </header>

      {styles ? (
        <Section id={styles.id} title={styles.title} lead={rich(styles.body)} className="tpl-section">
          <div className="tpl-grid">
            {(styles.items ?? []).map((item) => {
              const slug = SLUG[item.title] ?? "spring";
              return (
                <article className="tpl-card" key={item.title}>
                  <div className="tpl-cover" data-theme={slug} role="img" aria-label={`${item.title}主题封面`} />
                  <h3>{item.title}</h3>
                  <p>{rich(item.body)}</p>
                  <Link href={`/#card-maker`} data-theme-link={slug}>{s.makeWithTheme}</Link>
                </article>
              );
            })}
          </div>
        </Section>
      ) : null}

      {sections.filter((x) => x.id !== "styles" && x.id !== "closing").map((section) => (
        <ContentSection key={section.id} section={section} />
      ))}

      <Faq items={content.faq ?? []} title={s.faqTitle} />

      {closing ? <ClosingSection section={closing} label={s.useTemplate} /> : null}
    </PageShell>
  );
}
