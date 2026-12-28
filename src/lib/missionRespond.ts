/**
 * Réponse « Je peux » à un besoin d'entraide, fonction partagée.
 *
 * Extraite de la page détail (`SmallMissionDetail`) pour que la liste du hub
 * Entraide emprunte exactement le même chemin : même relecture d'état, mêmes
 * contrôles, mêmes erreurs métier. Les toasts, la mesure et l'affichage
 * restent à la charge de chaque surface appelante.
 */
import { saveQuietly } from "@/lib/checkedWrite";
import { supabase } from "@/integrations/supabase/client";

export const MIN_MISSION_MESSAGE_LEN = 10;
export const MAX_MISSION_MESSAGE_LEN = 500;
/** Message posé par le « Je peux » en un clic de l'email (consume_mission_action_token). */
export const QUICK_CAN_HELP_MESSAGE = "Je peux vous aider.";

/**
 * Lot E18 : message d'un « Je peux » envoyé depuis la fenêtre. Le mot tapé
 * par la personne passe tel quel ; sans mot, la réponse dit le geste et le
 * jour choisi, comme le « Je peux » de l'email.
 */
export function canHelpMessage(typed: string | null | undefined, dayLabel?: string | null): string {
  const text = (typed ?? "").trim();
  if (text) return text;
  const day = (dayLabel ?? "").trim().replace(/\.+$/, "").toLowerCase();
  return day ? `${QUICK_CAN_HELP_MESSAGE} Je suis libre le ${day}.` : QUICK_CAN_HELP_MESSAGE;
}

export type MissionRespondOutcome =
  | { kind: "empty" }
  | { kind: "too_short"; min: number }
  | { kind: "missing" }
  | { kind: "closed" }
  | { kind: "own_mission" }
  | { kind: "duplicate" }
  | { kind: "account_not_active" }
  | { kind: "cap_reached" }
  | { kind: "failed"; message: string }
  | { kind: "sent"; inserted: Record<string, unknown> | null };

export const respondToMission = async ({ missionId, userId, message, exchangeDate }: {
  missionId: string;
  userId: string;
  message: string;
  /** Lot E18 : jour proposé (AAAA-MM-JJ), small_mission_responses.exchange_date. */
  exchangeDate?: string | null;
}): Promise<MissionRespondOutcome> => {
  const day = typeof exchangeDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(exchangeDate) ? exchangeDate : null;
  const msg = (message ?? "").trim();
  if (!msg) return { kind: "empty" };
  if (msg.length < MIN_MISSION_MESSAGE_LEN) return { kind: "too_short", min: MIN_MISSION_MESSAGE_LEN };

  try {
    const { data: fresh } = await supabase
      .from("small_missions")
      .select("status, user_id, title")
      .eq("id", missionId)
      .single();
    if (!fresh) return { kind: "missing" };
    if (fresh.status !== "open") return { kind: "closed" };
    if (fresh.user_id === userId) return { kind: "own_mission" };

    const { data: inserted, error } = await supabase
      .from("small_mission_responses")
      .insert({ mission_id: missionId, responder_id: userId, message: msg, ...(day ? { exchange_date: day } : {}) })
      .select("*")
      .single();

    if (error) {
      const hint = (error as { hint?: string }).hint || "";
      const text = String(error.message || "");
      if (error.code === "23505") {
        // Une réponse retirée est réactivée (même ligne, historique conservé).
        const { data: reactivatedId } = await supabase.rpc("reactivate_my_mission_response", { p_mission_id: missionId, p_message: msg });
        if (reactivatedId) {
          if (day) {
            await saveQuietly(supabase.from("small_mission_responses").update({ exchange_date: day }).eq("id", reactivatedId as string), "reponse-date");
          }
          const { data: row } = await supabase.from("small_mission_responses").select("*").eq("id", reactivatedId as string).maybeSingle();
          return { kind: "sent", inserted: (row as Record<string, unknown>) ?? null };
        }
        return { kind: "duplicate" };
      }
      if (hint === "account_not_active" || text.includes("account_not_active")) return { kind: "account_not_active" };
      // Lot X1 : verrou serveur, une réponse ne se crée que sur un besoin ouvert.
      if (hint === "mission_closed" || text.includes("mission_closed")) return { kind: "closed" };
      if (hint === "own_mission" || text.includes("own_mission")) return { kind: "own_mission" };
      if (hint === "mission_missing" || text.includes("mission_missing")) return { kind: "missing" };
      if (hint === "mission_response_cap_reached" || text.includes("mission_response_cap_reached")) return { kind: "cap_reached" };
      return { kind: "failed", message: text || "Impossible d'envoyer votre réponse." };
    }

    return { kind: "sent", inserted: (inserted as Record<string, unknown>) ?? null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Impossible d'envoyer votre réponse.";
    return { kind: "failed", message };
  }
};
