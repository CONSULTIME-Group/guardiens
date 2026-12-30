/** Lot ALM7 : l'idée du jour d'Alma, ou rien. La météo du jour vient du cache, jamais d'une carte qui change sous les yeux. */
import { useEffect, useMemo, useState } from "react";
import { useAlmaQuiet } from "@/hooks/useAlmaQuiet";
import { useOutingsEnabled } from "@/hooks/useOutingsEnabled";
import { almaIdeas, isIdeaSnoozed, type AlmaIdea } from "@/lib/almaIdeas";
import { useAlmaPublishOn } from "@/hooks/useAlmaPublishOn";
import { supabase } from "@/integrations/supabase/client";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { WELCOME_FLAG } from "@/lib/welcomeFlag";
import { loadTasteIdea } from "@/lib/welcomeData";
import { getDailyWeather, readCachedWeather } from "@/lib/alma/weatherCache";

export function useAlmaIdea({ userId, city, allowed, home = false }: { userId: string | undefined; city: string | null; allowed: boolean; /** Lot ALP1 : proposer aussi de confier sa propre maison. */ home?: boolean }): AlmaIdea[] | null {
  const { quiet: hidden, loading } = useAlmaQuiet();
  const { enabled } = useOutingsEnabled();
  const open = allowed && !!userId && enabled && !loading && !hidden;
  const [ideas, setIdeas] = useState<AlmaIdea[] | null>(null);
  const publish = useAlmaPublishOn();
  const wantsHome = home && publish.on;
  // null : pas encore lu. Une annonce, même en brouillon, et l'idée de la maison se tait.
  const [homeFree, setHomeFree] = useState<boolean | null>(null);
  useEffect(() => {
    if (!open || !wantsHome) return;
    let cancel = false;
    void supabase.from("sits").select("id").eq("user_id", userId!).limit(1).then(({ data, error }) => { if (!cancel) setHomeFree(!error && !data?.length); });
    return () => { cancel = true; };
  }, [open, wantsHome, userId]);
  // Lot ACC1 : un goût coché passe devant, avec le nombre de membres qui le partagent (à partir de dix).
  const welcome = useFeatureFlag(WELCOME_FLAG);
  const [taste, setTaste] = useState<{ name: string; count: number | null } | null | undefined>(undefined);
  useEffect(() => {
    if (!open || welcome.loading || !welcome.enabled) return;
    let cancel = false;
    void loadTasteIdea(userId!).catch(() => null).then((t) => { if (!cancel) setTaste(t); });
    return () => { cancel = true; };
  }, [open, welcome.loading, welcome.enabled, userId]);
  const waiting = (home && (publish.loading || (publish.on && homeFree === null))) || welcome.loading || (welcome.enabled && taste === undefined);
  useEffect(() => {
    if (!open || waiting || ideas || isIdeaSnoozed(userId!)) return;
    const cached = readCachedWeather(userId!);
    setIdeas(almaIdeas({ weather: cached.value, city, now: new Date(), home: wantsHome && homeFree === true, taste: taste ?? null }));
    // Prête pour la prochaine visite.
    if (!cached.hit) void getDailyWeather(userId!);
  }, [open, waiting, userId, city, ideas, wantsHome, homeFree, taste]);
  return useMemo(() => (open ? ideas : null), [open, ideas]);
}
