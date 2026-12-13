import { CardMaker } from "./CardMaker";
import { HeroTool } from "../Layout";
import { PageShell, rich } from "../site/PageShell";
import { ContentSection, ClosingSection, Faq } from "../site/ContentBlocks";
import type { NativeRouteProps } from "./registry";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

/** The home page: the headline, one sentence and the card tool on the first screen; the visitor's questions below, and back to the tool. */
export default function HomePage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  // The closing section is the one named "closing", else the page's last section, so the page ends on it, after the FAQ.
  const closing = sections.find((x) => x.id === "closing") ?? sections[sections.length - 1];
  return (
    <PageShell currentPath="/">
      <HeroTool id="card-maker" title={content.h1} intro={rich(content.heroText)}>
        <div className="ss-tool">
          <CardMaker strings={s} />
        </div>
      </HeroTool>

      {sections.filter((x) => x.id !== "closing" && x.id !== closing?.id).map((section) => (
        <ContentSection key={section.id} section={section} />
      ))}

      <Faq items={content.faq ?? []} title={s.faqTitle} />

      {closing ? <ClosingSection section={closing} label={s.closingAction} /> : null}
    </PageShell>
  );
}
