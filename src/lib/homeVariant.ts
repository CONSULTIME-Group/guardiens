/**
 * Lots ALM11 puis ALM12 (25/12/2026) : essai de l'entrée vers Alma, 15 jours.
 *  - « heros » : Alma, peinte à l'aquarelle, se penche sur le bouton de l'accueil
 *    (« J'apporte les cartes ») ;
 *  - « pastille » : l'accueil garde « Créer mon compte gratuitement », une petite
 *    pastille ouvre la même conversation ;
 *  - « aucune » : un robot et le rendu du serveur gardent l'accueil ordinaire.
 * Le texte se tire à part, à pile ou face : « image » (« J'apporte les cartes ») ou
 * « envie » (« J'aimerais jouer aux cartes »). Les deux tirages se croisent, chaque
 * question garde donc la moitié des visiteurs de chaque côté.
 * Tiré une fois par appareil, avant le premier affichage (script du <head>) : le
 * bouton ne change jamais sous les yeux. `?alma=1` montre « heros »,
 * `?alma=pastille` la pastille, `&texte=envie` l'autre texte, sans toucher au tirage.
 */
export type HomeVariant = "aucune" | "pastille" | "heros";
export type HomeWording = "image" | "envie";

export const HOME_VARIANT_KEY = "guardiens_home_entree";
export const HOME_WORDING_KEY = "guardiens_home_texte";
const ATTR = "data-home-variant";
const WORDING_ATTR = "data-home-texte";
/** Part des visiteurs qui voient Alma sur le bouton, en pour cent ; les autres ont la pastille. */
export const ALMA_VISITOR_SHARE = 50;

export const HOME_VARIANT_SCRIPT = `(function(){var v="aucune",w="image";try{var q=/[?&]alma=(1|pastille)(&|$)/.exec(location.search);if(q){v=q[1]==="1"?"heros":"pastille";if(/[?&]texte=envie(&|$)/.test(location.search)){w="envie"}}else if(!/bot|crawl|spider|prerender|headless|lighthouse/i.test(navigator.userAgent)){v=localStorage.getItem("${HOME_VARIANT_KEY}");if(v!=="pastille"&&v!=="heros"){v=Math.random()*100<${ALMA_VISITOR_SHARE}?"heros":"pastille"}localStorage.setItem("${HOME_VARIANT_KEY}",v);w=localStorage.getItem("${HOME_WORDING_KEY}");if(w!=="image"&&w!=="envie"){w=Math.random()<.5?"image":"envie"}localStorage.setItem("${HOME_WORDING_KEY}",w)}}catch(e){v="aucune";w="image"}document.documentElement.setAttribute("${ATTR}",v);document.documentElement.setAttribute("${WORDING_ATTR}",w)})();`;
/** « heros » : bouton sous la phrase, puis le compteur, puis la ville. Un membre garde sa mise en page. */
const H = `html[${ATTR}="heros"]`;
export const HOME_VARIANT_STYLE = `[data-hv="b"]{display:none}${H} [data-hv="a"]{display:none}${H} span[data-hv="b"]{display:inline}html[${WORDING_ATTR}="envie"] [data-ht="image"],html:not([${WORDING_ATTR}="envie"]) [data-ht="envie"]{display:none}${H} img[data-hv="b"]{display:block}${H} [data-hero-copy]{display:flex;flex-direction:column}${H} [data-hero-copy] [data-hero-actions]{order:1;margin-top:0}${H} [data-hero-copy] [data-hero-members]{order:2}${H} [data-hero-copy] [data-hero-cta]{padding-top:58px}@media(max-width:767px){${H} [data-hero-copy] [data-hero-actions]{display:contents}${H} [data-hero-copy] [data-hero-cta]{order:1}${H} [data-hero-copy] [data-hero-members]{margin-top:16px}${H} [data-hero-copy] [data-hero-city]{order:3;margin-top:14px}}@media(min-width:768px){${H} [data-hero-copy] [data-hero-cta]{width:320px}${H} [data-hero-copy] [data-hero-cta]>a{width:100%}}`;

const FORCED = /[?&]alma=(1|pastille)(&|$)/;
/** Version montrée à la demande (?alma=…) : elle passe outre le réglage éteint. */
export const isForcedVariant = (search: string): boolean => FORCED.test(search);

/** Version affichée sur cette page. */
export function shownHomeVariant(): HomeVariant {
  const v = typeof document !== "undefined" ? document.documentElement.getAttribute(ATTR) : null;
  return v === "heros" || v === "pastille" ? v : "aucune";
}

export const shownHomeWording = (): HomeWording =>
  typeof document !== "undefined" && document.documentElement.getAttribute(WORDING_ATTR) === "envie" ? "envie" : "image";

/** Réglage éteint : l'accueil ordinaire pour tous. */
export function dropHomeVariant(): void {
  document.documentElement.setAttribute(ATTR, "aucune");
}

/** Tirage de cet appareil (« heros:image »), null sans tirage : suivi jusqu'à l'inscription. */
export function storedHomeVariant(): string | null {
  try {
    const v = localStorage.getItem(HOME_VARIANT_KEY);
    return v === "pastille" || v === "heros" ? `${v}:${localStorage.getItem(HOME_WORDING_KEY) ?? "image"}` : null;
  } catch { return null; }
}
