import { supabase } from "@/integrations/supabase/client";

/**
 * Lot REG1 (30/12/2026) : export des données du membre connecté.
 * Chaque lecture en échec arrête l'export : un fichier incomplet ne se
 * présente jamais comme complet. Les règles de la base limitent chaque
 * lecture, le filtre par membre écarte en plus les lignes publiques des autres.
 */
type Row = Record<string, unknown>;
const PAGE = 1000;
const CHUNK = 150;

/** Rubrique du fichier, table, colonne qui porte le membre, colonne de tri stable. */
export const EXPORT_SOURCES: ReadonlyArray<readonly [key: string, table: string, column: string, order: string]> = [
  ["profile", "profiles", "id", "id"],
  ["sitter_profile", "sitter_profiles", "user_id", "user_id"],
  ["owner_profile", "owner_profiles", "user_id", "user_id"],
  ["properties", "properties", "user_id", "id"],
  ["house_guides", "house_guides", "user_id", "id"],
  ["sits", "sits", "user_id", "id"],
  ["applications", "applications", "sitter_id", "id"],
  ["agreements", "garde_accords", "user_id", "id"],
  ["reviews_written", "reviews", "reviewer_id", "id"],
  ["reviews_received", "reviews", "reviewee_id", "id"],
  ["external_experiences", "external_experiences", "user_id", "id"],
  ["emergency_profile", "emergency_sitter_profiles", "user_id", "id"],
  ["sitter_gallery", "sitter_gallery", "user_id", "id"],
  ["owner_gallery", "owner_gallery", "user_id", "id"],
  ["help_requests", "small_missions", "user_id", "id"],
  ["help_answers", "small_mission_responses", "responder_id", "id"],
  ["outings", "outings", "organizer_id", "id"],
  ["outing_registrations", "outing_attendees", "user_id", "outing_id"],
  ["walks", "walks", "author_id", "id"],
  ["questions", "community_questions", "author_id", "id"],
  ["question_answers", "community_answers", "author_id", "id"],
  ["volunteering", "volunteer_availability", "user_id", "user_id"],
  ["favorites", "favorites", "user_id", "id"],
  ["points", "keys_ledger", "user_id", "id"],
  ["alert_zones", "alert_preferences", "user_id", "id"],
  ["outing_alerts", "outing_alert_preferences", "user_id", "user_id"],
  ["email_settings", "email_preferences", "user_id", "user_id"],
  ["notification_settings", "notification_preferences", "user_id", "id"],
  ["rewards_settings", "keys_member_settings", "user_id", "user_id"],
  ["departure_answers", "owner_departure_intents", "user_id", "id"],
  ["survey_answers", "member_survey_answers", "user_id", "question"],
  ["accepted_terms", "legal_acceptances", "user_id", "id"],
  ["notifications", "notifications", "user_id", "id"],
];

type Filter = (query: any) => any;

async function readAll(table: string, order: string, filter: Filter): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await filter((supabase.from(table as any) as any).select("*"))
      .order(order, { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`export ${table} : ${error.message ?? "lecture refusée"}`);
    rows.push(...((data as Row[]) ?? []));
    if ((data?.length ?? 0) < PAGE) return rows;
  }
}

async function readIn(table: string, column: string, ids: string[]): Promise<Row[]> {
  const rows: Row[] = [];
  for (let i = 0; i < ids.length; i += CHUNK) {
    const part = ids.slice(i, i + CHUNK);
    rows.push(...await readAll(table, "id", (q) => q.in(column, part)));
  }
  return rows;
}

export async function buildAccountExport(userId: string): Promise<Row> {
  const lists = await Promise.all(
    EXPORT_SOURCES.map(([, table, column, order]) => readAll(table, order, (q) => q.eq(column, userId))),
  );
  const out: Row = { exported_at: new Date().toISOString() };
  EXPORT_SOURCES.forEach(([key], i) => { out[key] = lists[i]; });
  const ids = (rows: Row[]) => rows.map((r) => String(r.id));
  out.pets = await readIn("pets", "property_id", ids(out.properties as Row[]));
  const conversations = await readAll("conversations", "id", (q) => q.or(`owner_id.eq.${userId},sitter_id.eq.${userId}`));
  out.conversations = conversations;
  out.messages = await readIn("messages", "conversation_id", ids(conversations));
  return out;
}
