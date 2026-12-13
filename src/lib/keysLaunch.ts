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

/** Lot CLE10 : une seule feuille, personnelle. */
export const WELCOME_EYEBROW = "Nouveau : le centre de récompenses";
export const WELCOME_CTA = "Voir mon centre de récompenses";

/** Lot CLE12 : au grade 1, le bouton mène au premier geste confirmé. */
export const WELCOME_CTA_FIRST = "Choisir mon premier geste";

/**
 * « Camille, vous démarrez Visage connu » ; sans prénom, « Vous démarrez Visage connu ».
 * Lot CLE12 : au grade 1, le titre regarde la première clé à gagner.
 */
export function welcomeTitle(firstName: string | null | undefined, level: number): string {
  if ((level || 1) <= 1) return firstName ? `${firstName}, votre première clé vous attend` : "Votre première clé vous attend";
  const name = gradeDef(Math.max(1, Math.min(6, level || 1))).name;
  return firstName ? `${firstName}, vous démarrez ${name}` : `Vous démarrez ${name}`;
}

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

/**
 * Lot CLE12, grade 1 : « Votre annonce et votre profil complet vous donnent
 * déjà 60 points. Un geste confirmé, et vous devenez Visage connu. »
 */
export function firstKeyLine(d: KeysWelcomeData, points: number): string {
  const parts = startReasons(d);
  const end = "Un geste confirmé, et vous devenez Visage connu.";
  if (parts.length === 0 || points <= 0) return `Chaque garde, coup de main ou avis vous rapporte des points. ${end}`;
  const subject = parts.join(" et ");
  const head = subject.charAt(0).toUpperCase() + subject.slice(1);
  const verb = parts.length > 1 || /^vos /.test(parts[0]) ? "vous donnent" : "vous donne";
  return `${head} ${verb} déjà ${points.toLocaleString("fr-FR")} point${points > 1 ? "s" : ""}. ${end}`;
}
