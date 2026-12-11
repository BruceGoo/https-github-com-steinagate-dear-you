// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>;
// the platform ships no stylesheet of its own, so the site's look is this
// recipe and the styles its engineer writes. Rules that fetch, execute or
// cover the page are not allowed in it.
const base = ":root{--background:#8C1D18;--surface:#6A1410;--surface-2:#5A100D;--text:#FFF4E6;--text-quiet:#F3C9B8;--accent:#F5B841;--on-accent:#2A0A06;--secondary:#2E5D4B;--edge:#F3C9B8;--radius:14px;--radius-sm:8px;--pad:20px;--gap:24px;--section:72px;--measure:36em;--container:1200px;--font-display:'ZCOOL QingKe HuangYou','Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;--font-body:'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;--fs-display:52px;--fs-h2:30px;--fs-h3:20px;--fs-body:17px;--fs-small:14px}";

const chrome = `
html{scroll-behavior:smooth}
.skip-link{position:absolute;left:16px;top:-80px;z-index:50;background:var(--accent);color:var(--on-accent);padding:10px 18px;border-radius:var(--radius-sm);min-height:44px;display:inline-flex;align-items:center;font-weight:700}
.skip-link:focus{top:12px;color:var(--on-accent)}
.site-header{position:sticky;top:0;z-index:30;background:var(--background);box-shadow:0 1px 0 rgba(255,244,230,.14)}
.site-header .bar{display:flex;align-items:center;gap:28px;min-height:64px}
.brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;min-height:44px;font-family:var(--font-display);font-size:22px;color:var(--text)}
.brand img{width:34px;height:34px}
.brand:hover{color:var(--accent)}
.nav{display:flex;flex-direction:row;flex-wrap:nowrap;gap:4px;margin-left:auto}
.nav ul{display:flex;flex-direction:row;gap:4px;margin:0;padding:0;list-style:none}
.phone-nav ul{margin:0;padding:0;list-style:none}
.price{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px}
.price .price-was{font-family:var(--font-text);font-size:18px;color:var(--text-quiet);text-decoration-thickness:2px}
.nav a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;text-decoration:none;color:var(--text);border-radius:var(--radius-sm)}
.nav a:hover{color:var(--accent);background:var(--surface)}
.nav a[aria-current=page]{color:var(--accent);font-weight:700}
.nav .more{position:relative}
.nav .more summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:var(--radius-sm)}
.nav .more summary::-webkit-details-marker{display:none}
.nav .more summary:hover{color:var(--accent);background:var(--surface)}
.nav .more[open] summary{color:var(--accent);background:var(--surface)}
.nav .more .sheet{position:absolute;right:0;top:100%;min-width:180px;background:var(--surface);border-radius:var(--radius-sm);padding:6px;box-shadow:0 12px 32px rgba(0,0,0,.35);display:flex;flex-direction:column}
.nav .more .sheet a{min-height:44px}
.menu-toggle{display:none;margin-left:auto;background:transparent;border:1.5px solid var(--edge);color:var(--text);border-radius:var(--radius-sm);min-height:44px;min-width:44px;padding:0 12px;font:inherit;cursor:pointer}
.menu-toggle:hover{border-color:var(--accent);color:var(--accent)}
.phone-nav{display:none;flex-direction:column;padding:6px 0 14px}
.phone-nav a{display:flex;align-items:center;min-height:48px;padding:0 4px;text-decoration:none;color:var(--text);font-size:18px;border-radius:var(--radius-sm)}
.phone-nav a:hover,.phone-nav a[aria-current=page]{color:var(--accent)}
.site-header[data-menu=open] .phone-nav{display:flex}
@media (max-width:760px){.nav{display:none}.menu-toggle{display:inline-flex;align-items:center;justify-content:center}.site-header .bar{gap:12px;justify-content:space-between}.brand{font-size:20px}}
.site-footer{background:var(--surface-2);margin-top:var(--section);padding:56px 0 28px}
.footer-grid{display:grid;grid-template-columns:minmax(0,1.4fr) repeat(var(--groups,2),minmax(0,1fr));gap:32px}
.footer-grid h2{font-size:var(--fs-h3);margin:0 0 10px}
.footer-grid ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.footer-grid a{display:inline-flex;align-items:center;min-height:44px;text-decoration:none;color:var(--text)}
.footer-grid a:hover{color:var(--accent);text-decoration:underline}
.footer-about p{margin:0 0 10px;max-width:30em;color:var(--text-quiet)}
.footer-small{margin-top:36px;display:flex;flex-wrap:wrap;gap:8px 28px;font-size:var(--fs-small);color:var(--text-quiet)}
.footer-small a{color:var(--text-quiet);display:inline-flex;align-items:center;min-height:44px}
.footer-small a:hover{color:var(--accent)}
@media (max-width:760px){.footer-grid{grid-template-columns:1fr 1fr}.footer-about{grid-column:1/-1}}
`;

