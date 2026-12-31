/** Lot TDB3 : les membres à 30 km, leurs goûts et quelques visages. Null tant que la base ne répond pas : l'écran s'en passe. */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { MembersAround } from "@/lib/homeAround";

export const membersAroundKey = (userId: string | null | undefined, sitters: boolean) => ["home-members-around", userId ?? null, sitters];

export function useMembersAround(sitters: boolean): MembersAround | null {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: membersAroundKey(user?.id, sitters),
    enabled: !!user?.id,
    staleTime: 10 * 60_000,
    refetchOnWindowFocus: false,
    queryFn: async (): Promise<MembersAround | null> => {
      // Client non typé : la fonction (0308) arrive après les types générés.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any).rpc("home_members_around", { p_sitters: sitters });
      return error || !data || typeof data.members !== "number" ? null : (data as MembersAround);
    },
  });
  return data ?? null;
}
