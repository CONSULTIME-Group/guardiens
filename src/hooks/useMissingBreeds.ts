/** Lot OUT4 : races déclarées par les propriétaires, sans fiche. Partagé par « Contenus » et « Fiches de race ». */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CONTENTS_KEY } from "@/hooks/useContents";
import { computeMissingBreeds, type DeclaredPetRow } from "@/lib/adminBreedGeneration";
import { fetchAllRows } from "@/lib/admin/fetchAllRows";
import { reportAdminReadError } from "@/lib/admin/readError";

export function useMissingBreeds() {
  return useQuery({
    queryKey: [...CONTENTS_KEY, "missing-breeds"],
    staleTime: 0,
    queryFn: async () => {
      try {
        const [breeds, pets, sits] = await Promise.all([
          supabase.from("breed_profiles").select("species, breed"),
          fetchAllRows<DeclaredPetRow>((from, to) => supabase.from("pets").select("species, breed, property_id").order("id", { ascending: true }).range(from, to) as any),
          supabase.from("sits").select("property_id").eq("status", "published"),
        ]);
        if (breeds.error || sits.error) throw breeds.error ?? sits.error;
        const fiches = (breeds.data ?? []) as { species: string; breed: string }[];
        const live = new Set((sits.data ?? []).map((s) => s.property_id).filter(Boolean) as string[]);
        return { fiches, missing: computeMissingBreeds(pets.rows, fiches, live) };
      } catch (e) { reportAdminReadError("Fiches de race : races sans fiche", e); throw e; }
    },
  });
}
