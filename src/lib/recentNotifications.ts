import { supabase } from "@/integrations/supabase/client";

/** Nombre de notifications chargées par la cloche. */
export const RECENT_NOTIFICATIONS = 20;

/** Lecture de la cloche : toujours fraîche. */
export async function readRecentNotifications(userId: string): Promise<unknown[] | null> {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(RECENT_NOTIFICATIONS);
  return error ? null : (data ?? []);
}
