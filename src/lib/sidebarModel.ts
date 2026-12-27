import { BookOpen, Calendar, Handshake, Home, KeyRound, MessageCircle, Search, Send, type LucideIcon } from "lucide-react";
import { SITTER_APPLICATIONS_PATH } from "@/lib/sitterApplicationsLink";
import { REWARDS_NAV_LABEL, type NavBadgeKey, type NavRole } from "@/lib/navModel";

/**
 * Lot NAV1 (27/12/2026, audit claude/lots/audit-menu-membre-ordinateur-et-telephone-27-decembre-2026.md,
 * maquette « Menu membre » validée par Jérémie) : le menu de l'ordinateur.
 * Les liens suivent l'usage mesuré, « Découvrir » replie les pages de lecture, le compte vit
 * derrière le prénom. Tout tient dans 600 px de haut.
 */
export interface SidebarEntry {
  key: string;
  to: string;
  icon: LucideIcon;
  label: string;
  badgeKey?: NavBadgeKey;
  /** Autres adresses qui allument ce lien, sous-pages comprises. */
  also?: string[];
  premiumLock?: string;
}

export interface SidebarModel {
  main: SidebarEntry[];
  discover: { key: string; to: string; label: string }[];
}

export const DISCOVER_LABEL = "Découvrir";
export const DISCOVER_ICON = BookOpen;

export function buildSidebar(role: NavRole, opts: { searchLocked?: boolean; outingsOpen?: boolean; rewardsOpen?: boolean } = {}): SidebarModel {
  const own: SidebarEntry[] =
    role === "owner"
      ? [
          { key: "annonces", to: "/sits", icon: Calendar, label: "Mes annonces", badgeKey: "sits" },
          { key: "recherche", to: "/search", icon: Search, label: "Trouver un gardien" },
        ]
      : [
          {
            key: "recherche", to: "/search", icon: Search, label: "Annonces", also: ["/sits"],
            ...(opts.searchLocked ? { premiumLock: "la recherche d'annonces" } : {}),
          },
          { key: "candidatures", to: SITTER_APPLICATIONS_PATH, icon: Send, label: "Mes candidatures", badgeKey: "sits" },
        ];
  return {
    main: [
      { key: "accueil", to: "/dashboard", icon: Home, label: "Accueil" },
      ...own,
      { key: "messages", to: "/messages", icon: MessageCircle, label: "Messages", badgeKey: "messages" },
      {
        key: "entraide", to: "/petites-missions", icon: Handshake,
        label: opts.outingsOpen ? "Entraide et sorties" : "Entraide",
        badgeKey: "entraide", also: ["/sorties", "/questions", "/projets"],
      },
      ...(opts.rewardsOpen ? [{ key: "recompenses", to: "/recompenses", icon: KeyRound, label: REWARDS_NAV_LABEL }] : []),
    ],
    discover: [
      { key: "associations", to: "/associations", label: "Associations" },
      { key: "guides", to: "/guides", label: "Guides locaux" },
      { key: "races", to: "/races", label: "Fiches races" },
      { key: "conseils", to: "/conseils", label: "Conseils d'Alma" },
      { key: "journal", to: "/actualites", label: "Le journal" },
    ],
  };
}

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

export const isEntryActive = (path: string, entry: { to: string; also?: string[] }): boolean =>
  [entry.to, ...(entry.also ?? [])].some((base) => under(path, base));
