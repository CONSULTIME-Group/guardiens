/**
 * Lot ALM11 (25/12/2026) : essai du bouton de l'accueil. « a » : créer mon
 * compte ; « b » : Alma prépare d'abord. Tiré une fois par appareil, avant le
 * premier affichage (script du <head>) : le bouton ne change jamais sous les
 * yeux. Un robot garde « a ». `?alma=1` montre « b ».
 */
export type HomeVariant = "a" | "b";

export const HOME_VARIANT_KEY = "guardiens_home_variant";
const ATTR = "data-home-variant";
/** Part des visiteurs qui voient Alma, en pour cent. */
export const ALMA_VISITOR_SHARE = 50;

export const HOME_VARIANT_SCRIPT = `(function(){var v="a";try{if(/[?&]alma=1(&|$)/.test(location.search)){v="b"}else if(!/bot|crawl|spider|prerender|headless|lighthouse/i.test(navigator.userAgent)){v=localStorage.getItem("${HOME_VARIANT_KEY}");if(v!=="a"&&v!=="b"){v=Math.random()*100<${ALMA_VISITOR_SHARE}?"b":"a"}localStorage.setItem("${HOME_VARIANT_KEY}",v)}}catch(e){v="a"}document.documentElement.setAttribute("${ATTR}",v)})();`;
export const HOME_VARIANT_STYLE = `[data-hv="b"]{display:none}html[${ATTR}="b"] [data-hv="a"]{display:none}html[${ATTR}="b"] [data-hv="b"]{display:inline}`;

/** Version affichée sur cette page. */
export const shownHomeVariant = (): HomeVariant =>
  typeof document !== "undefined" && document.documentElement.getAttribute(ATTR) === "b" ? "b" : "a";

/** Version tirée pour cet appareil, null si la personne n'est jamais passée par le site avec un tirage. */
export function storedHomeVariant(): HomeVariant | null {
  try {
    const v = localStorage.getItem(HOME_VARIANT_KEY);
    return v === "a" || v === "b" ? v : null;
  } catch { return null; }
}
