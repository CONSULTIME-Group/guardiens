import { supabase } from "@/integrations/supabase/client";
import { saveQuietly } from "@/lib/checkedWrite";

/**
 * Lot NAV1 (27/12/2026) : la pastille « Mes candidatures » du gardien annonce une décision du
 * propriétaire qu'il n'a pas encore lue. Avant, elle comptait ses candidatures sans réponse,
 * annonces retirées comprises : rien à faire, et une pastille qui ne s'éteignait jamais.
 * Un message du propriétaire se compte sur « Messages », jamais ici.
 */
export const APPLICATION_NEWS_TYPES = ["application_accepted", "application_rejected", "application_closed", "application_reopened"];
/** Au-delà, la nouvelle est ancienne : elle reste dans la cloche, la pastille ne s'allume plus. */
export const APPLICATION_NEWS_DAYS = 14;

export async function countApplicationNews(userId: string, now: Date = new Date()): Promise<number> {
  const since = new Date(now.getTime() - APPLICATION_NEWS_DAYS * 86_400_000).toISOString();
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .in("type", APPLICATION_NEWS_TYPES)
    .is("read_at", null)
    .gte("created_at", since);
  if (error) throw error;
  return count ?? 0;
}

/** Ouvrir « Mes candidatures » vaut lecture : la page montre chaque décision. */
export const markApplicationNewsRead = (userId: string): Promise<boolean> =>
  saveQuietly(
    supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .in("type", APPLICATION_NEWS_TYPES)
      .is("read_at", null),
    "nouvelles-candidatures-lues",
  );
