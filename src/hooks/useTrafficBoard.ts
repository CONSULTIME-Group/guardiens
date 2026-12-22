/** Lot TRF-7 : lecture d'admin_traffic_board, une fois par période. */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { reportAdminReadError } from "@/lib/admin/readError";
import { normalizeTrafficBoard } from "@/lib/admin/trafficBoard";
import type { TrafficPeriod } from "@/lib/admin/trafficPeriod";

export const TRAFFIC_BOARD_KEY = ["admin-traffic-board"];

export function useTrafficBoard(period: TrafficPeriod) {
  return useQuery({
    queryKey: [...TRAFFIC_BOARD_KEY, period],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("admin_traffic_board", { p_days: period === "suivi" ? null : period });
      if (error) { reportAdminReadError("Trafic", error); throw error; }
      return normalizeTrafficBoard(data);
    },
  });
}
