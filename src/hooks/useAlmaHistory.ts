/** Lot ALM16 : les conversations passées du membre, relues à chaque nouvel échange. */
import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { eraseMyExchanges, groupThreads, readMyExchanges } from "@/lib/alma/history";

export function useAlmaHistory(userId: string | undefined) {
  const client = useQueryClient();
  const key = ["alma-history", userId];
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: key, queryFn: readMyExchanges, enabled: !!userId, staleTime: 60_000 });
  const threads = useMemo(() => groupThreads(data ?? []), [data]);
  const erase = async (ids?: string[]) => {
    await eraseMyExchanges(ids);
    await client.invalidateQueries({ queryKey: key });
  };
  return { threads, isLoading, isError, refetch, erase };
}
