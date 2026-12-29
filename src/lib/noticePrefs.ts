/**
 * Une seule lecture de la ligne de préférences pour les cartes d'information de
 * l'accueil membre (visibilité, nouvelles conditions), montées ensemble.
 */
import { supabase } from "@/integrations/supabase/client";

const SHARED_FOR_MS = 5_000;

const read = (userId: string) =>
  supabase
    .from("notification_preferences")
    .select("profile_visibility, profile_visibility_seen_at, legal_notice_seen")
    .eq("user_id", userId)
    .maybeSingle()
    .then((r) => r);

let shared: { userId: string; at: number; result: ReturnType<typeof read> } | null = null;

export function fetchNoticePrefs(userId: string) {
  if (!shared || shared.userId !== userId || Date.now() - shared.at > SHARED_FOR_MS) {
    shared = { userId, at: Date.now(), result: read(userId) };
  }
  return shared.result;
}

/** À appeler après une écriture : la prochaine carte relit la base. */
export function forgetNoticePrefs(): void {
  shared = null;
}
