import { supabase } from "@/integrations/supabase/client";

/** Nombre de notifications chargées par la cloche. */
export const RECENT_NOTIFICATIONS = 20;

type Row = { type?: string | null };
let last: { userId: string; rows: Promise<Row[] | null> } | null = null;

/** Lecture de la cloche : toujours fraîche, et gardée pour qui veut savoir ce qu'elle a trouvé. */
export async function readRecentNotifications(userId: string): Promise<unknown[] | null> {
  const rows = (async () => {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(RECENT_NOTIFICATIONS);
    return error ? null : ((data ?? []) as Row[]);
  })();
  last = { userId, rows: rows.catch(() => null) };
  return rows;
}

/**
 * Le membre a-t-il reçu une notification de ce type ? La lecture de la cloche répond seule quand
 * elle la contient, ou quand elle a tout chargé (moins de 20 lignes). Sinon null : à lire en base.
 */
export async function receivedAccordingToBell(userId: string, type: string): Promise<boolean | null> {
  if (last?.userId !== userId) return null;
  const rows = await last.rows;
  if (!rows) return null;
  if (rows.some((r) => r.type === type)) return true;
  return rows.length < RECENT_NOTIFICATIONS ? false : null;
}
