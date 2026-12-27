import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { HOME_FEATURED_MAX, isFeaturedLimitError, isHighlightOpposedError } from "@/lib/homeFeatured";

/**
 * Lots VIT2, VIT3 et VIT3b : annonces à la une de la home, trois au plus.
 * Lecture de public.home_featured_sit et écriture par admin_set_home_featured,
 * partagées par la page admin Annonces (menu « … ») et la page admin Gardes.
 */
export function useHomeFeatured() {
  const [featuredIds, setFeaturedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    void (supabase as any)
      .from("home_featured_sit")
      .select("sit_id")
      .limit(HOME_FEATURED_MAX + 1)
      .then(({ data }: { data: { sit_id: string }[] | null }) => {
        if (active) setFeaturedIds(new Set((data ?? []).map((row) => row.sit_id)));
      });
    return () => { active = false; };
  }, []);

  const toggleHomeFeatured = useCallback(async (sitId: string) => {
    const next = !featuredIds.has(sitId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).rpc("admin_set_home_featured", { p_sit: sitId, p_on: next });
    if (error) {
      toast.error(isFeaturedLimitError(error)
        ? `${HOME_FEATURED_MAX} annonces sont déjà à la une. Retirez-en une pour épingler celle-ci.`
        : isHighlightOpposedError(error)
          ? "Ce membre a choisi de rester discret : son annonce ne se met pas à la une."
          : "L'épingle a échoué. Réessayez dans un instant.");
      return;
    }
    setFeaturedIds((current) => {
      const updated = new Set(current);
      if (next) updated.add(sitId); else updated.delete(sitId);
      return updated;
    });
    toast.success(next ? "Annonce à la une de la home." : "Annonce retirée de la une.");
  }, [featuredIds]);

  return { featuredIds, toggleHomeFeatured };
}
