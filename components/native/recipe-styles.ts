// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = ":root{--background:#eef0f1;--surface:#ffffff;--surface-alt:#e3e6e8;--text:#2c2d33;--text-quiet:#5b5e68;--accent:#b8292b;--on-accent:#ffffff;--secondary:#8c6b22;--line:#c9cdd2;--radius:10px}html{background:var(--background)}body{color:var(--text);line-height:1.8}h1,h2,h3{text-wrap:balance}p,li{text-wrap:pretty}a{color:var(--accent)}a:focus-visible,button:focus-visible,select:focus-visible,textarea:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}";
