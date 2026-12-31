/**
 * Lot ECH2 : l'annonce ouverte du propriétaire, lue par le gardien à qui il a écrit.
 * Même règle d'ouverture que la recherche. `null` : aucune annonce ouverte.
 */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { applyOpenSitFilter } from "@/lib/sitSearchRules";

export type OpenSitForSitter = {
  id: string;
  slug: string | null;
  title: string | null;
  city: string | null;
  start_date: string | null;
  end_date: string | null;
  /** Une candidature retirée par le gardien peut être refaite : elle ne compte pas. */
  applied: boolean;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function readOpenSitForSitter(ownerId: string, sitterId: string): Promise<OpenSitForSitter | null> {
  const db = supabase as any;
  const { data, error } = await applyOpenSitFilter(
    db.from("sits").select("id, slug, title, city, start_date, end_date").eq("user_id", ownerId),
  ).order("start_date", { ascending: true }).limit(20);
  if (error) throw error;
  const sits = (data ?? []) as Omit<OpenSitForSitter, "applied">[];
  if (sits.length === 0) return null;
  const { data: mine, error: mineError } = await db
    .from("applications").select("sit_id").eq("sitter_id", sitterId).neq("status", "cancelled").in("sit_id", sits.map((s) => s.id));
  if (mineError) throw mineError;
  const applied = new Set(((mine ?? []) as { sit_id: string }[]).map((a) => a.sit_id));
  // La prochaine garde où il reste à postuler, sinon la prochaine tout court.
  const sit = sits.find((s) => !applied.has(s.id)) ?? sits[0];
  return { ...sit, applied: applied.has(sit.id) };
}

export function useOpenSitForSitter(ownerId: string | null, sitterId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ["open-sit-for-sitter", ownerId, sitterId],
    enabled: enabled && !!ownerId && !!sitterId,
    staleTime: 60_000,
    queryFn: () => readOpenSitForSitter(ownerId!, sitterId!),
  });
}
