import { CardMaker } from "./CardMaker";
import { PageShell, rich } from "../site/PageShell";
import { ContentSection, ClosingSection, Faq } from "../site/ContentBlocks";
import type { NativeRouteProps } from "./registry";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

/** The home page: the headline, one sentence and the card tool on the first screen; the visitor's questions below, and back to the tool. */
export default function HomePage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const closing = sections.find((x) => x.id === "closing");
  return (
    <PageShell currentPath="/">
      <section className="ss-hero" id="card-maker" aria-labelledby="home-title">
        <div className="ss-container">
          <h1 id="home-title">{content.h1}</h1>
          <p className="ss-hero-lead">{rich(content.heroText)}</p>
          <div className="ss-hero-tool ss-tool" data-tool="card-maker">
            <CardMaker strings={s} />
          </div>
        </div>
      </section>

      {sections.filter((x) => x.id !== "closing").map((section) => (
        <ContentSection key={section.id} section={section} />
      ))}

      <Faq items={content.faq ?? []} title={s.faqTitle} />

      {closing ? <ClosingSection section={closing} label={s.closingAction} /> : null}
    </PageShell>
  );
}
