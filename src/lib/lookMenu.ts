import { FIND_SIT_LABEL, FIND_SIT_PATH, FIND_SITTER_LABEL, FIND_SITTER_PATH, type NavBadgeKey, type NavBadgeValues } from "@/lib/navModel";

/**
 * Lot LIS3 (13/12/2026, maquettes « v4 · Une carte, une action, et la navigation à deux étages »
 * du canevas https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « ok c mieux je valide go » de Jérémie).
 *
 * Navigation à deux étages, au téléphone, derrière l'allure « pinceau » (isLookOn) :
 * - en haut, le logo et la cloche ;
 * - en bas, Accueil, Gardiens (propriétaire) ou Annonces (gardien), Publier, Messages, Menu ;
 * - le menu porte le seul choix du rôle et 7 entrées au plus (RCH17 ajoute « Trouver un gardien » ou « Trouver une garde »), les autres liens regroupés dessous.
 * Accueil, Messages et la recherche vivent dans la barre du bas, plus jamais dans le menu.
 */

export type LookRole = "owner" | "sitter";

export interface LookMenuLink {
  to?: string;
  label: string;
  beta?: boolean;
  premiumLock?: string;
  action?: "logout";
}

export interface LookMenuEntry {
  key: "annonces" | "gardiens" | "gardes" | "entraide" | "recompenses" | "profil" | "lire" | "assos";
  label: string;
  sub: string;
  to?: string;
  badgeKey?: NavBadgeKey;
  children?: LookMenuLink[];
}

export interface LookMenuOptions {
  role: LookRole;
  userId: string;
  outingsOpen: boolean;
  rewardsOpen: boolean;
  isAdmin: boolean;
}

export const LOOK_MENU_TITLE = "Menu";

export function buildLookMenu({ role, userId, outingsOpen, rewardsOpen, isAdmin }: LookMenuOptions): LookMenuEntry[] {
  const owner = role === "owner";
  const entries: LookMenuEntry[] = [
    owner
      ? { key: "annonces", label: "Mes annonces", sub: "Brouillons, annonces en ligne, gardes passées", to: "/sits", badgeKey: "sits" }
      : { key: "annonces", label: "Mes candidatures", sub: "Candidatures envoyées et gardes à venir", to: "/mes-candidatures", badgeKey: "sits" },
    owner
      ? { key: "gardes", label: FIND_SIT_LABEL, sub: "Les annonces de garde, à proximité ou partout en France", to: FIND_SIT_PATH }
      : { key: "gardiens", label: FIND_SITTER_LABEL, sub: "Les gardiens, à proximité ou partout en France", to: FIND_SITTER_PATH },
    {
      key: "entraide",
      label: outingsOpen ? "Entraide et sorties" : "Entraide",
      sub: outingsOpen ? "Coups de main, sorties, questions du coin" : "Coups de main et questions du coin",
      to: "/petites-missions",
      badgeKey: "entraide",
    },
  ];
  if (rewardsOpen) {
    entries.push({ key: "recompenses", label: "Centre de récompenses", sub: "Vos points, votre grade, votre collection", to: "/recompenses" });
  }
  entries.push(
    {
      key: "profil",
      label: "Mon profil",
      sub: "Profil, animaux, paramètres",
      children: [
        { to: owner ? "/owner-profile" : "/profile", label: "Modifier mon profil" },
        { to: owner ? `/gardiens/${userId}?tab=proprio` : `/gardiens/${userId}`, label: "Mon profil public" },
        { to: "/favoris", label: "Mes favoris" },
        { to: "/mes-avis", label: "Mes avis" },
        ...(owner ? [] : [{ to: "/mon-abonnement", label: "Mon accès" }]),
        { to: "/settings", label: "Paramètres" },
        { to: "/contact", label: "Aide et contact" },
        ...(isAdmin ? [{ to: "/admin", label: "Espace admin" }] : []),
        { label: "Se déconnecter", action: "logout" as const },
      ],
    },
    {
      key: "lire",
      label: "À lire",
      sub: "Guides locaux, fiches races, conseils d'Alma, le journal",
      children: [
        { to: "/guides", label: "Guides locaux" },
        { to: "/races", label: "Fiches races" },
        { to: "/conseils", label: "Conseils d'Alma" },
        { to: "/actualites", label: "Le journal" },
      ],
    },
    {
      key: "assos",
      label: "Associations et projets",
      sub: "Associations du coin et chantiers participatifs",
      children: [
        { to: "/associations", label: "Associations" },
        { to: "/projets", label: "Chantiers", beta: true },
      ],
    },
  );
  return entries;
}

/** Deuxième onglet de la barre du bas selon le rôle. */
export function lookSecondTab(role: LookRole): { to: string; label: string } {
  return role === "owner" ? { to: "/search", label: "Gardiens" } : { to: "/search", label: "Annonces" };
}

/** Pastille du bouton Menu : ce qui attend dans le menu seulement (les messages ont leur onglet). */
export function lookMenuBadge(badges: NavBadgeValues): number {
  return Math.max(0, badges.sits) + Math.max(0, badges.entraide);
}
