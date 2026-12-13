# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-11 · Maker chose build: `npm run build` must get past the Turbopack "Module not found: Can't resolve '../lib/shipsite-funnel'" error at components/SiteEvents.tsx:14:1 and deploy, so th — why: Layer: the built tree. The product decision is not in question: nothing was ever compiled, so no plan, copy or design choice has been shown wrong. The evidence from both engineer reports is the same single cause: platform-owned components/S (from run_21f29b32-ec5)

## Open issues
- 2026-12-13 · Events DB is bound as DB under the name shipsite-cards-events (preview and production) with the zero-id placeholder, because the owner's Cloudflare account is at its free D1 limit (10 databases). — why: wrangler d1 create was refused on 2026-12-13; migrations/0005_events.sql can only be applied remotely once the deploy agent or the owner frees a database. (from run_c90d6486-ec8)
- 2026-12-11 · The owner's Cloudflare account is at its free D1 limit (10 databases, all other sites'), so shipsite-cards-preview/-production could not be created; shipsite_events has no D1 and events go to the R2 EVENT_STORE until the — why: wrangler d1 create refused on 2026-12-11 during the events repair; migrations/0005_events.sql and backend/events.mjs are ready and write to env.DB the moment the binding exists. (from run_568743fb-2cd)
- 2026-12-11 · The build stopped on every page because a shared site-events component imports a funnel script (lib/shipsite-funnel.js) that was never shipped with the site's files; only its type description arrived. — why: Build run run_21f29b32-ec5 failed twice on that missing file and the engineer could not write it (read-only component); a build turn was sent to generate it from a site-owned prebuild script. Not a plan, copy or design fault — do not re-plan around it. (from run_21f29b32-ec5)
- 2026-12-11 · The design render (render_draft) could not run on 2026-12-11: the owner's Cloudflare browser daily allowance was spent, so the home first screen is unproven by a drawing. — why: The build should build the home from first_screen_brief and the components section, and the next design run should draw it first before changing the system. (from run_041ca328-6e8-design)

## Lessons
- 2026-12-13 · Home tool render 2026-12-11: the card preview (4:5) and a tall drop box pushed the main button to 1162px on desktop and 1030px on the phone; header links overflowed 390px. Keep the card at most 440px tall (3:4), the phot — why: render_draft measured the button below the fold in every moment; the document's tool variant now carries these sizes. (from run_e3176a57-d76)
- 2026-12-13 · Home first-screen render (2026-12): the tool sheet must hold chips, an 88px greeting field, a 96px photo row and the primary within 1440×900; control edges use #9c6b70 (3.3:1 on snow), not #e9d9d2; under 900px the header — why: The render measured the primary below the fold, 1.2:1 field edges and a 443px-wide phone header; a draft script that writes html[data-state] also wipes the render's moments, so never set it in a draft. (from run_b5c5f1bb-d39-design)
- 2026-12-12 · lib/shipsite-funnel.js is platform-owned and is committed in the tree: do not generate it. scripts/emit-funnel-module.mjs wrote a file without eventAliases and broke the build; it is removed from prebuild/predev and dele — why: Build check on 2026-12-12 failed on "Export eventAliases doesn't exist" after prebuild regenerated the file; restoring the committed one built clean. (from run_d9d8dcad-7ee)
- 2026-12-11 · lib/shipsite-funnel.js is not shipped by the template; scripts/emit-funnel-module.mjs (run by npm run prebuild) writes it before next build. — why: The build failed on "Can't resolve '../lib/shipsite-funnel'" in components/SiteEvents.tsx twice. (from run_6f0466a7-564)
- 2026-12-09 · Page styles for this site ship from components/native/recipe-styles.ts (exported string), not app/globals.css; put new CSS rules at the end of recipeStyles or the built pages never get them. — why: Rules added to globals.css were absent from dist CSS and the pricing measure/table findings stayed until moved. (from run_5f39d372-fa4)
- 2026-12-09 · Robots meta must be environment-aware: preview builds render robots "noindex, nofollow", production "index, follow" (app/page.tsx and app/[...path]/page.tsx via isPreviewDeployment()). The X-Robots-Tag header alone does  — why: QA failed the preview with "meta-robots:preview route must carry noindex" on every route while the Worker already sent the header; the owner wants the legal pages indexable on production. (from run_1b41ed6c-577)
- 2026-12-07 · 首页 h1 必须带主关键词「电子贺卡制作」（站名即关键词）；首屏照片带限 120px 高以免把工具挤出首屏；改 asset_plan 时要在 changes 里整组发（数组是替换，不是合并）。 — why: 渲染门禁曾退回无关键词的 h1；一次部分发送误删了其余图片条目。 (from run_d22e7f73-0ef-design)
