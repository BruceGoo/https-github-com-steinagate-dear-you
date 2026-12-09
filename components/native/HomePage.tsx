import { SiteHeader, SiteFooter, SkipLink } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import CardMaker from "./CardMaker";
import { mdInline } from "./md";
import { absoluteSiteUrl } from "@/lib/site-config";

type Section = {
  id: string;
  title: string;
  body: string;
  steps?: { title: string; body: string }[];
  items?: { title: string; body: string }[];
};
type HomeContent = {
  h1: string;
  heroText: string;
  ctas: { label: string; href: string; primary?: boolean }[];
  sections: Section[];
  faq: { question: string; answer: string }[];
};

/** Each section's one picture: what is visible, and the sentence of the page it proves. */
const pictures: Record<string, { src: string; alt: string; caption: string }> = {
  "how-it-works": { src: "/images/home-writing-greeting.png", alt: "一双手在红色贺卡上书写祝福语", caption: "祝福语会原样写在卡面上，照片排在贺卡下沿。" },
  "recipient-opens": { src: "/images/home-phone-recipient.png", alt: "手机屏幕上是一张打开的电子贺卡", caption: "收件人在手机上点开链接，先看到封着的信封。" },
  "on-your-device": { src: "/images/home-printed-photos.png", alt: "一叠冲印出来的照片摊在桌面上", caption: "照片只在你的设备上缩小、排版，不会上传。" },
  "want-more": { src: "/images/home-envelope-wax-seal.png", alt: "一只封着火漆的红色信封", caption: "火漆一拆，祝福就亮了。" },
};

export default function HomePage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language || "zh");
  return <HomeView content={content as HomeContent} strings={strings} config={config} />;
}

function HomeView({ content, strings, config }: { content: HomeContent; strings: ReturnType<typeof uiStringsFor>; config: NativeRouteProps["config"] }) {
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  const closing = sections.find((section) => section.id === "closing");
  return (
    <>
      <SiteHeader config={config} />
      <SkipLink />
      <main id="main">
        <section className="hero" aria-labelledby="hero-title" id="card-maker">
          <div className="container">
            <h1 id="hero-title">{content.h1}</h1>
            <p className="lede">{mdInline(content.heroText)}</p>
            <CardMaker s={strings} idPrefix="ec" base={absoluteSiteUrl("/")} />
          </div>
        </section>
        {/* The copy's closing section is the page's one closing block (below the questions). */}
        {sections.filter((section) => section.id !== "closing").map((section) => (
          <div className="container" key={section.id}>
            <section className="section home-section" id={section.id} aria-labelledby={`${section.id}-title`}>
              <div className="home-text">
                <h2 id={`${section.id}-title`}>{section.title}</h2>
                <p className="lede">{mdInline(section.body)}</p>
                {section.steps ? (
                  <ol className="steps">
                    {section.steps.map((step) => (
                      <li key={step.title}>
                        <h3>{step.title}</h3>
                        <p>{mdInline(step.body)}</p>
                      </li>
                    ))}
                  </ol>
                ) : null}
                {section.items ? (
                  <ul className="cards">
                    {section.items.map((item) => (
                      <li key={item.title} className="card">
                        <h3>{item.title}</h3>
                        <p>{mdInline(item.body)}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              {pictures[section.id] ? (
                <figure className="figure home-figure">
                  <img src={pictures[section.id].src} alt={pictures[section.id].alt} loading="lazy" />
                  <figcaption>{pictures[section.id].caption}</figcaption>
                </figure>
              ) : null}
            </section>
          </div>
        ))}
        <div className="container">
          <section className="section" id="faq" aria-labelledby="faq-title">
            <h2 id="faq-title">常见问题</h2>
            <div className="faq">
              {faq.map((entry) => (
                <details key={entry.question}>
                  <summary>{entry.question}</summary>
                  <p>{mdInline(entry.answer)}</p>
                </details>
              ))}
            </div>
          </section>
          {closing ? (
            <section className="section closing" aria-labelledby="closing-title">
              <h2 id="closing-title">{closing.title}</h2>
              <p>{mdInline(closing.body)}</p>
              <a href="#card-maker" className="btn btn-primary">{strings.start}</a>
            </section>
          ) : null}
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
