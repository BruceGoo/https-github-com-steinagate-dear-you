"use client";
import { useState } from "react";
import { SiteHeader, SiteFooter, SkipLink } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { mdInline, type PageCopy } from "./md";

export default function ContactPage({ content, config }: NativeRouteProps) {
  const s = uiStringsFor(config.language || "zh");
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
        <section className="section container contact-grid">
          <ContactForm s={s} />
          <div className="contact-aside">
            {sections.map((sec) => (
              <div key={sec.id}>
                <h2 className="section-head">{sec.title}</h2>
                <div className="prose">{(sec.body ?? "").split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i}>{mdInline(p)}</p>)}</div>
                {sec.items && sec.items.length > 0 && (
                  <dl className="cards">
                    {sec.items.map((it) => <div key={it.title} className="card"><dt>{it.title}</dt><dd>{mdInline(it.body)}</dd></div>)}
                  </dl>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

function ContactForm({ s }: { s: ReturnType<typeof uiStringsFor> }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setStatus(s.contactSending);
    try {
      const r = await fetch("/api/_site/contact", { method: "POST", body: data });
      const j = await r.json().catch(() => ({}) as Record<string, unknown>);
      if (!r.ok || j.ok === false) throw new Error(String(j?.error ?? r.status));
      form.reset();
      setStatus(s.contactSent);
    } catch {
      setStatus(s.contactFailed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="contact-form" data-shipsite-contact onSubmit={submit}>
      <h2 className="section-head">{s.contactFormTitle}</h2>
      <label>
        <span>{s.contactSubject}</span>
        <input name="subject" maxLength={120} autoComplete="off" />
      </label>
      <label>
        <span>{s.contactEmail}</span>
        <input type="email" name="email" required autoComplete="email" />
      </label>
      <label>
        <span>{s.contactMessage}</span>
        <textarea name="message" rows={7} required maxLength={4000} />
      </label>
      <button className="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>{busy ? s.contactSending : s.contactSend}</button>
      <p className="form-status" data-shipsite-status role="status" aria-live="polite">{status}</p>
    </form>
  );
}
