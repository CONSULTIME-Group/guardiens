/** Lot PRF2 : la nouvelle page du membre, éteinte pour tous (interrupteur ma_page) ; ?apercu=page pour la relire avant. */
import { useFeatureFlag } from "@/hooks/useFeatureFlag";

export const MA_PAGE_FLAG = "ma_page";

export function useMaPageFlag(params: URLSearchParams): { on: boolean; loading: boolean; preview: boolean } {
  const flag = useFeatureFlag(MA_PAGE_FLAG);
  const preview = params.get("apercu") === "page";
  return { on: preview || flag.enabled, loading: !preview && flag.loading, preview };
}
