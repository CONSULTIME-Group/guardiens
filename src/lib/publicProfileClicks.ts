/**
 * Lot FP1 (29/12/2026) : ce qui sert sur la fiche publique d'un membre.
 *
 * Un seul écouteur sur la page, qui range chaque clic dans une famille. Rien
 * n'est posé sur les composants : un bloc ajouté plus tard se mesure seul.
 * Aucun texte lu ni contenu saisi n'est envoyé, seulement la famille du geste.
 */
export type ProfileClickTarget =
  | "contacter"
  | "favori"
  | "annonce"
  | "autre_fiche"
  | "connexion"
  | "inscription"
  | "lien"
  | "bouton";

const pathOf = (href: string): string => {
  try {
    return new URL(href, "https://guardiens.fr").pathname;
  } catch {
    return "";
  }
};

export function profileClickTarget(node: Element | null): ProfileClickTarget | null {
  const el = node?.closest("a, button") ?? null;
  // Onglets : mesurés à part, avec leur nom.
  if (!el || el.hasAttribute("data-profile-tab")) return null;
  if (el.closest("[data-profile-contact], [data-sitter-sticky-bar]") || (el.closest("[data-hero-cta]") && el.hasAttribute("data-look-btn"))) return "contacter";
  if (el.closest("[data-hero-cta]")) return "favori";
  const href = el.getAttribute("href");
  if (!href) return "bouton";
  const path = pathOf(href);
  if (path.startsWith("/annonces/")) return "annonce";
  if (path.startsWith("/gardiens/")) return "autre_fiche";
  if (path === "/login" || path === "/connexion") return "connexion";
  if (path.startsWith("/inscription")) return "inscription";
  return "lien";
}

/**
 * Page du site d'où vient le lecteur, réduite à sa première rubrique
 * (« /annonces/ma-maison » → « annonces »). Aucun identifiant n'est gardé.
 */
export function profileCameFrom(previous: string | null | undefined): string | null {
  if (!previous) return null;
  const first = pathOf(previous).split("/").filter(Boolean)[0];
  return first ?? "accueil";
}
