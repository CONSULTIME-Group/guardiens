/**
 * Lot CLE6 : lectures du coin.
 * - useCoinStats : chiffres publics d'un guide (public_coin_stats). La page
 *   attend cette lecture avant de dire à Prerender qu'elle est prête
 *   (coinPending), pour que le bloc soit dans la copie servie aux robots.
 * - useMyCoin : coin du membre connecté (keys_my_coin), drapeau « Les clés ».
 */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { COIN_COLUMNS, type CoinStats, type MyCoin } from "@/lib/keysCoin";

/* eslint-disable @typescript-eslint/no-explicit-any */
const db = supabase as unknown as {
  from: (t: string) => any;
  rpc: (fn: string, args?: Record<string, unknown>) => any;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function fetchCoinStats(guideSlug: string): Promise<CoinStats | null> {
  const { data, error } = await db.from("public_coin_stats").select(COIN_COLUMNS).eq("guide_slug", guideSlug).maybeSingle();
  if (error || !data) return null;
  return data as CoinStats;
}

export function useCoinStats(guideSlug: string | null | undefined) {
  return useQuery({
    queryKey: ["coin-stats", guideSlug],
    enabled: !!guideSlug,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: () => fetchCoinStats(guideSlug as string),
  });
}

/** Vrai tant que le coin d'un guide connu n'est ni lu ni en échec. */
export function coinPending(guideSlug: string | null | undefined, query: { isPending: boolean }): boolean {
  return !!guideSlug && query.isPending;
}

export function useMyCoin(): MyCoin | null {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  const query = useQuery({
    queryKey: ["keys-my-coin", user?.id],
    enabled: enabled && !!user?.id,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.rpc("keys_my_coin");
      if (error || !data || typeof data !== "object") return null;
      return data as MyCoin;
    },
  });
  return enabled ? query.data ?? null : null;
}

export interface SeasonStamp { season_start: string; city: string; region: string; guide_slug: string }

/** Timbres de saison du membre connecté (keys_member_season_stamps, sa ligne seulement). */
export function useMySeasonStamps(): SeasonStamp[] {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  const query = useQuery({
    queryKey: ["keys-season-stamps", user?.id],
    enabled: enabled && !!user?.id,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db
        .from("keys_member_season_stamps")
        .select("season_start,city,region,guide_slug")
        .eq("user_id", user?.id)
        .order("season_start", { ascending: false });
      if (error || !Array.isArray(data)) return [];
      return data as SeasonStamp[];
    },
  });
  return enabled ? query.data ?? [] : [];
}
