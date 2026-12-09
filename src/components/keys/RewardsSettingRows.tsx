/**
 * Lots CLE4b et CLE4c (09/12/2026) : réglages « Afficher mes timbres » et
 * « Afficher ma ménagerie » dans Paramètres, Confidentialité, sous le réglage
 * du grade. Enregistrés dans keys_member_settings. Drapeau keys_enabled ouvert
 * (ou compte admin) seulement.
 */
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { useRewardsSettings } from "@/hooks/useKeysRewards";

export default function RewardsSettingRows() {
  const { enabled } = useKeysEnabled();
  const s = useRewardsSettings();
  if (!enabled) return null;
  return (
    <>
      <div className="space-y-1" data-testid="menagerie-setting-row">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="pref-show-menagerie-settings" className="text-sm">Afficher ma ménagerie sur mon profil</Label>
          <Switch
            id="pref-show-menagerie-settings"
            checked={s.showMenagerie}
            disabled={s.saving || s.loading}
            onCheckedChange={(v) => { void s.setSetting("show_menagerie", v); }}
          />
        </div>
        <p className="text-xs text-muted-foreground">Le nombre d'animaux gardés et de races apparaît sous votre titre.</p>
      </div>
      <div className="space-y-1" data-testid="stamps-setting-row">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="pref-show-stamps-settings" className="text-sm">Afficher mes timbres sur mon profil</Label>
          <Switch
            id="pref-show-stamps-settings"
            checked={s.showStamps}
            disabled={s.saving || s.loading}
            onCheckedChange={(v) => { void s.setSetting("show_stamps", v); }}
          />
        </div>
        <p className="text-xs text-muted-foreground">Les communes de vos gardes, coups de main et sorties, avec leur région.</p>
      </div>
    </>
  );
}
