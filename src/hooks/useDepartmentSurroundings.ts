import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DepartmentSurroundings {
  /** Gardiens des départements limitrophes, null si la lecture échoue. */
  neighborSitters: number | null;
  /** Personnes qui proposent un coup de main, département et limitrophes. */
  helpers: number | null;
}

/** Lot DEP1 : comptes de la page département, lus dans la vue publique sans ramener de profil. */
export function useDepartmentSurroundings(code: string | null, neighborCodes: string[], enabled: boolean): DepartmentSurroundings {
  const { data } = useQuery({
    queryKey: ["department-surroundings", code],
    enabled: enabled && !!code,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    queryFn: async (): Promise<DepartmentSurroundings> => {
      const head = () => supabase.from("public_profiles").select("id", { count: "exact", head: true });
      const [sitters, helpers] = await Promise.all([
        neighborCodes.length > 0
          ? head().in("role", ["sitter", "both"]).in("departement_code", neighborCodes)
          : Promise.resolve({ count: 0, error: null }),
        head().eq("available_for_help", true).in("departement_code", [code!, ...neighborCodes]),
      ]);
      return {
        neighborSitters: sitters.error ? null : sitters.count ?? null,
        helpers: helpers.error ? null : helpers.count ?? null,
      };
    },
  });
  return data ?? { neighborSitters: null, helpers: null };
}
