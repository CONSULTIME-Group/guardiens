import {
  UserCircle2,
  Eye,
  Heart,
  KeyRound,
  Star,
  CreditCard,
  Settings,
  LifeBuoy,
  Shield,
  LogOut,
  Home,
  HandHeart,
  type LucideIcon,
} from "lucide-react";

/**
 * Modèle du menu déroulant de l'avatar.
 *
 * Règle de rangement : ce menu, c'est MOI (identité, réglages, argent,
 * aide). Il ne porte jamais de pastille de notification : une pastille dit
 * « quelque chose vous attend », ce qui relève de la navigation principale.
 * Le composant UserMenu est déjà monté sur desktop et sur mobile, le modèle
 * est donc partagé sans duplication.
 */

export interface UserMenuItem {
  key: string;
  label: string;
  icon: LucideIcon;
  to?: string;
  action?: "logout" | "become_sitter";
  danger?: boolean;
}

export type UserMenuEntry = UserMenuItem | "separator";

export const buildUserMenuEntries = (opts: {
  profileTo: string;
  publicTo: string;
  isSitterView: boolean;
  isAdmin: boolean;
  /** Lot CLE4b : « Mes récompenses », drapeau keys_enabled ouvert ou compte admin. */
  keysEnabled?: boolean;
  /** Lot NAV1 : compte à un seul rôle, l'autre espace s'ouvre d'ici. */
  singleRole?: "owner" | "sitter";
}): UserMenuEntry[] => {
  const entries: UserMenuEntry[] = [
    { key: "profile", label: "Modifier mon profil", icon: UserCircle2, to: opts.profileTo },
    { key: "public", label: "Voir ma fiche", icon: Eye, to: opts.publicTo },
    { key: "favorites", label: "Mes favoris", icon: Heart, to: "/favoris" },
    { key: "reviews", label: "Mes avis", icon: Star, to: "/mes-avis" },
  ];
  if (opts.keysEnabled) {
    entries.push({ key: "rewards", label: "Centre de récompenses", icon: KeyRound, to: "/recompenses" });
  }
  if (opts.singleRole === "sitter") {
    entries.push({ key: "faire_garder", label: "Faire garder ma maison", icon: Home, to: "/sits/create" });
  } else if (opts.singleRole === "owner") {
    entries.push({ key: "devenir_gardien", label: "Devenir aussi gardien", icon: HandHeart, action: "become_sitter" });
  }
  entries.push("separator");
  if (opts.isSitterView) {
    entries.push({
      key: "subscription",
      label: "Mon accès",
      icon: CreditCard,
      to: "/mon-abonnement",
    });
  }
  entries.push(
    { key: "settings", label: "Paramètres", icon: Settings, to: "/settings" },
    { key: "help", label: "Aide et contact", icon: LifeBuoy, to: "/contact" },
  );
  if (opts.isAdmin) {
    entries.push({ key: "admin", label: "Espace admin", icon: Shield, to: "/admin" });
  }
  entries.push("separator", {
    key: "logout",
    label: "Se déconnecter",
    icon: LogOut,
    action: "logout",
    danger: true,
  });
  return entries;
};
