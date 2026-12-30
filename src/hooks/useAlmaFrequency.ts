/**
 * useAlmaFrequency, lit la préférence `profiles.alma_frequency` de l'utilisateur.
 *
 * Valeurs : "silent" (Alma ne parle jamais spontanément), "balanced" (défaut),
 * "talkative" (Alma parle davantage, cross-page whispers, activé en Pass 4).
 *
 * Retourne "balanced" tant que la valeur n'est pas chargée, pour ne pas masquer
 * l'UI par défaut. `silent` = kill switch dur pour toutes les bulles proactives.
 */
import { saveOrWarn } from "@/lib/checkedWrite";
import { fetchMyProfile, patchMyProfileCache } from "@/lib/myProfile";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type AlmaFrequency = "silent" | "low" | "balanced" | "talkative";

export function useAlmaFrequency(): {
  frequency: AlmaFrequency;
  loading: boolean;
  setFrequency: (f: AlmaFrequency) => Promise<void>;
} {
  const { user } = useAuth();
  const [frequency, setFrequencyState] = useState<AlmaFrequency>("balanced");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await fetchMyProfile(user.id!);
      if (cancelled) return;
      // Lot ALM14 : l'ancien « Masquer Alma » vaut « Silencieuse », elle reste joignable.
      const raw = (data as any)?.alma_hidden === true ? "silent" : (data as any)?.alma_frequency;
      if (raw === "silent" || raw === "low" || raw === "balanced" || raw === "talkative") {
        setFrequencyState(raw);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const setFrequency = async (f: AlmaFrequency) => {
    if (!user?.id) return;
    const previous = frequency;
    setFrequencyState(f);
    const saved = await saveOrWarn(supabase
      .from("profiles")
      .update({ alma_frequency: f, alma_hidden: false } as any)
      .eq("id", user.id), "alma-frequence");
    if (!saved) { setFrequencyState(previous); return; }
    patchMyProfileCache(user.id, { alma_frequency: f, alma_hidden: false });
  };

  return { frequency, loading, setFrequency };
}
