/**
 * Lot CLE2 (08/12/2026) : réglage « Afficher mon grade sur mon profil » dans
 * Paramètres, Confidentialité. Enregistré dans keys_member_settings, hors de
 * la table des profils. Visible seulement drapeau keys_enabled ouvert (ou
 * compte admin pour la recette).
 */
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useGradeSetting, useKeysEnabled } from "@/hooks/useKeysGrades";

export default function GradeSettingRow() {
  const { enabled } = useKeysEnabled();
  const { showGrade, setShowGrade, saving, loading } = useGradeSetting();
  if (!enabled) return null;
  return (
    <div className="space-y-1" data-testid="grade-setting-row">
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="pref-show-grade" className="text-sm">Afficher mon grade sur mon profil</Label>
        <Switch
          id="pref-show-grade"
          checked={showGrade}
          disabled={saving || loading}
          onCheckedChange={(v) => { void setShowGrade(v); }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Votre titre et votre clé apparaissent sur votre profil et vos candidatures. Vos points restent visibles de vous seul.
      </p>
    </div>
  );
}
