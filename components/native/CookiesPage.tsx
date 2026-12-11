import { PageShell } from "../site/PageShell";
import { DocHero, DocContents, DocSections } from "../site/LegalParts";
import { uiStringsFor } from "../../lib/ui-strings";
import { siteConfig } from "../../lib/site-config";
import type { NativeRouteProps } from "./registry";

/** The cookie policy: a contents list beside short sections on what the site stores and why. */
export default function CookiesPage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  return (
    <PageShell>
      <DocHero content={content} />
      <div className="ss-container ss-doc ss-doc-side">
        <DocContents sections={sections} title={s.onThisPage} />
        <DocSections sections={sections} />
      </div>
    </PageShell>
  );
}
