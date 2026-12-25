/** Membres inscrits à moins de 30 km d'un point (recherche de l'accueil, lot HOME1, et Alma, lot ALM12). null : illisible. */
import { supabase } from "@/integrations/supabase/client";

export async function countMembersNearby(origin: { lat: number; lng: number }): Promise<number | null> {
  // Le total des membres vient de home_members_nearby. Tant que cette fonction manque
  // en base, le plus grand des deux anciens compteurs sert de minimum.
  const total = await (supabase.rpc as unknown as (fn: string, args: Record<string, number>) => Promise<{ data: unknown }>)("home_members_nearby", { p_lat: origin.lat, p_lng: origin.lng });
  if (typeof total.data === "number") return total.data;
  const { data } = await supabase.rpc("home_proximity_counts", { p_lat: origin.lat, p_lng: origin.lng });
  const row = Array.isArray(data) ? data[0] : data;
  return row ? Math.max(Number(row.gardiens_count), Number(row.helpers_count)) : null;
}
