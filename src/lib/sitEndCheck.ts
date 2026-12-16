/**
 * Lot FIN4 : « La garde a bien eu lieu ? » (migration 0232, choix de Jérémie
 * du 16/12) : chacun reçoit ses points à sa réponse ou à son avis ; « Annulée »
 * annule la garde (signal à l'équipe si l'autre a déjà confirmé) ; « Reportée »
 * propose des dates que l'autre confirme. Seule écriture : answer_sit_end_check.
 */
import { supabase } from "@/integrations/supabase/client";

export type EndAnswer = "happened" | "postponed" | "cancelled";
export type EndCheckRow = {
  user_id: string;
  answer: EndAnswer;
  new_start_date: string | null;
  new_end_date: string | null;
};
export type EndCheckResult =
  | { state: "happened"; points?: number }
  | { state: "cancelled" }
  | { state: "disputed" }
  | { state: "postponed" }
  | { state: "rescheduled"; start_date: string; end_date: string };

/** Ce que la page d'avis montre avant le formulaire. */
export type EndGate =
  | { kind: "form" }
  | { kind: "ask" }
  | { kind: "confirm_postponed"; start: string; end: string }
  | { kind: "my_postponed"; start: string; end: string }
  | { kind: "disputed" };

export function endGate(rows: EndCheckRow[] | null, me: string): EndGate {
  // Table absente ou illisible : l'avis reste possible comme avant.
  if (!rows) return { kind: "form" };
  const mine = rows.find((r) => r.user_id === me);
  const theirs = rows.find((r) => r.user_id !== me);
  if (mine?.answer === "happened") return { kind: "form" };
  if (mine?.answer === "cancelled") return { kind: "disputed" };
  if (mine?.answer === "postponed" && mine.new_start_date && mine.new_end_date)
    return { kind: "my_postponed", start: mine.new_start_date, end: mine.new_end_date };
  if (theirs?.answer === "postponed" && theirs.new_start_date && theirs.new_end_date)
    return { kind: "confirm_postponed", start: theirs.new_start_date, end: theirs.new_end_date };
  return { kind: "ask" };
}

export async function fetchEndChecks(sitId: string): Promise<EndCheckRow[] | null> {
  const { data, error } = await (supabase as unknown as {
    from: (t: string) => { select: (c: string) => { eq: (k: string, v: string) => Promise<{ data: unknown; error: unknown }> } };
  })
    .from("sit_end_checks")
    .select("user_id, answer, new_start_date, new_end_date")
    .eq("sit_id", sitId);
  if (error) return null;
  return (data as EndCheckRow[]) ?? [];
}

export async function answerEndCheck(
  sitId: string,
  answer: EndAnswer | "postponed_confirm",
  start?: string,
  end?: string,
): Promise<EndCheckResult> {
  const { data, error } = await (supabase as unknown as {
    rpc: (n: string, a: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>;
  }).rpc("answer_sit_end_check", { p_sit: sitId, p_answer: answer, p_start: start ?? null, p_end: end ?? null });
  if (error) throw error;
  return data as EndCheckResult;
}

export function endCheckErrorText(raw: unknown): string {
  const t = String((raw as { message?: string } | null)?.message ?? raw ?? "");
  if (t.includes("bad_dates")) return "Choisissez des dates à venir, le départ le jour de l'arrivée ou après.";
  if (t.includes("already_reviewed")) return "Un avis est déjà déposé sur cette garde : écrivez à l'équipe pour la reporter.";
  if (t.includes("no_pending_postponement")) return "Ce report a changé entre-temps. Rechargez la page.";
  if (t.includes("sit_not_ended")) return "La garde est encore en cours.";
  return "L'envoi a échoué. Réessayez dans un instant.";
}

export const dayLabel = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
