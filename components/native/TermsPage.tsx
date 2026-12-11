import { PageShell } from "../site/PageShell";
import { DocHero, DocContents, DocSections } from "../site/LegalParts";
import { uiStringsFor } from "../../lib/ui-strings";
import { siteConfig } from "../../lib/site-config";
import type { NativeRouteProps } from "./registry";

/** The terms of use: numbered articles under a contents list across the top. */
export default function TermsPage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  return (
    <PageShell>
      <DocHero content={content} />
      <div className="ss-container ss-doc ss-doc-top">
        <DocContents sections={sections} title={s.onThisPage} />
        <DocSections sections={sections} />
      </div>
    </PageShell>
  );
}