const type = `
html{background:var(--background);color-scheme:dark}
body{margin:0;background:var(--background);color:var(--text);font:400 var(--fs-body)/1.8 var(--font-body);-webkit-font-smoothing:antialiased}
h1,h2,h3,.lead{text-wrap:balance;letter-spacing:0}
h1,h2,h3{font-family:var(--font-display);font-weight:500;line-height:1.3;margin:0}
h1{font-size:var(--fs-display);line-height:1.15}
h2{font-size:var(--fs-h2)}
h3{font-size:var(--fs-h3)}
p,li,figcaption{text-wrap:pretty}
p{margin:0}
a{color:var(--text);text-decoration-thickness:1.5px;text-underline-offset:3px}
a:hover{color:var(--accent)}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.container{max-width:var(--container);margin:0 auto;padding:0 var(--gap)}
.prose{max-width:var(--measure)}
.prose p+p{margin-top:.8em}
.prose ul{padding-left:1.2em}
.prose a{text-decoration:underline}
.section{padding-block:var(--section) 0 0}
.section-head{display:grid;gap:12px;margin-bottom:28px}
.section-head h2{font-size:var(--fs-h2)}
.section-head .lede{color:var(--text-quiet);max-width:var(--measure)}
.row{display:grid;gap:32px;align-items:start}
.row.media{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}
.row.media.flip{grid-template-columns:minmax(0,7fr) minmax(0,5fr)}
.row.split{grid-template-columns:repeat(2,minmax(0,1fr))}
@media (max-width:900px){.row.media,.row.media.flip,.row.split{grid-template-columns:1fr}}
.frame{border-radius:var(--radius);overflow:hidden;background:var(--surface-2);position:relative}
.frame img{display:block;width:100%;height:100%;object-fit:cover}
.frame.tall img{aspect-ratio:4/3}
figcaption{font-size:var(--fs-small);color:var(--text-quiet);margin-top:10px}
.band{background:var(--surface-2);border-radius:var(--radius);padding:28px}
.card{background:var(--surface);border-radius:var(--radius);padding:var(--pad)}
.card h3{margin-bottom:8px}
.card p{color:var(--text-quiet)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:var(--gap);margin:0;padding:0;list-style:none}
.band-media{height:120px;overflow:hidden;position:relative}
.band-media img{filter:saturate(.8) brightness(.7)}
table{border-collapse:collapse;width:100%}
th,td{padding:12px 14px;text-align:left;border-bottom:1.5px solid var(--surface-2);vertical-align:top}
th{font-family:var(--font-display);font-weight:500}
.table-wrap{overflow-x:auto}
.price{font-family:var(--font-display);font-variant-numeric:tabular-nums}
`;

