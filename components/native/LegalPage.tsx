import { SiteHeader, SiteFooter, SkipLink } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";
import { mdInline, type PageCopy } from "./md";

/** Privacy, terms and refund: one legal page reads like the next, so they share this reader. */
export default function LegalPage({ content, config }: NativeRouteProps) {
  const c = content as unknown as PageCopy;
  const sections = c.sections ?? [];
  return (
    <>
      <SkipLink />
      <SiteHeader config={config} />
      <main id="main" className="page">
        <header className="page-head container">
          <h1>{c.h1}</h1>
          <p>{mdInline(c.heroText ?? "")}</p>
        </header>
        <div className="section container legal">
          <nav className="legal-toc" aria-label={content.title}>
            <ol>
              {sections.map((sec) => <li key={sec.id}><a href={`#${sec.id}`}>{sec.title}</a></li>)}
            </ol>
          </nav>
          <div className="legal-body">
            {sections.map((sec) => (
              <section key={sec.id} id={sec.id}>
                <h2>{sec.title}</h2>
                <div className="prose">{(sec.body ?? "").split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i}>{mdInline(p)}</p>)}</div>
                {sec.items && sec.items.length > 0 && (
                  <ul className="cards">
                    {sec.items.map((it) => <li key={it.title} className="card"><h3>{it.title}</h3><p>{mdInline(it.body)}</p></li>)}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
