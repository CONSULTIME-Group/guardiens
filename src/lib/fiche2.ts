/**
 * Lot FICHE2 (16/12/2026, maquettes « v9 · Après la candidature » du canevas
 * LGSuGz8vnMmcFQ4nk7guZo, « Oui go » de Jérémie le 16/12 à 0 h 40) : la fiche
 * d'une annonce après la candidature dit en tête où en est le gardien, et la
 * barre du bas porte le geste de cet état.
 *
 * Choix tranchés le 16/12 :
 *  1. Garde confirmée sans guide de la maison : « Demander le guide à {prénom} »
 *     ouvre un message prêt, modifiable, envoyé dans la conversation.
 *  2. Pendant la garde : même fiche, « Garde en cours · jour N sur M », le guide
 *     en premier.
 *  3. Après la garde : la fiche invite à laisser un avis.
 *  4. Non retenu ou annonce close : d'abord les gardes aux mêmes dates dans la
 *     même ville, puis les plus proches (même ville, puis même département).
 */
import { readFiche1Preview, type Fiche1Preview } from "@/lib/fiche1";

/** Interrupteur : à faux, la fiche reprend l'affichage d'avant FICHE2. */
export const FICHE2_LIVE = true;

/** ?fiche=off (aperçu FICHE1) retire aussi FICHE2 pour la session. */
export function fiche2Active(live: boolean = FICHE2_LIVE, preview: Fiche1Preview | undefined = readFiche1Preview()): boolean {
  if (preview === "off") return false;
  return live;
}

export type Fiche2State = "waiting" | "chosen" | "in_progress" | "after" | "closed";

const WAITING = new Set(["pending", "viewed", "discussing"]);
const CLOSED_SIT = new Set(["cancelled", "expired", "archived", "completed", "confirmed", "in_progress", "draft"]);

/**
 * État de la fiche pour un gardien qui a une candidature sur cette annonce.
 * null : pas de candidature, ou une candidature annulée qu'il peut redéposer
 * (la carte de l'ancienne fiche garde le bouton « Candidater de nouveau »).
 */
export function fiche2State(input: {
  sitStatus: string | null | undefined;
  applicationStatus: string | null | undefined;
  hasApplied: boolean;
  canReapply?: boolean;
}): Fiche2State | null {
  const sit = String(input.sitStatus ?? "");
  const app = input.applicationStatus ?? (input.hasApplied ? "pending" : null);
  if (!app) return null;
  if (app === "accepted") {
    if (sit === "confirmed") return "chosen";
    if (sit === "in_progress") return "in_progress";
    if (sit === "completed" || sit === "archived") return "after";
    if (sit === "published") return "waiting";
    return "closed";
  }
  if (input.canReapply) return null;
  if (WAITING.has(app) && sit === "published") return "waiting";
  if (app === "cancelled" || app === "rejected") return "closed";
  if (WAITING.has(app) && CLOSED_SIT.has(sit)) return "closed";
  return null;
}

