import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { reportAdminReadError } from "@/lib/admin/readError";

/** Lot OUT5 : une page, une fonction de lecture en base. L'échec est noté et se dit à l'écran. */
export function useAdminRead<T>(fn: string, label: string, normalize: (raw: unknown) => T, args?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["admin-read", fn, args ?? null],
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc(fn as never, (args ?? undefined) as never);
      if (error) { reportAdminReadError(label, error); throw error; }
      return normalize(data);
    },
  });
}
