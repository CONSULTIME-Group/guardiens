/**
 * Lot CLE2 (08/12/2026) : réglage « Afficher mon grade sur mon profil » dans
 * Paramètres, Confidentialité. Enregistré dans keys_member_settings, hors de
 * la table des profils. Visible seulement drapeau keys_enabled ouvert (ou
 * compte admin pour la recette).
 */
import { SwitchRow } from "@/components/settings/kit";
import { useGradeSetting, useKeysEnabled } from "@/hooks/useKeysGrades";

export default function GradeSettingRow() {
  const { enabled } = useKeysEnabled();
  const { showGrade, setShowGrade, saving, loading } = useGradeSetting();
  if (!enabled) return null;
  return (
    <div data-testid="grade-setting-row">
      <SwitchRow id="pref-show-grade" name="Votre grade" hint="Votre titre et votre clé, sur votre fiche et vos candidatures. Vos points restent visibles de vous seul."
        checked={showGrade} disabled={saving || loading} onChange={(v) => { void setShowGrade(v); }} />
    </div>
  );
}