/** Jour de garde (1 le premier jour) et durée, en jours calendaires. */
export function sitDay(startDate: string | null | undefined, endDate: string | null | undefined, today: Date = new Date()): { day: number; total: number } | null {
  if (!startDate || !endDate) return null;
  const d = (iso: string) => {
    const [y, m, day] = iso.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const total = Math.round((d(endDate) - d(startDate)) / 86400000) + 1;
  const day = Math.round((t - d(startDate)) / 86400000) + 1;
  if (total < 1) return null;
  return { day: Math.min(Math.max(day, 1), total), total };
}

/** Jours avant le début, 0 le jour même, null sans date. */
export function daysUntil(startDate: string | null | undefined, today: Date = new Date()): number | null {
  if (!startDate) return null;
  const [y, m, day] = startDate.slice(0, 10).split("-").map(Number);
  const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((Date.UTC(y, m - 1, day) - t) / 86400000);
}

export function untilLabel(n: number | null): string | null {
  if (n === null) return null;
  if (n <= 0) return "aujourd'hui";
  if (n === 1) return "demain";
  return `dans ${n} jours`;
}

/** « Eristoff et Minoush », « Eristoff, Minoush et Lila ». */
export function petNamesSentence(names: Array<string | null | undefined>): string {
  const clean = names.map((n) => (n ?? "").trim()).filter(Boolean);
  if (clean.length <= 1) return clean[0] ?? "";
  return `${clean.slice(0, -1).join(", ")} et ${clean[clean.length - 1]}`;
}

/** Message prêt pour demander le guide de la maison (choix 1). */
export function guideRequestMessage(ownerFirstName: string | null | undefined, sitterFirstName: string | null | undefined): string {
  const hello = ownerFirstName ? `Bonjour ${ownerFirstName},` : "Bonjour,";
  const sign = sitterFirstName ? `\n\n${sitterFirstName}` : "";
  return `${hello}\n\nPour bien préparer la garde, pourriez-vous remplir le guide de la maison sur Guardiens ? L'adresse exacte, les codes, le wifi, le vétérinaire et les contacts utiles y trouvent leur place, et je pourrai le relire avant d'arriver.\n\nMerci beaucoup !${sign}`;
}

export interface NearbySit {
  id: string;
  slug: string | null;
  title: string | null;
  city: string | null;
  departement_code: string | null;
  start_date: string | null;
  end_date: string | null;
  cover_photo_url?: string | null;
}

const norm = (s: string | null | undefined) =>
  (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

function overlaps(a: { start: string | null; end: string | null }, b: { start: string | null; end: string | null }): boolean {
  if (!a.start || !a.end || !b.start || !b.end) return false;
  return a.start.slice(0, 10) <= b.end.slice(0, 10) && b.start.slice(0, 10) <= a.end.slice(0, 10);
}

/**
 * Choix 4 : mêmes dates dans la même ville, puis même ville, puis mêmes dates
 * dans le même département, puis même département ; à rang égal, la garde qui
 * commence la première. Les autres ne sont pas proposées.
 */
export function rankNearbySits(
  ref: { id: string; city: string | null; departement_code: string | null; start_date: string | null; end_date: string | null },
  sits: NearbySit[],
  limit = 3,
): NearbySit[] {
  const refCity = norm(ref.city);
  const refDep = (ref.departement_code ?? "").trim();
  const refDates = { start: ref.start_date, end: ref.end_date };
  const rank = (s: NearbySit): number | null => {
    const sameCity = !!refCity && norm(s.city) === refCity;
    const sameDep = !!refDep && (s.departement_code ?? "").trim() === refDep;
    const sameDates = overlaps(refDates, { start: s.start_date, end: s.end_date });
    if (sameCity && sameDates) return 0;
    if (sameCity) return 1;
    if (sameDep && sameDates) return 2;
    if (sameDep) return 3;
    return null;
  };
  return sits
    .filter((s) => s.id !== ref.id)
    .map((s) => ({ s, r: rank(s) }))
    .filter((x): x is { s: NearbySit; r: number } => x.r !== null)
    .sort((a, b) => a.r - b.r || String(a.s.start_date ?? "").localeCompare(String(b.s.start_date ?? "")))
    .slice(0, limit)
    .map((x) => x.s);
}

/** Recherche de gardes préremplie (même ville, mêmes dates). */
export function similarSearchHref(city: string | null | undefined, startDate: string | null | undefined, endDate: string | null | undefined): string {
  const params = new URLSearchParams();
  if (city && city.trim()) params.set("ville", city.trim());
  if (startDate) params.set("debut", startDate);
  if (endDate) params.set("fin", endDate);
  const qs = params.toString();
  return qs ? `/search?${qs}` : "/search";
}

/** Titre de la carte « close » selon la raison. */
export function closedTitle(input: {
  applicationStatus: string | null | undefined;
  sitStatus: string | null | undefined;
  ownerFirstName: string | null | undefined;
  unpublishedReason?: string | null;
}): string {
  const who = input.ownerFirstName || "Le propriétaire";
  const sit = String(input.sitStatus ?? "");
  if (input.applicationStatus === "cancelled") return "Vous avez retiré votre candidature";
  if (sit === "cancelled") return `${who} a annulé cette garde`;
  if (sit === "expired") return "Les dates de cette garde sont passées";
  if (sit === "draft") {
    return input.unpublishedReason === "found_offline" || input.unpublishedReason === "found_onplatform"
      ? `${who} a trouvé son gardien`
      : `${who} a retiré son annonce`;
  }
  return `${who} a choisi un autre gardien`;
}