const controls = `
.tool-box{background:var(--surface);border-radius:var(--radius);padding:var(--pad)}
.maker{background:var(--surface);border-radius:var(--radius);padding:var(--pad)}
.maker-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:var(--gap)}
.maker-controls{display:grid;gap:12px}
.phrase-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}
.phrase-add{white-space:nowrap}
.maker-controls label,.field-label{display:grid;gap:6px;font-weight:700}
.hint{font-size:var(--fs-small);color:var(--text-quiet)}
.field,.maker-controls input,.maker-controls select,.maker-controls textarea,.contact-form input,.contact-form textarea,.contact-form select{width:100%;min-height:48px;background:var(--surface-2);color:var(--text);border:1.5px solid var(--edge);border-radius:var(--radius-sm);padding:10px 12px;font:inherit}
.maker-controls textarea{min-height:84px;resize:vertical}
.field::placeholder,.maker-controls ::placeholder,.contact-form ::placeholder{color:var(--text-quiet)}
select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--accent) 50%),linear-gradient(135deg,var(--accent) 50%,transparent 50%);background-position:calc(100% - 20px) 55%,calc(100% - 14px) 55%;background-size:6px 6px;background-repeat:no-repeat;padding-right:36px;cursor:pointer}
.field:hover,select:hover,.maker-controls input:hover,.maker-controls textarea:hover,.contact-form :is(input,textarea,select):hover{border-color:var(--accent)}
.field:disabled,.maker-controls :is(input,textarea,select):disabled{opacity:.55;cursor:not-allowed}
.drop{border:2px dashed var(--edge);border-radius:var(--radius-sm);padding:14px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;transition:border-color .15s,background .15s}
.drop.dragover{border-color:var(--accent);background:var(--surface-2)}
.drop.over{border-style:solid;border-color:var(--accent)}
.drop input[type=file]{position:absolute;opacity:0;width:1px;height:1px}
.drop .pick{position:relative;display:inline-flex}
.btn-quiet{display:inline-flex;align-items:center;justify-self:start;min-height:44px;background:none;border:0;padding:0;font:inherit;font-size:var(--fs-small);color:var(--text);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.btn-quiet:hover{color:var(--accent)}
.stage-tree{position:absolute;right:-3%;bottom:-3%;width:22%;max-width:130px;min-width:56px;pointer-events:none;z-index:3}
.maker > section[data-capability="paper-card-maker"]{display:contents}
.drop .pick input{position:static;opacity:1;cursor:pointer;width:auto;height:auto;margin:0;padding:0;font:inherit;font-size:0;color:inherit;background:var(--background);border:1.5px solid var(--edge);border-radius:10px;overflow:hidden}
.drop .pick input::file-selector-button{font-size:15px;line-height:1;height:44px;margin:0;padding:0 16px;border:0;border-right:1.5px solid var(--edge);background:transparent;color:inherit;cursor:pointer}
.thumbs{display:flex;flex-wrap:wrap;gap:8px;width:100%;margin:0;padding:0;list-style:none}
.thumbs button{position:relative;width:64px;height:64px;padding:0;border:2px solid var(--edge);border-radius:var(--radius-sm);overflow:hidden;background:var(--surface-2);cursor:pointer}
.thumbs button:hover{border-color:var(--accent)}
.thumbs img{width:100%;height:100%;object-fit:cover;display:block}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:10px 22px;border-radius:var(--radius-sm);font:inherit;font-weight:700;border:1.5px solid transparent;cursor:pointer;text-decoration:none}
a.btn:hover{text-decoration:none}
.btn-primary{background:var(--accent);color:var(--on-accent)}
.btn-primary:hover{background:#FFCB5C;color:var(--on-accent)}
.btn-primary:active{background:#DDA032}
.btn-primary[aria-disabled=true]{background:var(--accent);color:var(--on-accent);opacity:.5;cursor:not-allowed}
.btn-primary[aria-disabled=true]:hover{background:var(--accent)}
.btn-secondary{background:transparent;color:var(--text);border-color:var(--edge)}
.btn-secondary:hover{background:var(--surface-2);border-color:var(--accent);color:var(--text)}
.btn-secondary:active{background:#4A0C09}
.btn:disabled{opacity:.5;cursor:not-allowed}
.btn.is-playing{background:var(--surface-2);border-color:var(--accent);color:var(--accent)}
.quiet-link{display:inline-flex;align-items:center;min-height:24px;color:var(--text-quiet);text-decoration:underline;cursor:pointer}
.quiet-link:hover{color:var(--accent)}
.maker-primary{width:100%;font-size:18px}
.working{display:grid;gap:8px}
.working progress{width:100%;height:12px;accent-color:var(--accent)}
.working progress::-webkit-progress-bar{background:var(--surface-2);border-radius:6px}
.working progress::-webkit-progress-value{background:var(--accent);border-radius:6px}
.working progress::-moz-progress-bar{background:var(--accent);border-radius:6px}
.maker-answer{display:grid;gap:10px;background:var(--surface-2);border-radius:var(--radius-sm);padding:16px}
.maker-answer[hidden]{display:none}
.answer-greeting{font-family:var(--font-display);font-size:24px;line-height:1.35;overflow-wrap:anywhere}
.share-box{display:grid;gap:12px;margin-top:var(--gap)}
.share-box[hidden]{display:none}
.link-readout{display:grid;gap:8px}
.link-readout textarea{width:100%;min-height:72px;background:var(--background);color:var(--text);border:1.5px solid var(--edge);border-radius:var(--radius-sm);padding:10px 12px;font:inherit;font-size:var(--fs-small);resize:vertical}
.link-readout code{display:block;background:var(--background);border:1.5px solid var(--edge);border-radius:var(--radius-sm);padding:12px 14px;font-size:13px;line-height:1.5;overflow-wrap:anywhere;white-space:pre-wrap;max-height:120px;overflow:auto}
.actions{display:flex;flex-wrap:wrap;gap:12px}
.player{display:grid;gap:14px}
.player .field{min-height:64px}
.link-msg{font-size:var(--fs-small);color:var(--text-quiet)}
.link-msg.error{color:#FFD9C2;font-weight:700}
.player-stage{display:flex;justify-content:center}
`;

