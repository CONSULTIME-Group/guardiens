/**
 * Lot TDB2 (26/12/2026, maquettes « Tableau de bord, avant et après »
 * https://claude.ai/artifact/NoRKuazWXsYPSPLjywDEBu, « oui » de Jérémie) : nouvel accueil membre.
 * Interrupteur : homeV2Switch.ts.
 */
import { shiftDays as addDays } from "@/lib/dashboardStory";
import { formatDateRangeFr, parseYmd } from "@/lib/formatDateRangeFr";
import { petSpeciesCountLabel } from "@/lib/petLabels";
import type { KeysActionRow } from "@/lib/keysCarnet";
import type { PublishKind } from "@/lib/publishChoices";

export { HOME_V2_KEY, HOME_V2_LIVE, isHomeV2On } from "@/lib/homeV2Switch";

const NUMBERS = ["zéro", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];
/** « trois » jusqu'à dix, le chiffre ensuite. Accord au féminin pour un (« une personne »). */
export const inLetters = (n: number): string => NUMBERS[n] ?? String(n);
export const capFirst = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** « Du 9 au 20 janvier » : l'année se tait quand la garde commence dans les onze mois. */
export function shortRange(start: string | null | undefined, end: string | null | undefined, today: string): string | null {
  const range = formatDateRangeFr(start, end);
  if (!range) return null;
  const e = parseYmd(end ?? start);
  if (!e || String(end ?? start).slice(0, 10) > addDays(today, 330)) return range;
  return range.replace(new RegExp(` ${e.y}$`), "").replace(/ \d{4} au /, " au ");
}

/** Le jour et son mois ne se séparent jamais en fin de ligne. */
export const keepDates = (s: string): string => s.replace(/(\d|1er) (?=[a-zà-ü])(?!au )/g, "$1\u00a0");

/** « 2 chiens, 1 chat », espèces regroupées dans l'ordre de l'annonce. */
export function petsLine(species: readonly string[]): string | null {
  const count = new Map<string, number>();
  for (const s of species) if (s) count.set(s, (count.get(s) ?? 0) + 1);
  const parts = [...count].map(([s, n]) => petSpeciesCountLabel(s, n)).filter(Boolean) as string[];
  return parts.length ? parts.join(", ") : null;
}

export function kmLabel(km: number | null | undefined): string | null {
  return typeof km === "number" && Number.isFinite(km) ? `à ${Math.max(1, Math.round(km)).toLocaleString("fr-FR")} km` : null;
}

/** « Attend depuis hier », « Attend depuis 8 jours ». */
export function waitingSince(createdAt: string | null | undefined, today: string): string | null {
  if (!createdAt) return null;
  const days = Math.round((Date.parse(today) - Date.parse(createdAt.slice(0, 10))) / 86_400_000);
  if (!Number.isFinite(days)) return null;
  if (days <= 0) return "Arrivée aujourd'hui";
  return days === 1 ? "Attend depuis hier" : `Attend depuis ${days} jours`;
}

export interface SitSignals { sit_id: string; views_7d: number; members: number; no_application: boolean; notified: number | null }

/** Une seule information par annonce : la plus utile à un gardien. Sous dix membres, on se tait. */
export function signalLine(s: SitSignals | undefined): string | null {
  if (!s) return null;
  if (s.no_application) return "Personne n'a encore postulé";
  return s.members >= 10 ? `Déjà vue par ${s.members} membres` : null;
}

const POINT_CODE: Record<PublishKind | "balade", string> = {
  garde: "annonce_publiee",
  coup_de_main: "entraide_publiee",
  sortie: "sortie_publiee",
  balade: "balade_publiee",
  chantier: "chantier_publie",
};

/** Points d'une action, lus dans keys_actions. Rien tant que la base ne l'a pas dit. */
export function pointsOf(actions: readonly KeysActionRow[] | null | undefined, code: string): number | null {
  const a = (actions ?? []).find((x) => x.code === code);
  return a && a.active && a.points > 0 ? a.points : null;
}

/** Points d'une publication ; la première annonce rapporte davantage. */
export function publishPoints(actions: readonly KeysActionRow[] | null | undefined, kind: PublishKind | "balade", firstSit: boolean): number | null {
  return pointsOf(actions, kind === "garde" && firstSit ? "premiere_annonce" : POINT_CODE[kind]);
}

/** Message « J'ai besoin de temps », à relire avant envoi. */
export const TIME_CHOICES = [1, 3, 7] as const;
export function timeChoiceLabel(days: number, today: string): string {
  if (days === 1) return "Demain";
  const [y, m, d] = addDays(today, days).split("-").map(Number);
  return capFirst(new Intl.DateTimeFormat("fr-FR", days >= 7 ? { weekday: "long", day: "numeric" } : { weekday: "long" }).format(new Date(y, m - 1, d, 12)));
}
const beforeWhen = (days: number, today: string): string => `avant ${days === 1 ? "demain soir" : timeChoiceLabel(days, today).toLocaleLowerCase("fr-FR")}`;
export function timeMessage(days: number, today: string): string {
  return `Bonjour, merci pour votre candidature. Je prends encore un peu de temps pour choisir et je vous réponds ${beforeWhen(days, today)}. Belle journée à vous.`;
}
/** Message déjà retouché : seule la date change, les mots du membre restent. */
export function moveTimeMessage(text: string, from: number, to: number, today: string): string {
  return text.replace(beforeWhen(from, today), () => beforeWhen(to, today));
}
