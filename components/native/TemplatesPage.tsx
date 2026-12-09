import Link from "next/link";
import { SiteHeader, SiteFooter, SkipLink } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { absoluteSiteUrl } from "@/lib/site-config";
import type { NativeRouteProps } from "./registry";
import TemplateStudio from "./TemplateStudio";
import { mdInline, type PageCopy } from "./md";

// /templates/ (tool_variant): the free templates, the same editor as the home
// page opened on the one picked, then the rest of the copy in pricing's
// two-column sections.
export default function TemplatesPage({ content, config }: NativeRouteProps) {
  const s = uiStringsFor(config.language || "zh");
  const c = content as unknown as PageCopy;
  const sections = c.sections ?? [];
  const byId = (id: string) => sections.find((x) => x.id === id);
  const styles = byId("styles");
  const rest = sections.filter((x) => x.id !== "styles" && x.id !== "tool" && x.id !== "faq" && x.id !== "start");
  return (
    <>
      <SkipLink />
      <SiteHeader config={config} />
      <main id="main" className="page">
        <header className="page-head container">
          <h1>{c.h1}</h1>
          <p className="lede">{mdInline(c.heroText ?? "")}</p>
          {(c.ctas ?? []).map((cta) => <p key={cta.href}><Link className="btn btn-secondary" href={cta.href}>{cta.label}</Link></p>)}
        </header>

        <TemplateStudio strings={s} base={absoluteSiteUrl("/")} styles={styles ?? { title: "", body: "" }} tool={byId("tool") ?? { title: "", body: "" }} />

        {rest.map((sec) => (
          <section key={sec.id} id={sec.id} className="section container two-col">
            <div>
              <h2 className="section-head">{sec.title}</h2>
              <div className="prose">{(sec.body ?? "").split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i}>{mdInline(p)}</p>)}</div>
            </div>
            {sec.items && sec.items.length > 0 && (
              <ul className="cards">
                {sec.items.map((it) => <li key={it.title} className="card"><h3>{it.title}</h3><p>{mdInline(it.body)}</p></li>)}
              </ul>
            )}
          </section>
        ))}

        {(c.faq ?? []).length > 0 && (
          <section id="faq" className="section container two-col" aria-label={byId("faq")?.title}>
            <div>
              <h2 className="section-head">{byId("faq")?.title}</h2>
              {(byId("faq")?.body ?? "").split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i} className="section-lead">{mdInline(p)}</p>)}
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

        <section id="start" className="section container closing" aria-labelledby="start-title">
          <h2 className="section-head" id="start-title">{byId("start")?.title}</h2>
          <p className="lede">{mdInline(byId("start")?.body ?? "")}</p>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
