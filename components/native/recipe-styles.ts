// The site's look: tokens, the chrome, the card tool and the pages, as one stylesheet string.
export const recipeStyles = `
:root {
  --ground: #eef1f5;
  --surface: #ffffff;
  --surface-alt: #e4e9f0;
  --text: #1f2329;
  --text-muted: #5a6270;
  --line: #c5ccd6;
  --accent: #b81d2a;
  --accent-ink: #ffffff;
  --accent-deep: #8f1420;
  --gold: #a8741a;
  --radius: 14px;
  --radius-control: 8px;
  --font-text: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Source Han Sans SC", system-ui, sans-serif;
  --font-display: "STKaiti", "KaiTi", "Kaiti SC", "Noto Serif SC", "Songti SC", "SimSun", serif;
  color-scheme: light;
}
html { background: var(--ground); color: var(--text); font-family: var(--font-text); }
body { margin: 0; text-wrap: pretty; }
h1, h2, .ss-hero h1 { font-family: var(--font-display); font-weight: 700; letter-spacing: 0.01em; text-wrap: balance; }
a { color: var(--accent); }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }

/* Chrome */
.site-brand { display: inline-flex; align-items: center; gap: 10px; font-family: var(--font-display); font-weight: 700; font-size: 1.25rem; color: var(--text); text-decoration: none; }
.site-brand img { inline-size: 36px; block-size: 36px; }
.ss-header { border-bottom: 3px solid var(--accent); background: var(--surface); }
.ss-header-row { min-block-size: 64px; }
.ss-header-nav > a, .ss-header-drawer a { font-size: 1rem; color: var(--text); text-decoration: none; padding: 10px 12px; border-radius: var(--radius-control); }
.ss-header-nav > a:hover { background: var(--surface-alt); color: var(--accent); }
.ss-header-nav > a[aria-current="page"] { color: var(--accent); font-weight: 600; }
.ss-header summary { cursor: pointer; }
.ss-footer { background: #22262d; color: #e8ebf0; border-top: 0; }
.ss-footer a { color: #e8ebf0; text-decoration: none; }
.ss-footer a:hover { color: #fff; text-decoration: underline; }
.site-footer-title { font-weight: 600; margin: 0 0 8px; color: #fff; }
.ss-footer-small { color: #b8bec8; }

/* Skip link */
.site-skip { position: absolute; inset-inline-start: 12px; top: -60px; z-index: 20; padding: 10px 16px; background: var(--accent); color: #fff; border-radius: var(--radius-control); }
.site-skip:focus { top: 12px; }

/* First screen */
.ss-hero h1 { font-size: clamp(2rem, 4vw, 3.1rem); line-height: 1.15; margin: 0; }
.ss-hero-lead { font-size: 1.1rem; color: var(--text-muted); margin: 12px 0 0; }
.ss-hero { background: var(--surface-alt); border-bottom: 1px solid var(--line); }
.ss-hero-tool { margin-top: var(--space-m); }

/* The card tool */
.ec-tool { container-type: inline-name; }
.ec-tool[data-state="working"] { cursor: progress; }
.ec-inputs { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: var(--space-m); align-items: start; }
.ec-field { display: grid; gap: 8px; }
.ec-field > label, .ec-label { font-weight: 600; }
.ec-label-row { display: flex; justify-content: space-between; align-items: baseline; }
.ec-count { font-size: var(--step--1); color: var(--text-muted); }
.ec-themes { display: flex; flex-wrap: wrap; gap: 8px; }
.ec-theme { display: inline-flex; align-items: center; gap: 8px; min-block-size: 44px; padding: 6px 14px 6px 8px; border: 2px solid var(--line); border-radius: 999px; background: var(--surface); color: var(--text); font: inherit; cursor: pointer; }
.ec-theme:hover { border-color: var(--text); }
.ec-theme:active { background: var(--surface-alt); }
.ec-theme[data-on] { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 8%, var(--surface)); color: var(--accent-deep); font-weight: 600; }
.ec-theme-swatch { inline-size: 28px; block-size: 28px; border-radius: 50%; flex: none; border: 1px solid rgb(0 0 0 / 0.12); }
.ec-theme-swatch[data-theme="spring"] { background: linear-gradient(135deg, #c8102e 50%, #e9b949 50%); }
.ec-theme-swatch[data-theme="midautumn"] { background: linear-gradient(135deg, #1b2a4a 60%, #f1d58a 60%); }
.ec-theme-swatch[data-theme="christmas"] { background: linear-gradient(135deg, #1f5a3a 55%, #c8102e 55%); }
.ec-theme-swatch[data-theme="birthday"] { background: linear-gradient(135deg, #f6c7d6 55%, #f08a3c 55%); }
.ec-theme-swatch[data-theme="newyear"] { background: linear-gradient(135deg, #7a1f2b 55%, #d9a441 55%); }
.ec-select-visually, .ec-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ec-textarea, .ec-select { box-sizing: border-box; inline-size: 100%; font: inherit; color: var(--text); background: var(--surface); border: 2px solid var(--text-muted); border-radius: var(--radius-control); padding: 10px 12px; }
.ec-textarea { min-block-size: 96px; resize: vertical; line-height: 1.6; }
.ec-textarea:hover, .ec-select:hover { border-color: var(--text); }
.ec-textarea:focus-visible, .ec-select:focus-visible { border-color: var(--accent); outline: 3px solid color-mix(in srgb, var(--accent) 30%, transparent); outline-offset: 0; }
.ec-select { appearance: none; padding-inline-end: 36px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%231f2329' stroke-width='2'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; }
.ec-phrase { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
.ec-secondary { min-block-size: 44px; padding: 0 16px; border: 2px solid var(--accent); border-radius: var(--radius-control); background: var(--surface); color: var(--accent-deep); font: inherit; font-weight: 600; cursor: pointer; }
.ec-secondary:hover { background: color-mix(in srgb, var(--accent) 10%, var(--surface)); }
.ec-secondary:active { background: color-mix(in srgb, var(--accent) 18%, var(--surface)); }
.ec-secondary:disabled { border-color: var(--line); color: var(--text-muted); cursor: not-allowed; }
.ec-drop { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; min-block-size: 96px; padding: 16px; border: 2px dashed var(--line); border-radius: var(--radius-control); background: var(--surface); color: var(--text-muted); transition: border-color .15s, background .15s; }
.ec-drop[data-over] { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 6%, var(--surface)); border-style: solid; }
.ec-drop:focus-within { border-color: var(--accent); }
.ec-file { position: absolute; width: 1px; height: 1px; opacity: 0; }
.ec-hint { margin: 0; font-size: var(--step--1); color: var(--text-muted); }
.ec-error { margin: 0; padding: 8px 12px; border-inline-start: 4px solid var(--accent); background: color-mix(in srgb, var(--accent) 8%, var(--surface)); color: var(--accent-deep); border-radius: 4px; }
.ec-photos { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(72px, 1fr)); gap: 8px; }
.ec-photo { position: relative; aspect-ratio: 1; border-radius: var(--radius-control); overflow: hidden; border: 1px solid var(--line); }
.ec-photo img { inline-size: 100%; block-size: 100%; object-fit: cover; display: block; }
.ec-photo-remove { position: absolute; top: 4px; inset-inline-end: 4px; inline-size: 28px; block-size: 28px; border: 0; border-radius: 50%; background: rgb(0 0 0 / 0.6); color: #fff; cursor: pointer; display: grid; place-items: center; }
.ec-photo-remove:hover { background: var(--accent); }
/* The start button is one button: centred and button-sized on wide screens, full row on phones. */
.ec-actions { grid-column: 1 / -1; justify-self: center; min-inline-size: min(280px, 100%); }
.ec-primary { inline-size: 100%; min-block-size: 56px; font-size: 1.15rem; font-weight: 700; background: var(--accent); color: var(--accent-ink); }
.ec-primary:hover { background: var(--accent-deep); }
.ec-primary:active { background: #6f0f18; transform: translateY(1px); }
.ec-primary[aria-disabled="true"]:not([aria-busy]) { background: color-mix(in srgb, var(--accent) 45%, var(--surface)); }
.ec-primary[aria-busy="true"] { cursor: progress; }
.ec-result { margin-top: var(--space-m); }
.ec-working { display: grid; gap: 8px; }
.ec-progress { block-size: 8px; border-radius: 999px; background: var(--surface-alt); overflow: hidden; position: relative; }
.ec-progress::after { content: ""; position: absolute; inset: 0; background: var(--accent); transform-origin: left; animation: ec-fill 1.2s ease-out forwards; }
@keyframes ec-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.ec-card-figure { margin: 0; display: grid; grid-template-columns: minmax(0, 360px) minmax(0, 1fr); gap: var(--space-m); align-items: start; animation: ec-arrive .4s ease-out; }
@keyframes ec-arrive { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.ec-card-frame { border-radius: var(--radius); overflow: hidden; background: var(--surface); }
.ec-card-frame canvas { display: block; inline-size: 100%; block-size: auto; }
.ec-greeting { font-family: var(--font-display); font-size: 1.15rem; line-height: 1.6; white-space: pre-wrap; margin: 8px 0; }
.ec-result-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 12px; }
.ec-result-note { font-size: var(--step--1); color: var(--text-muted); margin: 8px 0 0; }
@media (prefers-reduced-motion: reduce) { .ec-progress::after, .ec-card-figure { animation: none; } }
@media (max-width: 760px) {
  .ec-inputs { grid-template-columns: minmax(0, 1fr); }
  .ec-card-figure { grid-template-columns: minmax(0, 1fr); }
  .ec-actions { justify-self: stretch; min-inline-size: 0; }
}

/* Pages */
.page-intro h1 { font-size: clamp(1.9rem, 3.5vw, 2.8rem); margin: 0; }
.page-intro p { font-size: 1.1rem; color: var(--text-muted); max-inline-size: 60ch; margin: 12px 0 0; }
.page-intro { padding-block: var(--space-l) var(--space-m); }
.page-intro-action { margin-top: var(--space-m); }
.tpl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: var(--space-m); }
.tpl-card { display: grid; gap: 10px; padding: var(--space-m); background: var(--surface); border-radius: var(--radius); }
.tpl-cover { block-size: 150px; border-radius: var(--radius-control); position: relative; overflow: hidden; }
.tpl-cover::after { content: ""; position: absolute; inset: auto 0 0 0; block-size: 38%; background: rgb(255 255 255 / 0.18); clip-path: polygon(0 60%, 12% 30%, 25% 55%, 40% 20%, 55% 60%, 70% 35%, 85% 55%, 100% 25%, 100% 100%, 0 100%); }
/* The cover takes its two tones from the generator's own theme colours (--tpl-top, --tpl-bottom, set per card). */
.tpl-cover { background: linear-gradient(180deg, var(--tpl-top, #c9302f), var(--tpl-bottom, #a61b22)); }
.tpl-card h3 { margin: 0; font-size: 1.15rem; }
.tpl-card p { margin: 0; color: var(--text-muted); }
.tpl-card a { font-weight: 600; text-decoration: none; }
.tpl-card a:hover { text-decoration: underline; }
.ss-steps { counter-reset: step; list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-m); grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.ss-steps > li { counter-increment: step; display: grid; gap: 6px; align-content: start; }
.ss-steps > li::before { content: counter(step); inline-size: 36px; block-size: 36px; border-radius: 50%; background: var(--accent); color: #fff; display: grid; place-items: center; font-weight: 700; }
.ss-steps strong { font-size: 1.1rem; }
.ss-steps p { margin: 0; color: var(--text-muted); }
.ss-table-wrap { overflow-x: auto; }
.ss-table { inline-size: 100%; border-collapse: collapse; font-size: 1rem; }
.ss-table th, .ss-table td { text-align: start; padding: 12px 14px; border-bottom: 1px solid var(--line); vertical-align: top; }
.ss-table th { background: var(--surface-alt); }
.ss-table caption { text-align: start; caption-side: bottom; padding: 10px 0; font-size: var(--step--1); color: var(--text-muted); }
.ss-faq details { padding: 14px 0; border-bottom: 1px solid var(--line); }
.ss-faq summary { cursor: pointer; font-weight: 600; font-size: 1.05rem; min-block-size: 24px; }
.ss-faq p { margin: 8px 0 0; color: var(--text-muted); max-inline-size: 70ch; }
.ss-closing .ss-closing-action a { display: inline-flex; align-items: center; min-block-size: 52px; padding: 0 28px; background: var(--accent); color: #fff; border-radius: var(--radius-control); font-weight: 700; font-size: 1.1rem; text-decoration: none; }
.ss-closing .ss-closing-action a:hover { background: var(--accent-deep); }
.ss-closing { background: var(--surface-alt); }
/* Forms */
.ss-form { display: grid; gap: var(--space-m); max-inline-size: 640px; }
.ss-form label { display: grid; gap: 6px; font-weight: 600; }
.ss-form input, .ss-form textarea { box-sizing: border-box; inline-size: 100%; font: inherit; padding: 10px 12px; border: 2px solid var(--line); border-radius: var(--radius-control); background: var(--surface); color: var(--text); }
.ss-form input:hover, .ss-form textarea:hover { border-color: var(--text-muted); }
.ss-form input:focus-visible, .ss-form textarea:focus-visible { border-color: var(--accent); outline: 3px solid color-mix(in srgb, var(--accent) 30%, transparent); }
.ss-form button[type="submit"] { justify-self: start; min-inline-size: 180px; min-block-size: 52px; border: 0; border-radius: var(--radius-control); background: var(--accent); color: #fff; font: inherit; font-weight: 700; font-size: 1.05rem; cursor: pointer; }
.ss-steps li figure { margin: 0; }
.ss-steps li img { display: block; width: 100%; height: auto; border-radius: var(--radius-control); }
.ss-form button[type="submit"]:hover { background: var(--accent-deep); }

/* Reading: one measure and one line height for prose across the site */
.ss-lead, .ss-hero-lead { line-height: 1.6; max-inline-size: var(--ss-lead, 880px); text-wrap: balance; }
.ss-hero-head > .ss-lead, .ss-hero-head > .ss-hero-lead { max-inline-size: var(--ss-lead, 880px); }
:where(.ss-section, .ss-tool) :where(p, li, dd, figcaption) { line-height: 1.7; }
.ss-points > li { line-height: 1.7; row-gap: 2px; }
.ss-flow > :where(p, ul, ol) { max-inline-size: var(--ss-lead, 880px); }
.page-intro p { max-inline-size: var(--ss-lead, 880px); line-height: 1.6; }
.ss-steps { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
.ss-form button[type="submit"][aria-busy="true"] { background: var(--text-muted); cursor: progress; }
/* Pricing */
.plan-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: var(--space-m); }
.plan { display: grid; gap: 10px; align-content: start; padding: var(--space-m); background: var(--surface); border-radius: var(--radius); border: 1px solid var(--line); }
.plan[data-featured] { border: 3px solid var(--accent); }
/* Wide screens: one plan per row, name and price | what it includes (a readable 45-75 characters) | action. */
@media (min-width: 1024px) {
  .plan-grid { grid-template-columns: minmax(0, 1fr); }
  .plan-head { display: grid; gap: 6px; }
  .plan-grid .plan-price { font-size: 1.5rem; }
  .plan { grid-template-columns: 250px minmax(0, 1fr) 160px; align-items: center; column-gap: var(--space-m); padding-inline: var(--space-m); }
}
.plan h3 { margin: 0; font-size: 1.25rem; }
.plan-price { font-size: 2.2rem; font-weight: 700; font-variant-numeric: tabular-nums; }
.plan-price small { font-size: 1rem; color: var(--text-muted); font-weight: 400; }
.plan p { margin: 0; color: var(--text-muted); }
/* Policy pages: a contents list beside or above the sections. */
.ss-doc { display: grid; gap: var(--space-l); padding-block: 0 var(--space-l); align-items: start; }
.ss-doc-side { grid-template-columns: minmax(0, 220px) minmax(0, 1fr); }
.ss-doc-top { grid-template-columns: minmax(0, 1fr); }
.ss-doc-nav { position: sticky; top: var(--space-m); border-inline-start: 3px solid var(--accent); padding-inline-start: var(--space-m); }
.ss-doc-top .ss-doc-nav { position: static; border-inline-start: 0; border-block-start: 3px solid var(--accent); padding: var(--space-m) 0 0; }
.ss-doc-nav h2 { font-size: 1rem; margin: 0 0 8px; }
.ss-doc-nav ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.ss-doc-top .ss-doc-nav ol { grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); }
.ss-doc-nav a { display: block; padding: 4px 0; }
/* A point with a title and a text: the title takes the whole row, the bullet sits beside the text. */
.ss-points > li > .ss-point-title { grid-column: 2; grid-row: 1; align-self: baseline; }
.ss-points > li > .ss-point-title + span { grid-column: 2; grid-row: 2; }
.ss-points > li:has(> .ss-point-title) > ::before { grid-column: 1; grid-row: 1; align-self: baseline; }
@media (max-width: 760px) { .ss-doc-side { grid-template-columns: minmax(0, 1fr); } .ss-doc-side .ss-doc-nav { position: static; } }
`;
