/**
 * Lot FP2 : la nouvelle page d'une personne est allumée par l'interrupteur fiche_v2, ou, pour la relire
 * avant de l'allumer, par ?apercu=fiche sur une fiche (même adresse canonique, rien d'indexé en plus).
 */
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { FICHE_FLAG } from "@/lib/fiche/regles";

export function useFicheV2(params: URLSearchParams): { on: boolean; loading: boolean } {
  const flag = useFeatureFlag(FICHE_FLAG);
  const preview = params.get("apercu") === "fiche";
  return { on: preview || flag.enabled, loading: !preview && flag.loading };
}
