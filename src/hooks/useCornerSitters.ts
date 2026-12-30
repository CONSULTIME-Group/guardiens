import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Corner } from "@/data/departmentCorners";

/** En dessous, un cercle de 30 km ne renseigne pas : on élargit à 60 km. */
export const MIN_SHOWN = 10;

export async function countAround(near: Corner["near"]): Promise<string | null> {
  for (const km of [30, 60]) {
    const { data, error } = await supabase.rpc("count_eligible_sitters", { p_lat: near.lat, p_lng: near.lng, p_radius_km: km });
    if (error) throw error;
    if ((data ?? 0) >= MIN_SHOWN) return `${data} gardiens inscrits à moins de ${km} km ${near.of}`;
  }
  return null;
}

/** Lot DEP10 : une phrase par coin, ou rien si la lecture échoue ou si l'effectif reste faible. */
export function useCornerSitters(slug: string, corners: Corner[]) {
  return useQuery({
    queryKey: ["corner-sitters", slug],
    queryFn: () => Promise.all(corners.map((c) => countAround(c.near))),
    enabled: corners.length > 0,
    staleTime: 60 * 60 * 1000,
  }).data;
}
