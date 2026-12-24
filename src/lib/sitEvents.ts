/**
 * Lot SYS1 (24/12/2026) : un message système est écrit par la base, jamais par
 * le site. Le site demande un événement ; `post_sit_event` vérifie qu'il a eu
 * lieu et rédige le texte. Un échec laisse aboutir le geste du membre.
 */
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";

export type SitEvent =
  | "application_declined"
  | "other_chosen"
  | "sit_confirmed"
  | "application_withdrawn"
  | "sit_cancelled"
  | "review_left";

export async function postSitEvent(conversationId: string, event: SitEvent): Promise<boolean> {
  try {
    const { error } = await supabase.rpc("post_sit_event" as never, {
      p_conversation_id: conversationId,
      p_event: event,
    } as never);
    if (error) throw error;
    return true;
  } catch (e) {
    logger.warn("post_sit_event a échoué", { event, conversationId, err: (e as { message?: string })?.message ?? String(e) });
    return false;
  }
}
