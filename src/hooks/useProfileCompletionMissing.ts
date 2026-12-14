import { fetchMyProperties, fetchMyPets } from "@/lib/dashboardShared";
/**
 * useProfileCompletionMissing, champs manquants du barème de complétion,
 * calculés côté client avec le même barème que la fonction SQL
 * `calculate_profile_completion` (parité fixée par src/lib/profileCompletion.ts).
 *
 * Sert au bloc « prochain pas » du rail : au-dessus de 90 % de complétion,
 * on nomme précisément ce qui manque plutôt qu'une invitation générique.
 * Silencieux en cas d'erreur : la phrase de repli prend le relais.
 */
import { fetchMyOwnerProfile, fetchMyProfile, fetchMySitterProfile } from "@/lib/myProfile";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  computeOwnerCompletion,
  computeSitterCompletion,
  type CompletionItem,
  type ProfileRole,
} from "@/lib/profileCompletion";

const PROFILE_FIELDS =
  "first_name, postal_code, city, country, avatar_url, bio, identity_verified";

export interface CompletionSnapshot {
  /** Score de l'espace demandé, null tant que le calcul n'a pas abouti. */
  score: number | null;
  missing: CompletionItem[];
}

export const useProfileCompletionMissing = (
  role: ProfileRole,
  userId?: string,
): CompletionSnapshot => {
  const [snapshot, setSnapshot] = useState<CompletionSnapshot>({
    score: null,
    missing: [],
  });

  useEffect(() => {
    if (!userId) {
      setSnapshot({ score: null, missing: [] });
      return;
    }
    let cancelled = false;

    const load = async () => {
      try {
        const { data: profile } = await fetchMyProfile(userId!);
        if (!profile) {
          if (!cancelled) setSnapshot({ score: null, missing: [] });
          return;
        }


        if (role === "sitter") {
          const [{ data: sp }, { count: galleryCount }] = await Promise.all([
            fetchMySitterProfile(userId!),
            supabase
              .from("sitter_gallery")
              .select("id", { count: "exact", head: true })
              .eq("user_id", userId),
          ]);
          const result = computeSitterCompletion({
            role: "sitter",
            ...profile,
            competences: sp?.competences ?? null,
            lifestyle: sp?.lifestyle ?? null,
            geographic_radius: sp?.geographic_radius ?? null,
            interests: sp?.interests ?? null,
            languages: sp?.languages ?? null,
            life_pace: sp?.life_pace ?? null,
            animal_types: sp?.animal_types ?? null,
            sitter_gallery_count: galleryCount ?? 0,
          });
          if (!cancelled) setSnapshot({ score: result.score, missing: result.missing });

          return;
        }

        // Lot LIS6 : même repli que la page profil (useOwnerProfile) : sans savoir-faire côté propriétaire,
        // ceux du profil gardien comptent. Sans ce repli, le tableau de bord disait 90 % et la page 100 %.
        const [{ data: op }, { data: properties }, { count: galleryCount }, { data: sitterForSkills }] =
          await Promise.all([
            fetchMyOwnerProfile(userId!),
            fetchMyProperties(userId!).then((data) => ({ data })).catch(() => ({ data: [] as any[] })),
            supabase
              .from("owner_gallery")
              .select("id", { count: "exact", head: true })
              .eq("user_id", userId),
            fetchMySitterProfile(userId!).catch(() => ({ data: null as any })),
          ]);

        const propertyIds = (properties ?? []).map((p) => p.id);
        let hasPet = false;
        if (propertyIds.length > 0) {
          const pets = await fetchMyPets(userId!).catch(() => []);
          hasPet = pets.some((p: any) => propertyIds.includes(p.property_id));
        }

        const result = computeOwnerCompletion({
          role: "owner",
          ...profile,
          owner_competences: (op?.competences?.length ? op.competences : (sitterForSkills as any)?.competences) ?? null,
          interests: op?.interests ?? null,
          languages: op?.languages ?? null,
          life_pace: op?.life_pace ?? null,
          home_ambiance: op?.home_ambiance ?? null,
          preferred_sitter_types: op?.preferred_sitter_types ?? null,
          has_pet: hasPet,
          property_description:
            (properties ?? []).find((p) => (p.description?.length ?? 0) >= 50)
              ?.description ?? null,
          has_owner_gallery: (galleryCount ?? 0) > 0,
        });
        if (!cancelled) setSnapshot({ score: result.score, missing: result.missing });
      } catch {
        // Silencieux : la phrase de repli prend le relais.
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [role, userId]);

  return snapshot;
};