const stage = `
.card-stage{position:relative;display:flex;justify-content:center;align-items:flex-start;min-height:200px}
.card-face{position:relative;width:min(100%,360px);aspect-ratio:3/4;border-radius:var(--radius-sm);overflow:hidden;box-shadow:0 18px 44px rgba(0,0,0,.35);animation:card-in .5s cubic-bezier(.2,.7,.2,1) both}
@keyframes card-in{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
.card-canvas{display:block;width:100%;height:100%}
.paper-tree{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.tree-node{transition:opacity .5s ease}
.envelope{position:absolute;inset:0;border-radius:var(--radius-sm);overflow:hidden;display:flex;align-items:center;justify-content:center;transition:transform .9s cubic-bezier(.3,0,.2,1),opacity .9s cubic-bezier(.3,0,.2,1)}
.env-pocket{position:absolute;inset:0;background:#B3302A;border-radius:inherit}
.env-pocket::before{content:"";position:absolute;inset:0;background:#C9413A;clip-path:polygon(0 0,50% 46%,100% 0)}
.env-flap{position:absolute;left:0;right:0;top:0;height:52%;background:#A3261F;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top center;transition:transform .9s cubic-bezier(.3,0,.2,1),z-index 0s .9s;z-index:2}
.env-card{position:absolute;left:6%;right:6%;top:10%;bottom:0;border-radius:var(--radius-sm) var(--radius-sm) 0 0;overflow:hidden;background:#FFF4E6;z-index:1;transition:transform 1.2s cubic-bezier(.2,.7,.2,1) .6s}
.env-card canvas{display:block;width:100%;height:auto}
.envelope[data-state=sealed] .env-card{transform:translateY(22%)}
.envelope[data-state=playing] .env-flap,.envelope[data-state=opened] .env-flap{transform:rotateX(180deg);z-index:0}
.envelope[data-state=playing] .env-card{transform:translateY(-14%)}
.envelope[data-state=opened] .env-card{transform:translateY(-14%)}
.envelope[data-state=opened]{opacity:0;pointer-events:none;transition-delay:.2s}
.envelope[data-state=sealed] .env-card,.envelope[data-state=playing] .env-card{box-shadow:0 10px 30px rgba(0,0,0,.3)}
.seal{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:68px;height:68px;border-radius:50%;border:none;background:#7A1F1A;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;z-index:3;box-shadow:0 4px 0 #4A0C09;transition:transform .15s,box-shadow .15s}
.seal:hover{background:#8E2A24}
.seal:active{transform:translate(-50%,-46%);box-shadow:0 1px 0 #4A0C09}
.seal:disabled{cursor:default}
@media (prefers-reduced-motion:reduce){.envelope,.env-flap,.env-card,.tree-node,.card-face{transition:none;animation:none}.card-face{animation:none}}
`;

