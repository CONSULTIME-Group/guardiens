/**
 * Lot FP2 : « Montrer mes photos sur ma page publique ». Non par défaut.
 * Tant que la nouvelle page est éteinte ou que la colonne manque, seule la phrase actuelle s'affiche.
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Checkbox } from "@/components/ui/checkbox";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { FICHE_FLAG } from "@/lib/fiche/regles";

export default function GalleryPublicChoice() {
  const { user } = useAuth();
  const { enabled } = useFeatureFlag(FICHE_FLAG);
  const [shown, setShown] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!user || !enabled) return;
    let active = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    void (supabase as any).from("notification_preferences").select("gallery_public").eq("user_id", user.id).maybeSingle()
      .then(({ data, error }: { data: { gallery_public?: boolean } | null; error: unknown }) => { if (active && !error) setShown(data?.gallery_public === true); });
    return () => { active = false; };
  }, [user, enabled]);

  const save = async (next: boolean) => {
    if (!user || saving) return;
    setSaving(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).from("notification_preferences")
      .upsert({ user_id: user.id, gallery_public: next }, { onConflict: "user_id" }).select("gallery_public").maybeSingle();
    setSaving(false);
    if (error || data?.gallery_public !== next) { toast.error("Votre choix n'a pas été enregistré. Réessayez dans un instant."); return; }
    setShown(next);
    toast.success(next ? "Vos photos apparaissent sur votre page publique." : "Vos photos sont réservées aux membres.");
  };

  return (
    <>
      <p className="text-sm text-muted-foreground mt-1">
        {shown ? "Vos photos sont visibles par tous sur votre page publique, y compris les moteurs de recherche." : "Vos photos ne sont visibles que par les membres connectés de Guardiens. Elles n'apparaissent pas dans les moteurs de recherche."}
      </p>
      {shown !== null && (
        <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <Checkbox checked={shown} disabled={saving} onCheckedChange={(v) => void save(v === true)} />
          Montrer mes photos sur ma page publique
        </label>
      )}
    </>
  );
}
