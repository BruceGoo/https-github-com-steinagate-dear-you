import { staticAssetHref } from "../../lib/static-assets";
import { recipeStyles } from "../native/recipe-styles";

// The site's whole look, as one stylesheet: tokens once, then the chrome, the tool and each page.
// app/frame.css (the layout kit) is read-only; everything below is drawn on its classes.

export function SiteStyles() {
  const href = staticAssetHref(recipeStyles);
  return href ? <link rel="stylesheet" href={href} /> : <style data-shipsite-sheet="site">{recipeStyles}</style>;
}
