import { useQuery } from "@tanstack/react-query";
import { fetchAdminOutingsOverview } from "@/lib/admin/outingsAdmin";
import { reportAdminReadError } from "@/lib/admin/readError";

export const ADMIN_OUTINGS_KEY = ["admin-outings-overview"];

/** Une seule lecture pour le nombre de l'onglet et son contenu. */
export const useAdminOutings = () =>
  useQuery({
    queryKey: ADMIN_OUTINGS_KEY,
    queryFn: async () => {
      try {
        return await fetchAdminOutingsOverview();
      } catch (error) {
        reportAdminReadError("admin_outings_overview", error);
        throw error;
      }
    },
    staleTime: 60_000,
    retry: 1,
  });
