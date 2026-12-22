/**
 * Lot ARR1 : comptes de proximité des portes « coup de main » et « sortie »,
 * lus seulement quand la porte s'ouvre.
 */
import { useEffect, useState } from "react";
import { helpersCounter } from "@/lib/arrivalFirstStep";
import { resolveProximity } from "@/lib/arrival";
import type { ArrivalDoor } from "@/lib/arrivalDoors";
import { fetchMyProfile } from "@/lib/myProfile";
import { NEARBY_MEMBERS_RADIUS_KM, fetchNearbyMembersCount } from "@/lib/nearbyMembers";

type Count = { count: number; radius: number } | null;

export function useArrivalNearby(userId: string | undefined, open: ArrivalDoor | null) {
  const [city, setCity] = useState("");
  const [nearby, setNearby] = useState<{ aide?: Count; sortie?: Count }>({});
  useEffect(() => {
    if (!userId || (open !== "aide" && open !== "sortie") || open in nearby) return;
    let cancelled = false;
    const read = async (): Promise<{ city: string; res: Count }> => {
      if (open === "aide") {
        const c = await helpersCounter(userId);
        return { city: c.city, res: await resolveProximity(c.count) };
      }
      const { data } = await fetchMyProfile(userId);
      const p = (data ?? {}) as { city?: string; latitude?: number | null; longitude?: number | null };
      const n = p.latitude != null && p.longitude != null ? await fetchNearbyMembersCount(p.latitude, p.longitude) : null;
      return { city: p.city ?? "", res: n ? { count: n, radius: NEARBY_MEMBERS_RADIUS_KM } : null };
    };
    read().then(({ city: c, res }) => {
      if (cancelled) return;
      if (c) setCity(c);
      setNearby((prev) => ({ ...prev, [open]: res }));
    }, () => {});
    return () => { cancelled = true; };
  }, [userId, open, nearby]);
  return { city, nearby };
}
