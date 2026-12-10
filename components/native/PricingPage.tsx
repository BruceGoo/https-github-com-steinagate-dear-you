import type { ReactNode } from "react";
import Link from "next/link";
import { SiteHeader, SiteFooter, SkipLink } from "@/components/site/SiteChrome";
import PlanActions from "@/components/site/PlanActions";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { mdInline, type PageCopy } from "./md";

// Figures from the pricing contract (monetization/1.3): the yuan a buyer pays today,
// each with its USD equivalent (7.1 CNY per USD) said once beside it.
type Tier = {
  id: string; name: string; lead: string; big: string; per: string; note: ReactNode; terms: string;
  perks: string[]; checkout: boolean; lead2?: boolean;
};
const tiers: Tier[] = [
  { id: "free", name: "免费", lead: "现在就做一张，不用注册", big: "¥0", per: "（$0）", terms: "不用注册，贺卡不带水印", checkout: false, note: "不花钱，不用登录",
    perks: ["12 套节日主题", "自己写祝福语", "最多 6 张照片", "拆火漆、展开、点树的动画贺卡", "导出 1080px PNG 贺卡", "贺卡链接发微信"] },
  { id: "pro", name: "AI 贺卡会员", lead: "一句话，AI 帮你画出这张卡", big: "¥9.9", per: "首月", lead2: true, terms: "新客户首月 ¥9.9（$1.40 first month），之后 ¥19（$2.70/month），可随时取消", checkout: true, note: "随时取消",
    perks: ["每月 60 张 AI 贺卡", "每月 60 条 AI 祝福语", "500 套主题", "保存最近 100 张贺卡", "含免费版的全部功能"] },
  { id: "studio", name: "创意视频会员", lead: "会动的视频贺卡，直接发微信", big: "¥39", per: "/月（$5.50/month）", terms: "按月付费，可随时取消", checkout: true, note: "随时取消",
    perks: ["每月 60 次视频导出", "每月 200 张 AI 贺卡", "AI 优先生成", "保存最近 500 张贺卡", "含 AI 贺卡会员的全部功能"] },
];
const yearly = [
  { id: "pro-annual", name: "AI 贺卡会员 · 年付", big: "¥15.8", per: "/月", raw: "190", note: "按年 ¥190（$26.80/year，billed yearly）计费", terms: "每年支付 ¥190，可随时取消，不再续费", perks: ["权益与 AI 贺卡会员月付相同", "比月付省约 17%"] },
  { id: "studio-annual", name: "创意视频会员 · 年付", big: "¥32.5", per: "/月", raw: "390", note: "按年 ¥390（$54.90/year，billed yearly）计费", terms: "每年支付 ¥390，可随时取消，不再续费", perks: ["权益与创意视频会员月付相同", "比月付省约 17%"] },
  { id: "pack-10", name: "10 张 AI 贺卡包", big: "¥12.9", per: " 一次（$1.80 once）", raw: "12.9", note: "不自动续费，额度用完为止", terms: "一次性付 ¥12.9（$1.80 once），含 10 张 AI 贺卡和 10 条祝福语，不含视频导出和保存记录", perks: ["只为这一次祝福", "10 张 AI 贺卡", "10 条 AI 祝福语"] },
];

export default function PricingPage({ content, config }: NativeRouteProps) {
  const s = uiStringsFor(config.language || "zh");
  const c = content as unknown as PageCopy;
  const sections = c.sections ?? [];
  const table = sections.find((x) => x.table)?.table;
  const columns = (table?.columns ?? []) as string[];
  const rows = (table?.rows ?? []) as unknown as ({ cells?: (string | { text: string; ok?: boolean })[] } | (string | { text: string; ok?: boolean })[])[];
  const free = <Link href="#card">{s.pricingStartFree}</Link>;
  // Free first: the paid plans' one line (payments not open yet) stands once below the grid.
  const action = (id: string) => (id === "free" ? free : null);
  return (
    <>
      <SkipLink />
      <SiteHeader config={config} />
      <main id="main" className="page">
        <header className="page-head container">
          <h1>{c.h1}</h1>
          <p>{mdInline(c.heroText ?? "")}</p>
        </header>

        <section className="section container" aria-label={s.pricingPlans}>
          <div className="plans">
            {tiers.map((t) => (
              <article key={t.id} className="plan" data-plan={t.id}>
                <h2>{t.name}</h2>
                <p className="plan-lead">{t.lead}</p>
                <p className="price">
                  <strong className="price-big">{t.big}</strong>
                  <span className="price-per">{t.per}</span>
                </p>
                <p className="plan-terms">{t.terms}</p>
                <ul className="plan-perks">
                  {t.perks.map((p) => <li key={p}>{p}</li>)}
                </ul>
                {action(t.id)}
              </article>
            ))}
          </div>
          {/* Said once for every paid plan on this page, where the visitor picks one. */}
          <PlanActions tierId="*" label={s.pricingBuy} s={s} />
        </section>

        <section className="section container" aria-label={s.pricingOnce}>
          <h2 className="section-head">{s.pricingOnce}</h2>
          <p className="section-lead">{s.pricingAnnualLead}</p>
          <div className="plans plans-secondary">
            {yearly.map((t) => (
              <article key={t.id} className="plan" data-plan={t.id}>
                <h3>{t.name}</h3>
                <p className="price">
                  <strong className="price-big">{t.big}</strong>
                  <span className="price-per">{t.per}</span>
                </p>
                <p className="plan-note">{t.note}</p>
                <ul className="plan-perks">
                  {t.perks.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {rows.length > 0 && columns.length > 1 && (
          <section id="comparison" className="section container" aria-label={s.pricingCompare}>
            <h2 className="section-head">{s.pricingCompare}</h2>
            <div className="table-wrap">
              <table>
                <thead><tr>{columns.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                <tbody>
                  {rows.map((row, i) => {
                    // A row's first cell is its own label (the header's "项目" column).
                    const r = (Array.isArray(row) ? row : row.cells ?? []) as (string | { text: string })[];
                    return (
                    <tr key={i}>
                      <th scope="row">{String(r[0])}</th>
                      {r.slice(1).map((cell, j) => {
                        const v = typeof cell === "string" ? cell : cell?.text ?? "";
                        return <td key={j}>{v === "—" || v === "✗" ? v : v || "—"}</td>;
                      })}
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {sections.filter((x) => !x.table && x.id !== "faq").map((sec) => (
          <section key={sec.id} id={sec.id} className="section container">
            <div>
              <h2 className="section-head">{sec.title}</h2>
              <div className="prose">{(sec.body ?? "").split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i}>{mdInline(p)}</p>)}</div>
            </div>
            {sec.items && sec.items.length > 0 && (
              <ul className="cards plan-cards">
                {sec.items.map((it) => <li key={it.title} className="card"><h3>{it.title}</h3><p>{mdInline(it.body)}</p></li>)}
              </ul>
            )}
          </section>
        ))}

        {(c.faq ?? []).length > 0 && (
          <section className="section container" aria-label={s.faqTitle}>
            <div>
              <h2 className="section-head" id="faq">{s.faqTitle}</h2>
              {(sections.find((x) => x.id === "faq")?.body ?? "").split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i} className="section-lead">{mdInline(p)}</p>)}
            </div>
            <div className="faq">
              {c.faq!.map((f) => (
                <details key={f.question}>
                  <summary>{f.question}</summary>
                  <p>{mdInline(f.answer)}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
