/** Lot ALM7 : le cercle, pour un gardien retenu dont la maison est libre à ces dates. */
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAlmaQuiet } from "@/hooks/useAlmaQuiet";
import { circleFits, isCircleClosed, type CircleGuard } from "@/lib/almaIdeas";
import { logger } from "@/lib/logger";

const todayParis = () => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());

export function useAlmaCircle(userId: string | undefined, guard: CircleGuard | null | undefined): boolean {
  const { quiet: hidden, loading } = useAlmaQuiet();
  const [free, setFree] = useState(false);
  const key = userId && !loading && !hidden && guard ? `${guard.id}:${guard.start_date}:${guard.end_date}` : null;
  useEffect(() => {
    setFree(false);
    if (!key || !circleFits(guard, todayParis()) || isCircleClosed(userId!, guard.id)) return;
    let cancel = false;
    // Une annonce déjà en cours sur ces dates : la maison a trouvé son projet.
    void supabase.from("sits").select("id").eq("user_id", userId!).in("status", ["draft", "published", "confirmed", "in_progress"])
      .lte("start_date", guard.end_date).gte("end_date", guard.start_date).limit(1)
      .then(({ data, error }) => {
        if (error) { logger.warn("alma circle read failed", { error: error.message }); return; }
        if (!cancel) setFree(!data?.length);
      });
    return () => { cancel = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return free;
}
