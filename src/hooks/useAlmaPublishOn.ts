/**
 * Lot ALP1 : Alma accompagne la publication quand le drapeau est allumé et que
 * le membre ne l'a pas masquée. Éteint, l'équipe la voit avec ?alma=1.
 */
import { useSearchParams } from "@/lib/router-compat";
import { useAdmin } from "@/hooks/useAdmin";
import { useAlmaHidden } from "@/hooks/useAlmaHidden";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { ALMA_PUBLISH_FLAG } from "@/lib/almaPublish";

export function useAlmaPublishOn(): { on: boolean; loading: boolean } {
  const [params] = useSearchParams();
  const flag = useFeatureFlag(ALMA_PUBLISH_FLAG);
  const { hidden, loading: hiddenLoading } = useAlmaHidden();
  const admin = useAdmin();
  const trial = params.get("alma") === "1";
  if (trial && (admin.loading || admin.isAdmin)) return { on: admin.isAdmin === true, loading: admin.loading === true };
  if (flag.loading) return { on: false, loading: true };
  if (!flag.enabled) return { on: false, loading: false };
  return { on: !hidden, loading: hiddenLoading };
}
