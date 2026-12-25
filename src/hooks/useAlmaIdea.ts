/** Lot ALM7 : l'idée du jour d'Alma, ou rien. La météo du jour vient du cache, jamais d'une carte qui change sous les yeux. */
import { useEffect, useMemo, useState } from "react";
import { useAlmaHidden } from "@/hooks/useAlmaHidden";
import { useOutingsEnabled } from "@/hooks/useOutingsEnabled";
import { almaIdeas, isIdeaSnoozed, type AlmaIdea } from "@/lib/almaIdeas";
import { getDailyWeather, readCachedWeather } from "@/lib/alma/weatherCache";

export function useAlmaIdea({ userId, city, allowed }: { userId: string | undefined; city: string | null; allowed: boolean }): AlmaIdea[] | null {
  const { hidden, loading } = useAlmaHidden();
  const { enabled } = useOutingsEnabled();
  const open = allowed && !!userId && enabled && !loading && !hidden;
  const [ideas, setIdeas] = useState<AlmaIdea[] | null>(null);
  useEffect(() => {
    if (!open || ideas || isIdeaSnoozed(userId!)) return;
    const cached = readCachedWeather(userId!);
    setIdeas(almaIdeas({ weather: cached.value, city, now: new Date() }));
    // Prête pour la prochaine visite.
    if (!cached.hit) void getDailyWeather(userId!);
  }, [open, userId, city, ideas]);
  return useMemo(() => (open ? ideas : null), [open, ideas]);
}
