/**
 * Lot FIN1 : « Vos prochaines dates », juste après l'avis d'un propriétaire.
 *
 * Deux suites, maquette v11b du canevas (FinMerciTel, FinDatesTel) :
 *  - « D'abord à {prénom} » (seulement quand l'avis recommande le gardien) :
 *    un brouillon reprend la garde avec les nouvelles dates, puis la
 *    proposition privée du lot I2 part au même gardien (5 jours pour répondre) ;
 *  - « Aux gardiens à proximité, tout de suite » : le formulaire de publication
 *    s'ouvre sur l'annonce reprise, dates posées (/sits/create?from&mode=copy).
 * Aucune publication automatique : le brouillon reste au propriétaire.
 */
import { supabase } from "@/integrations/supabase/client";
import { localTodayIso } from "@/lib/localDate";

export type NextDatesChoice = "first" | "nearby";

export type NextDatesError = "start_missing" | "start_past" | "end_missing" | "end_before";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Dates à venir, départ le même jour que l'arrivée ou après. */
export function nextDatesError(start: string, end: string, today = localTodayIso()): NextDatesError | null {
  if (!ISO.test(start)) return "start_missing";
  if (start < today) return "start_past";
  if (!ISO.test(end)) return "end_missing";
  if (end < start) return "end_before";
  return null;
}

export const NEXT_DATES_ERROR_TEXT: Record<NextDatesError, string> = {
  start_missing: "Choisissez le jour d'arrivée.",
  start_past: "Le jour d'arrivée est à venir : aujourd'hui ou plus tard.",
  end_missing: "Choisissez le jour de départ.",
  end_before: "Le départ vient le jour de l'arrivée ou après.",
};

/** « D'abord à … » seulement pour un gardien recommandé dans l'avis. */
export function canProposeFirst(review: { would_recommend?: boolean | null } | null | undefined): boolean {
  return review?.would_recommend === true;
}

const frDay = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

/** Mot prêt pour la proposition privée, modifiable avant l'envoi. */
export function nextDatesMessage(sitterFirstName: string, start: string, end: string): string {
  const who = sitterFirstName ? ` ${sitterFirstName}` : "";
  return `Bonjour${who}, merci encore pour la dernière garde. Je repars du ${frDay(start)} au ${frDay(end)} : la maison et les animaux seraient ravis de vous revoir.`;
}

/** Lien du formulaire de publication, annonce reprise et dates posées. */
export function nextDatesPublishHref(sourceSitId: string, start: string, end: string): string {
  const p = new URLSearchParams({ from: sourceSitId, mode: "copy", debut: start, fin: end });
  return `/sits/create?${p.toString()}`;
}

/** Colonnes reprises d'une garde vers le brouillon des prochaines dates. */
export const NEXT_DATES_COPIED_COLUMNS = [
  "property_id",
  "title",
  "specific_expectations",
  "absence_reason",
  "sitter_expectations",
  "open_to",
  "environments",
  "min_gardien_sits",
  "flexible_dates",
  "max_applications",
  "owner_message",
  "daily_routine",
  "cover_photo_url",
  "city",
  "country",
  "accepts_sitter_pets",
  "accepts_sitter_children",
] as const;

export function nextDatesDraftPayload(
  source: Record<string, unknown>,
  userId: string,
  start: string,
  end: string,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const c of NEXT_DATES_COPIED_COLUMNS) payload[c] = source[c] ?? null;
  return {
    ...payload,
    user_id: userId,
    title: (source.title as string | null) || "",
    open_to: (source.open_to as unknown[] | null) ?? [],
    environments: (source.environments as unknown[] | null) ?? [],
    min_gardien_sits: (source.min_gardien_sits as number | null) ?? 0,
    flexible_dates: false,
    country: (source.country as string | null) || "FR",
    start_date: start,
    end_date: end,
    is_urgent: false,
    status: "draft",
  };
}

/** Brouillon privé qui reprend la garde avec les nouvelles dates. */
export async function createNextDatesDraft(sourceSitId: string, userId: string, start: string, end: string): Promise<string> {
  const { data: source, error: readError } = await supabase
    .from("sits")
    .select(NEXT_DATES_COPIED_COLUMNS.join(", "))
    .eq("id", sourceSitId)
    .eq("user_id", userId)
    .single();
  if (readError || !source) throw readError ?? new Error("source_not_found");
  const { data, error } = await supabase
    .from("sits")
    .insert(nextDatesDraftPayload(source as unknown as Record<string, unknown>, userId, start, end) as never)
    .select("id")
    .single();
  if (error || !data) throw error ?? new Error("draft_not_created");
  return (data as { id: string }).id;
}
