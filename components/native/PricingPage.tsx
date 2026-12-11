import { PageShell, Link, rich } from "../site/PageShell";
import { ContentSection, Faq } from "../site/ContentBlocks";
import { SectionTable } from "../site/ContentBlocks";
import { Section } from "../Layout";
import type { NativeRouteProps } from "./registry";
import { uiStringsFor } from "../../lib/ui-strings";
import { siteConfig } from "../../lib/site-config";

/** Splits a plan's frozen title ("专业版（按月）", "免费版 · $0") into its name and, when present, its price line. */
export function splitPlanTitle(title: string): { name: string; price: string | null } {
  const byDot = title.split(/\s+·\s+/);
  if (byDot.length === 2) return { name: byDot[0], price: byDot[1] };
  const match = /^(.+?)（(.+?)）$/.exec(title);
  return match ? { name: match[1], price: null } : { name: title, price: null };
}

/** A plan's body starts with its price ("$8 /月。"); the rest is what it includes. */
export function splitPlanBody(body: string): { price: string; includes: string } {
  const cut = body.indexOf("。");
  if (cut < 0) return { price: "", includes: body };
  return { price: body.slice(0, cut), includes: body.slice(cut + 1) };
}

/**
 * The pricing page: four plans side by side (the paid ones marked "即将上线" while the site launches free first),
 * one comparison table, then the questions about billing.
 */
export default function PricingPage({ content }: NativeRouteProps) {
  const s = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const plans = sections.find((x) => x.id === "plans");
  const comparison = sections.find((x) => x.id === "comparison");
  const faqLead = sections.find((x) => x.id === "faq");
  const paid = (item: { title: string }) => !item.title.startsWith("免费版");

  return (
    <PageShell>
      <header className="page-intro ss-container">
        <p className="ss-eyebrow">{s.pricingEyebrow}</p>
        <h1>{content.h1}</h1>
        <p>{rich(content.heroText)}</p>
        <div className="page-intro-action ss-closing-action">
          <Link href="/#card-maker">{s.closingAction}</Link>
        </div>
      </header>

      {plans ? (
        <Section id={plans.id} title={plans.title} lead={rich(plans.body)} className="pricing-section">
          <div className="plan-grid">
            {(plans.items ?? []).map((item) => {
              const { name, price } = splitPlanTitle(item.title);
              const { price: bodyPrice, includes } = splitPlanBody(item.body);
              const isPaid = paid(item);
              return (
                <article className={`plan${isPaid ? "" : " plan-free"}`} key={item.title}>
                  <h3>{name}</h3>
                  <p className="plan-price">{price ?? bodyPrice}</p>
                  <p className="plan-note">{rich(includes)}</p>
                  {isPaid ? (
                    <p className="plan-note plan-terms">
                      <Link href="/refund/">可随时取消 · 退款说明</Link>
                    </p>
                  ) : null}
                  {isPaid ? (
                    <p className="plan-action">
                      <span className="plan-soon">{s.comingSoon}</span>
                    </p>
                  ) : null}
                  {!isPaid ? (
                    <p className="plan-action">
                      <Link href="/#card-maker">{s.useFreePlan}</Link>
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        </Section>
      ) : null}

      {comparison?.table ? (
        <Section id={comparison.id} title={comparison.title} lead={rich(comparison.body)} className="pricing-section">
          <SectionTable table={comparison.table} />
        </Section>
      ) : null}

      {faqLead ? <p className="pricing-faq-lead">{rich(faqLead.body)}</p> : null}
      <Faq items={content.faq ?? []} title={faqLead?.title ?? s.faqTitle} />
    </PageShell>
  );
}
