/** Lot TDB2 : les deux lectures propres au nouvel accueil (signaux d'annonces, sorties proches). */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useMyProfile } from "@/lib/myProfile";
import { useOutingsEnabled } from "@/hooks/useOutingsEnabled";
import { fetchUpcomingOutings } from "@/lib/outingsData";
import { haversineDistance } from "@/utils/geo";
import type { PublicOuting } from "@/lib/outings";
import type { SitSignals } from "@/lib/homeV2";

/** Vues et candidatures par annonce. En cas d'échec, la ligne ne s'affiche pas. */
export function useSitSignals(ids: string[]): Record<string, SitSignals> {
  const key = [...new Set(ids)].sort();
  const { data } = useQuery({
    queryKey: ["home-sit-signals", key.join(",")],
    enabled: key.length > 0,
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("home_sit_signals", { p_sit_ids: key });
      if (error || !Array.isArray(data)) return {};
      return Object.fromEntries((data as SitSignals[]).map((r) => [r.sit_id, r]));
    },
  });
  return data ?? {};
}

export const NEAR_OUTING_KM = 30;

/** La sortie ouverte la plus proche dans le temps, à 30 km au plus, organisée par quelqu'un d'autre. */
export function pickNearOuting(rows: PublicOuting[], userId: string, me: { lat: number; lng: number } | null): { outing: PublicOuting; km: number } | null {
  if (!me) return null;
  for (const o of rows) {
    if (o.organizer_id === userId || o.taken >= o.capacity || o.place_lat == null || o.place_lng == null) continue;
    const km = haversineDistance(me, { lat: o.place_lat, lng: o.place_lng });
    if (km <= NEAR_OUTING_KM) return { outing: o, km };
  }
  return null;
}

export function useNearOuting(): { near: { outing: PublicOuting; km: number } | null; open: boolean } {
  const { user } = useAuth();
  const { enabled } = useOutingsEnabled();
  const { data: profile } = useMyProfile(user?.id);
  const { data } = useQuery({
    queryKey: ["home-upcoming-outings"],
    enabled: enabled && !!user?.id,
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    queryFn: async () => (await fetchUpcomingOutings()).data,
  });
  const me = typeof profile?.latitude === "number" && typeof profile?.longitude === "number" ? { lat: profile.latitude, lng: profile.longitude } : null;
  return { near: user?.id && data ? pickNearOuting(data, user.id, me) : null, open: enabled };
}
