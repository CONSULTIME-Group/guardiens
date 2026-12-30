import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface PastSit {
  id: string;
  city: string | null;
  country: string | null;
  departement_code: string | null;
  cover_photo_url: string | null;
  /** « 2026-08 » : le mois du début, jamais une date. */
  month: string;
}

/** Lot DEP7 : gardes qui ont eu lieu (vue public_past_sits). Lecture en panne : liste vide. */
export function usePastSits() {
  return useQuery({
    queryKey: ["public-past-sits"],
    staleTime: 30 * 60 * 1000,
    retry: 1,
    queryFn: async (): Promise<PastSit[]> => {
      const { data, error } = await supabase
        .from("public_past_sits" as any)
        .select("id, city, country, departement_code, cover_photo_url, month")
        .order("month", { ascending: false })
        .limit(150);
      return error ? [] : ((data ?? []) as unknown as PastSit[]);
    },
  });
}
