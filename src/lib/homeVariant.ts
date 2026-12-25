/**
 * Lot ALM12 (26/12/2026) : essai du texte du bouton de l'accueil, 15 jours. Un
 * seul bouton, toujours le même quelle que soit la scène, et une seule chose qui
 * change : son texte. « compte » : « Créer mon compte gratuitement » ; « arrive » :
 * « J'arrive ! », la réponse au slogan « il y a toujours quelqu'un », avec
 * « Inscription gratuite » dessous. Les deux mènent à l'inscription, Alma se
 * penche sur les deux.
 * Tiré une fois par appareil, avant le premier affichage (script du <head>) : le
 * bouton ne change jamais sous les yeux. Un robot garde « compte ». `?bouton=arrive`
 * et `?bouton=compte` montrent une version sans toucher au tirage.
 */
export type HomeVariant = "compte" | "arrive";

export const HOME_VARIANT_KEY = "guardiens_home_bouton";
const ATTR = "data-home-variant";
/** Part des visiteurs qui lisent « J'arrive ! », en pour cent. */
export const ARRIVE_SHARE = 50;

export const HOME_VARIANT_SCRIPT = `(function(){var v="compte";try{var q=/[?&]bouton=(arrive|compte)(&|$)/.exec(location.search);if(q){v=q[1]}else if(!/bot|crawl|spider|prerender|headless|lighthouse/i.test(navigator.userAgent)){v=localStorage.getItem("${HOME_VARIANT_KEY}");if(v!=="compte"&&v!=="arrive"){v=Math.random()*100<${ARRIVE_SHARE}?"arrive":"compte"}localStorage.setItem("${HOME_VARIANT_KEY}",v)}}catch(e){v="compte"}document.documentElement.setAttribute("${ATTR}",v)})();`;
export const HOME_VARIANT_STYLE = `[data-hv="arrive"]{display:none}html[${ATTR}="arrive"] [data-hv="compte"]{display:none}html[${ATTR}="arrive"] [data-hv="arrive"]{display:inline}`;

/** Version affichée sur cette page. */
export const shownHomeVariant = (): HomeVariant =>
  typeof document !== "undefined" && document.documentElement.getAttribute(ATTR) === "arrive" ? "arrive" : "compte";

/** Version tirée pour cet appareil, null sans tirage : suivie jusqu'à l'inscription. */
export function storedHomeVariant(): HomeVariant | null {
  try {
    const v = localStorage.getItem(HOME_VARIANT_KEY);
    return v === "compte" || v === "arrive" ? v : null;
  } catch { return null; }
}
