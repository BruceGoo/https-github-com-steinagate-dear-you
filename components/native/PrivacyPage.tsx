import { PageShell } from "../site/PageShell";
import { DocHero, DocContents, DocSections } from "../site/LegalParts";
import { uiStringsFor } from "../../lib/ui-strings";
import { siteConfig } from "../../lib/site-config";
import type { NativeRouteProps } from "./registry";

/** The privacy policy: its sections beside a contents list that stays in view while reading. */
export default function PrivacyPage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  return (
    <PageShell>
      <DocHero content={content} />
      <div className="ss-container ss-doc ss-doc-side">
        <DocContents sections={sections} title={s.onThisPage} />
        <div>
          <DocSections sections={sections} />
        </div>
      </div>
    </PageShell>
  );
}
