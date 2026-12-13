import { PageShell, rich } from "../site/PageShell";
import { Section } from "../Layout";
import { SectionList } from "../site/ContentBlocks";
import { ContactForm } from "../site/ContactForm";
import type { NativeRouteProps } from "./registry";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

/**
 * The contact page: the form is the page's job, so it sits at the top beside what to write;
 * what follows is the rest of the approved copy, in its order.
 */
export default function ContactPage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const write = sections.find((x) => x.id === "what-to-write");
  return (
    <PageShell>
      <header className="page-intro ss-container">
        <h1>{content.h1}</h1>
        <p>{rich(content.heroText)}</p>
      </header>

      <Section id="write-to-us" title={s.contactTitle} aside={write ? <div id="what-to-write"><SectionList items={write.items ?? []} /></div> : undefined} className="contact-section">
        <ContactForm strings={s} />
      </Section>

      {sections.filter((x) => x.id !== "what-to-write").map((section) => (
        <Section key={section.id} id={section.id} title={section.title} lead={rich(section.body)}>
          {section.items?.length ? <SectionList items={section.items} /> : null}
        </Section>
      ))}
    </PageShell>
  );
}
