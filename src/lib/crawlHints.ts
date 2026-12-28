/**
 * Lot SEO-NI2 (28/12/2026) : les liens que Google n'a pas besoin de suivre.
 *
 * Ces écrans portent déjà `noindex`. Chaque ville, chaque fiche leur donne une adresse
 * différente (?redirect=, ?ville=) : Google en lisait des centaines par mois pendant que
 * de vraies pages attendaient depuis l'été. `nofollow` ne change rien pour le visiteur.
 * robots.txt reste écarté : il empêcherait Google de lire leur `noindex`.
 */
const NOINDEX_SCREENS = new Set(["/inscription", "/login", "/recherche-gardiens", "/balades/partager"]);

/** Vrai pour un écran `noindex` appelé avec des paramètres. L'adresse nue reste suivie. */
export function isUncrawledTarget(to: string): boolean {
  const [beforeHash = ""] = (to ?? "").split("#");
  const [pathname = "", search = ""] = beforeHash.split("?");
  return search !== "" && NOINDEX_SCREENS.has(pathname.replace(/(.)\/+$/, "$1"));
}

/** Ajoute `nofollow` sans perdre un `rel` déjà posé. */
export function withNofollow(rel?: string): string {
  const tokens = (rel ?? "").split(/\s+/).filter(Boolean);
  return tokens.includes("nofollow") ? tokens.join(" ") : [...tokens, "nofollow"].join(" ");
}
