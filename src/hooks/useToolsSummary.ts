/** Lot OUT1 : lecture d'admin_tools_summary. Rangée sous le préfixe de la liste de travail : une file traitée la rafraîchit. */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { reportAdminReadError } from "@/lib/admin/readError";
import { normalizeToolsSummary } from "@/lib/admin/toolsCatalog";

export function useToolsSummary() {
  return useQuery({
    queryKey: ["admin_dashboard_snapshot", "tools"],
    // La page relit à chaque ouverture : une file vidée juste avant ne reste pas affichée.
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_tools_summary");
      if (error) {
        reportAdminReadError("Outils : état", error);
        throw error;
      }
      return normalizeToolsSummary(data);
    },
  });
}
