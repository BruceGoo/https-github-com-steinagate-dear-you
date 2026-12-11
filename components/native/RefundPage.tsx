import { PageShell } from "../site/PageShell";
import { DocHero, DocContents, DocSections } from "../site/LegalParts";
import { uiStringsFor } from "../../lib/ui-strings";
import { siteConfig } from "../../lib/site-config";
import type { NativeRouteProps } from "./registry";

/** The refund policy: what was bought, how to cancel, what is refunded, each as numbered steps. */
export default function RefundPage({ content }: NativeRouteProps) {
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
