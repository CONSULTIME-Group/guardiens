/** Lot PUBL4 : les nouveaux écrans de la garde. Éteint, l'équipe les voit avec ?garde=1. */
import { useSearchParams } from "@/lib/router-compat";
import { useAdmin } from "@/hooks/useAdmin";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { GARDE_FLAG } from "@/lib/gardeStory";

export function useGardeMotOn(): { on: boolean; loading: boolean } {
  const [params] = useSearchParams();
  const flag = useFeatureFlag(GARDE_FLAG);
  const admin = useAdmin();
  if (flag.enabled) return { on: true, loading: false };
  if (params.get("garde") === "1") return { on: admin.isAdmin === true, loading: admin.loading === true };
  return { on: false, loading: flag.loading };
}
