/**
 * Lot CLE7 (10/12/2026, maquette « Lancement des clés » validée par
 * Jérémie, « ok go ») : écrans d'accueil et grade de départ.
 * Textes repris du document claude/jardin/textes-les-cles-08-decembre-2026.md
 * (section 6), resserrés après le retour « trop de texte » du 09/12.
 */
import { gradeDef } from "@/lib/keysGrades";

export interface KeysWelcomeData {
  seen_at: string | null;
  level: number;
  gardes: number;
  annonces: number;
  coups_de_main: number;
  sorties: number;
  profil: boolean;
  identite: boolean;
}

export const WELCOME_STEPS = [
  {
    title: "Chaque geste compte",
    text: "Une garde, un coup de main, une sortie, une balade partagée : chacun vous rapporte des points.",
    whisper: "Vos points restent visibles de vous seul.",
  },
  {
    title: "Votre grade monte avec vous",
    text: "De Nouvelle tête à Maire de cœur. Il s'affiche sur votre profil, avec sa clé.",
    whisper: null,
  },
  {
    title: "Des cartes et des timbres",
    text: "Une carte pour chaque première fois, un timbre pour chaque commune. Tout vous attend dans Récompenses.",
    whisper: null,
  },
] as const;

const n = (count: number, one: string, many: string) => (count > 1 ? `vos ${count} ${many}` : `votre ${one}`);

/** Ce qui a compté, dans l'ordre : gardes, coups de main, sorties, annonces, profil, identité. Deux au plus. */
export function startReasons(d: KeysWelcomeData): string[] {
  const parts: string[] = [];
  if (d.gardes > 0) parts.push(n(d.gardes, "garde", "gardes"));
  if (d.coups_de_main > 0) parts.push(n(d.coups_de_main, "coup de main", "coups de main"));
  if (d.sorties > 0) parts.push(n(d.sorties, "sortie", "sorties"));
  if (d.annonces > 0) parts.push(n(d.annonces, "annonce", "annonces"));
  if (d.profil) parts.push("votre profil complet");
  if (d.identite) parts.push("votre identité vérifiée");
  return parts.slice(0, 2);
}

/** « Grâce à vos 2 gardes et votre profil complet. », ou null sans historique. */
export function startBecause(d: KeysWelcomeData): string | null {
  const parts = startReasons(d);
  if (parts.length === 0) return null;
  return `Grâce à ${parts.join(" et ")}.`;
}

export function startGradeName(d: Pick<KeysWelcomeData, "level">): string {
  return gradeDef(Math.max(1, Math.min(6, d.level || 1))).name;
}

/** La carte du grade de départ reste sur Récompenses 7 jours après l'accueil. */
export const START_CARD_DAYS = 7;

export function startCardVisible(d: KeysWelcomeData | null | undefined, now: Date = new Date()): boolean {
  if (!d?.seen_at) return false;
  const seen = new Date(d.seen_at).getTime();
  return Number.isFinite(seen) && now.getTime() - seen < START_CARD_DAYS * 24 * 3600 * 1000;
}
