/** Lot PIL1 : lecture d'admin_mutual_aid_board. */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { reportAdminReadError } from "@/lib/admin/readError";
import { normalizeMutualAidBoard, type MutualAidPeriod } from "@/lib/admin/mutualAidBoard";

const KEY = ["admin-mutual-aid-board"];

export function useMutualAidBoard(days: MutualAidPeriod) {
  return useQuery({
    queryKey: [...KEY, days ?? "tout"],
    staleTime: 60_000,
    queryFn: async () => {
      try {
        const { data, error } = await (supabase.rpc as any)("admin_mutual_aid_board", { p_days: days });
        if (error) throw error;
        return normalizeMutualAidBoard(data);
      } catch (e) {
        reportAdminReadError("Entraide : chiffres", e);
        throw e;
      }
    },
  });
}

export function useRefreshMutualAidBoard() {
  const qc = useQueryClient();
  return () => void qc.invalidateQueries({ queryKey: KEY });
}