const pages = `
.hero{padding:28px 0 0}
.hero .lede{color:var(--text-quiet);max-width:var(--measure);margin-top:10px}
.hero h1{max-width:18em}
.hero-tool{margin-top:24px;display:grid;gap:16px}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:var(--gap);margin:0;padding:0;list-style:none;counter-reset:step}
.steps li{background:var(--surface);border-radius:var(--radius);padding:var(--pad);display:grid;gap:6px;align-content:start}
.steps li::before{counter-increment:step;content:counter(step);width:32px;height:32px;border-radius:50%;background:var(--accent);color:var(--on-accent);display:inline-flex;align-items:center;justify-content:center;font-family:var(--font-display);font-size:18px}
.steps h3{font-size:var(--fs-h3)}
.steps p{color:var(--text-quiet)}
/* /templates/: each cover is a button that opens the editor with it. */
.templates{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.template-pick{justify-self:start}
.template-pick[aria-pressed="true"]{border-color:var(--accent);color:var(--accent)}
.template-pick:focus-visible{outline:2px solid var(--accent,#b8262a);outline-offset:2px}
.template-pick p{margin:0}
.template-swatch{display:block;width:44px;height:30px;border-radius:4px;border:1px solid rgba(0,0,0,.2)}
.two-col{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--gap)}
@media (max-width:900px){.two-col{grid-template-columns:1fr}}
.faq{display:grid;gap:12px;max-width:56em}
.faq details{background:var(--surface);border-radius:var(--radius-sm);padding:0 var(--pad)}
.faq summary{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:56px;cursor:pointer;font-family:var(--font-display);font-size:20px;list-style:none}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";font-family:var(--font-body);font-size:26px;color:var(--accent);line-height:1}
.faq details[open] summary::after{content:"−"}
.faq details p{padding:0 0 16px;color:var(--text-quiet)}
.closing{background:var(--surface-2);border-radius:var(--radius);padding:36px;display:grid;gap:16px;justify-items:start}
.closing h2{font-size:var(--fs-h2)}
.closing p{color:var(--text-quiet);max-width:var(--measure)}
.page-head{padding-block:40px 0;display:grid;gap:12px}
.page-head .lede{color:var(--text-quiet);max-width:var(--measure)}
.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--gap);margin-top:8px}
.plan{background:var(--surface);border-radius:var(--radius);padding:var(--pad);display:grid;gap:12px;align-content:start}
.plan.recommended{background:var(--accent);color:var(--on-accent)}
.plan.recommended p,.plan.recommended li{color:var(--on-accent)}
.plan.recommended .btn{background:var(--background);color:var(--text);border-color:var(--background)}
.plan h3{font-size:22px}
.plan .price{font-size:40px;line-height:1.1}
.plan ul{margin:0;padding-left:1.1em;display:grid;gap:4px}
.plan p,.plan li{color:var(--text-quiet);font-size:15px}
.plan .tag{display:inline-block;background:var(--background);color:var(--accent);padding:2px 10px;border-radius:999px;font-size:13px;font-weight:700}
.contact-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:var(--gap);margin-top:8px}
@media (max-width:900px){.contact-grid{grid-template-columns:1fr}}
.contact-form{display:grid;gap:14px;background:var(--surface);border-radius:var(--radius);padding:var(--pad)}
.contact-form label{display:grid;gap:6px;font-weight:700}
.contact-form textarea{min-height:140px;resize:vertical}
.form-status{min-height:24px;font-size:var(--fs-small);color:var(--text-quiet)}
.form-status.error{color:#FFD9C2}
.legal{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3fr);gap:40px}
.legal nav{position:sticky;top:88px;align-self:start}
.legal nav h2{font-size:var(--fs-h3);margin-bottom:8px}
.legal nav a{display:block;padding:4px 0;text-decoration:none;color:var(--text-quiet);font-size:15px}
.legal nav a:hover{color:var(--accent);text-decoration:underline}
.legal-body section{padding:28px 0 8px;display:grid;gap:12px}
.legal-body section+section{margin-top:8px}
@media (max-width:900px){.legal{grid-template-columns:1fr}.legal nav{position:static}}
@media (max-width:900px){:root{--fs-display:34px;--fs-h2:24px;--section:48px;--container:100%}.container{padding:0 18px}.maker-grid{grid-template-columns:1fr}.footer-grid{grid-template-columns:1fr 1fr}.maker{padding:14px}.maker-controls{gap:8px}.maker-controls textarea{min-height:64px}.hero .lede{margin-top:6px}.hero{padding-top:14px}}

/* Home: each section's text beside its picture (the picture stays in view), its
   steps and cards in two columns, so the page reads in about five screens. */
.home-section{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:var(--gap,24px);align-items:start}
.home-text{min-width:0}
.home-text>.lede{max-width:none}
.home-text .steps,.home-text .cards{max-width:none}
.home-section .steps,.home-section .cards{grid-template-columns:repeat(2,minmax(0,1fr))}
.home-figure{margin:0;position:sticky;top:96px;overflow:hidden;border-radius:var(--radius,12px)}
.home-figure img{display:block;width:100%;height:auto;max-height:78vh;object-fit:cover}
.home-figure figcaption{padding:10px 14px;font-size:var(--fs-small,14px);color:var(--text-muted,#666)}

/* Pricing: reading text 45-75 characters a line; who each plan is for is one
   row per plan (name, then its sentence across the page's width). */
.page .prose p,.page .section-lead{max-width:52em}
main.page{--measure:52em}
.section ul.cards.plan-cards{grid-template-columns:minmax(0,1fr);max-width:none}
.cards.plan-cards .card{display:grid;grid-template-columns:15em minmax(0,1fr);gap:6px var(--gap,24px);align-items:baseline}
.cards.plan-cards .card h3{margin:0}
.cards.plan-cards .card p{margin:0}
@media (max-width:900px){
.cards.plan-cards .card{grid-template-columns:minmax(0,1fr)}
.home-section{grid-template-columns:minmax(0,1fr)}
.home-figure{position:static}
.home-figure img{max-height:42vh}
}

/* /pricing/: one measure for every heading and paragraph; plan cards in a grid */
/* /pricing/ one reading measure (page-order, reading-rhythm): every heading, lead and paragraph on the page shares it; the plan cards get two columns so the "方案" section is scannable. */
main.page .section-head,main.page .section-lead,main.page .prose,main.page .prose p,main.page .faq p,main.page .faq h3{max-width:var(--measure);text-wrap:pretty}
main.page .section-head,main.page h2.section-head{text-wrap:balance}
main.page .prose{width:100%}
main.page .section.two-col{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr)}
main.page .faq{max-width:var(--measure);width:100%}
@media (max-width:900px){main.page .section.two-col{grid-template-columns:1fr}}
`;

export const recipeStyles: string = base + type + chrome + controls + stage + pages;
