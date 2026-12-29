/** Lot ACC1 : vrai si ce compte suit le nouvel accueil (interrupteur arrival_v3, compte créé après la bascule). */
import { useEffect, useState } from "react";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { fetchMyProfile } from "@/lib/myProfile";
import { isArrivalV2Account } from "@/lib/arrivalFlag";
import { WELCOME_FLAG } from "@/lib/welcomeFlag";

export function useNouvelAccueil(userId: string | null | undefined): { on: boolean; ready: boolean } {
  const flag = useFeatureFlag(WELCOME_FLAG);
  const [createdAt, setCreatedAt] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (!userId || flag.loading || !flag.enabled) return;
    let cancelled = false;
    fetchMyProfile(userId).then(({ data }) => { if (!cancelled) setCreatedAt((data as { created_at?: string } | null)?.created_at ?? null); }).catch(() => { if (!cancelled) setCreatedAt(null); });
    return () => { cancelled = true; };
  }, [userId, flag.loading, flag.enabled]);
  if (flag.loading) return { on: false, ready: false };
  if (!flag.enabled) return { on: false, ready: true };
  return createdAt === undefined ? { on: false, ready: false } : { on: isArrivalV2Account(flag, createdAt), ready: true };
}
