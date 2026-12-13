import type { ReactNode } from "react";
import { Section, Closing } from "../Layout";
import type { PageSection } from "../../lib/content";
import { rich, Link } from "./PageShell";

/** A table cell counts as a source link only when it is a real web address. */
function isHttpUrl(value: string | undefined | null): value is string {
  if (!value) return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/** A section's table, as a real table with its source links. */
export function SectionTable({ table }: { table: NonNullable<PageSection["table"]> }) {
  return (
    <div className="ss-table-wrap ss-scroll">
      <table className="ss-table">
        {table.caption ? <caption>{table.caption}</caption> : null}
        <thead><tr>{table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i}>
              {row.cells.slice(0, -1).map((cell, j) => <td key={j}>{j === 0 ? <strong>{cell}</strong> : rich(cell)}</td>)}
              <td>{isHttpUrl(row.sourceUrl) ? <a href={row.sourceUrl as string} target="_blank" rel="noopener noreferrer">来源</a> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SectionList({ items, className = "ss-points" }: { items: NonNullable<PageSection["items"]>; className?: string }) {
  return (
    <ul className={className}>
      {items.map((item, i) => (
        <li key={i}>
          <strong className="ss-point-title">{item.title}</strong>
          {item.body ? <span> {rich(item.body)}</span> : null}
        </li>
      ))}
    </ul>
  );
}

/** The steps of a how-to section: numbered plainly, in the kit's Points list. */
export function Steps({ steps }: { steps: NonNullable<PageSection["steps"]> }) {
  return (
    <ol className="ss-steps">
      {steps.map((step, i) => (
        <li key={i}>
          <strong>{step.title}</strong>
          <p>{rich(step.body)}</p>
          {step.image ? (
            <figure>
              <img src={step.image.src} alt={step.image.alt} loading="lazy" />
              {step.image.caption ? <figcaption>{step.image.caption}</figcaption> : null}
            </figure>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** A content section rendered by its own shape: steps, a list of items, a table or its body. */
export function ContentSection({ section, children, className }: { section: PageSection; children?: ReactNode; className?: string }) {
  if (section.id === "closing") return null;
  return (
    <Section id={section.id} title={section.title} lead={section.body ? rich(section.body) : undefined} band={section.id === "compare"} className={className}>
      {section.steps ? <Steps steps={section.steps} /> : null}
      {section.items?.length ? <SectionList items={section.items} /> : null}
      {section.table ? <SectionTable table={section.table} /> : null}
      {section.image ? (
        <figure>
          <img src={section.image.src} alt={section.image.alt} loading="lazy" />
          {section.image.caption ? <figcaption>{section.image.caption}</figcaption> : null}
        </figure>
      ) : null}
      {children}
    </Section>
  );
}

/** The page's one closing section: its last action is a link back to this page's tool. */
export function ClosingSection({ section, href = "#card-maker", label }: { section: PageSection; href?: string; label: string }) {
  return (
    <Closing id={section.id} title={section.title} line={rich(section.body)} action={<Link href={href}>{label}</Link>} />
  );
}

export function Faq({ items, title }: { items: { question: string; answer: string }[]; title: string }) {
  return (
    <Section id="faq" title={title}>
      <div className="ss-faq">
        {items.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{rich(item.answer)}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
