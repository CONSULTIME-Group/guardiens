import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { useAdmin } from "@/hooks/useAdmin";
import { PERRONS_FLAG } from "@/lib/perrons";

/** Lot PER2 : la rubrique des perrons, ouverte à tous par le drapeau, à l'équipe seule tant qu'il est éteint. */
export function usePerronsEnabled(): { enabled: boolean; loading: boolean; preview: boolean } {
  const flag = useFeatureFlag(PERRONS_FLAG);
  const admin = useAdmin();
  const on = flag.enabled === true;
  const isAdmin = admin.isAdmin === true;
  return { enabled: on || isAdmin, loading: flag.loading === true || admin.loading === true, preview: !on && isAdmin };
}
