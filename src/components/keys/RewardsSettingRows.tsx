/**
 * Lots CLE4b et CLE4c (09/12/2026) : réglages « Afficher mes timbres » et
 * « Afficher ma ménagerie » dans Paramètres, Confidentialité, sous le réglage
 * du grade. Enregistrés dans keys_member_settings. Drapeau keys_enabled ouvert
 * (ou compte admin) seulement.
 */
import { SwitchRow } from "@/components/settings/kit";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { useRewardsSettings } from "@/hooks/useKeysRewards";

export default function RewardsSettingRows() {
  const { enabled } = useKeysEnabled();
  const s = useRewardsSettings();
  if (!enabled) return null;
  return (
    <>
      <div data-testid="menagerie-setting-row">
        <SwitchRow id="pref-show-menagerie-settings" name="Votre ménagerie" hint="Le nombre d'animaux gardés et de races, sous votre titre"
          checked={s.showMenagerie} disabled={s.saving || s.loading} onChange={(v) => { void s.setSetting("show_menagerie", v); }} />
      </div>
      <div data-testid="stamps-setting-row">
        <SwitchRow id="pref-show-stamps-settings" name="Vos timbres" hint="Les communes de vos gardes, coups de main et sorties"
          checked={s.showStamps} disabled={s.saving || s.loading} onChange={(v) => { void s.setSetting("show_stamps", v); }} />
      </div>
    </>
  );
}
