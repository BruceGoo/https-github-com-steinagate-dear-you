"use client";

import { useState, type FormEvent } from "react";

/** The contact page's one form: posts the message to the site's own Worker and says in the status line whether it was stored. */
export function ContactForm({ strings }: { strings: { contactStatusSending: string; contactStatusSent: string; contactStatusFailed: string; contactName: string; contactEmail: string; contactMessage: string; contactSend: string } }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setBusy(true);
    setStatus(strings.contactStatusSending);
    try {
      const res = await fetch("/api/_site/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (!res.ok || json.ok !== true) throw new Error(String(res.status));
      form.reset();
      setStatus(strings.contactStatusSent);
    } catch {
      setStatus(strings.contactStatusFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ss-form contact-form" data-shipsite-contact onSubmit={submit} aria-busy={busy}>
      <label>
        {strings.contactName}
        <input name="name" autoComplete="name" />
      </label>
      <label>
        {strings.contactEmail}
        <input type="email" name="email" autoComplete="email" required />
      </label>
      <label>
        {strings.contactMessage}
        <textarea name="message" rows={6} required />
      </label>
      <button type="submit" disabled={busy}>{busy ? strings.contactStatusSending : strings.contactSend}</button>
      <p data-shipsite-status role="status" aria-live="polite">{status}</p>
    </form>
  );
}
