"use client";

// /templates/: the 12 covers as cards, each with a button that opens the home
// page's own editor below them with that cover. One editor, no new tool.

import { useState } from "react";
import CardMaker from "./CardMaker";
import { THEMES } from "@/lib/card-link";
import { mdInline } from "./md";

export default function TemplateStudio({ strings, base, styles, tool }: {
  strings: Record<string, string>; base: string;
  styles: { title: string; body: string; items?: { title: string; body: string }[] };
  tool: { title: string; body: string };
}) {
  const [picked, setPicked] = useState("spring-festival");
  const covers = (styles.items ?? []).map((item) => ({ ...item, theme: THEMES.find((theme) => theme.label === item.title) }));
  const choose = (id: string) => {
    setPicked(id);
    document.getElementById("tool")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <>
      <section id="styles" className="section container" aria-labelledby="styles-title">
        <h2 className="section-head" id="styles-title">{styles.title}</h2>
        <p className="section-lead">{mdInline(styles.body)}</p>
        <ul className="cards templates">
          {covers.map((item) => {
            const selected = item.theme?.id === picked;
            return (
              <li key={item.title} className="card">
                <span className="template-swatch" style={{ background: item.theme?.sky[0] }} aria-hidden="true" />
                <h3>{item.title}</h3>
                <p>{mdInline(item.body)}</p>
                {item.theme && (
                  <button type="button" className="btn btn-secondary template-pick" aria-pressed={selected} onClick={() => choose(item.theme!.id)}>
                    {selected ? "已选这套，在下方做" : "用这套模板"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section id="tool" className="section container" aria-labelledby="tool-title">
        <h2 className="section-head" id="tool-title">{tool.title}</h2>
        <p className="section-lead">{mdInline(tool.body)}</p>
        <CardMaker s={strings} idPrefix="ec" base={base} pickedTheme={picked} />
      </section>
    </>
  );
}
