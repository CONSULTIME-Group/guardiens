/**
 * Lots CLE4b et CLE4c (09/12/2026) : page Récompenses et profil public.
 *
 * - useMyRewards : cartes et timbres du membre connecté (keys_my_rewards, qui
 *   recalcule à la visite), keys_mark_rewards_seen et keys_set_profile_cards.
 * - useMyMenagerie : ménagerie du membre connecté (keys_my_menagerie).
 * - usePublicMenagerie : « N animaux gardés · N races » d'un profil
 *   (member_menagerie_public : réglage, visibilité du profil, drapeau).
 * - useRewardsSettings : réglages show_stamps et show_menagerie
 *   (keys_member_settings, hors de la table des profils).
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import type { MyMenagerie } from "@/lib/keysMenagerie";
import { withCardConditions, type PublicCard } from "@/lib/keysCardInfo";

/* eslint-disable @typescript-eslint/no-explicit-any */
const db = supabase as unknown as {
  from: (t: string) => any;
  rpc: (fn: string, args?: Record<string, unknown>) => any;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

export interface RewardCard {
  code: string;
  famille: string;
  titre: string;
  condition: string;
  points: number;
  earned: boolean;
  earned_at: string | null;
  new: boolean;
  shown: boolean;
}

export interface RewardStamp { commune: string; region: string | null; lat: number | null; lng: number | null; new: boolean }

export interface MyRewards { cards: RewardCard[]; stamps: RewardStamp[]; show_stamps: boolean }

export function useMyRewards() {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  const qc = useQueryClient();
  const key = ["keys-my-rewards", user?.id];
  const query = useQuery({
    queryKey: key,
    enabled: enabled && !!user?.id,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.rpc("keys_my_rewards");
      if (error || !data || typeof data !== "object") return null;
      const r = data as MyRewards;
      return { cards: Array.isArray(r.cards) ? r.cards : [], stamps: Array.isArray(r.stamps) ? r.stamps : [], show_stamps: r.show_stamps !== false };
    },
  });
  const markSeen = useMutation({
    mutationFn: async () => {
      const { error } = await db.rpc("keys_mark_rewards_seen");
      if (error) throw error;
    },
  });
  const setProfileCards = useMutation({
    mutationFn: async (codes: string[]) => {
      const { error } = await db.rpc("keys_set_profile_cards", { p_codes: codes });
      if (error) throw error;
      return codes;
    },
    onSuccess: (codes) => {
      qc.setQueryData(key, (old: MyRewards | null | undefined) =>
        old ? { ...old, cards: old.cards.map((c) => ({ ...c, shown: codes.includes(c.code) })) } : old);
      qc.invalidateQueries({ queryKey: ["keys-public-cards"] });
    },
  });
  return {
    rewards: enabled ? query.data ?? null : null,
    loading: enabled && query.isLoading,
    markSeen: markSeen.mutateAsync,
    setProfileCards: setProfileCards.mutateAsync,
    savingCards: setProfileCards.isPending,
  };
}

export function useMyMenagerie(): { menagerie: MyMenagerie | null; loading: boolean } {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  const { data, isLoading } = useQuery({
    queryKey: ["keys-my-menagerie", user?.id],
    enabled: enabled && !!user?.id,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.rpc("keys_my_menagerie");
      if (error || !data || typeof data !== "object") return null;
      return data as MyMenagerie;
    },
  });
  return { menagerie: enabled ? data ?? null : null, loading: enabled && isLoading };
}

export interface PublicMenagerie { animals: number; breeds: number; since?: string | null }

export function usePublicMenagerie(id: string | null | undefined): PublicMenagerie | null {
  const { enabled } = useKeysEnabled();
  const { data } = useQuery({
    queryKey: ["keys-public-menagerie", id],
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      // Lot CLE13 : since (migration 0229) ; sans la colonne, relecture des deux chiffres seuls.
      let res = await db.from("member_menagerie_public").select("animals, breeds, since").eq("user_id", id).maybeSingle();
      if (res.error) res = await db.from("member_menagerie_public").select("animals, breeds").eq("user_id", id).maybeSingle();
      const data = res.data;
      if (res.error || !data || typeof data.animals !== "number") return null;
      return { animals: data.animals, breeds: typeof data.breeds === "number" ? data.breeds : 0, since: typeof data.since === "string" ? data.since : null } as PublicMenagerie;
    },
  });
  return enabled && id ? data ?? null : null;
}

/**
 * Lot INF1 : catalogue des cartes (code vers condition_text), lu une fois par
 * page et gardé 24 h. keys_cards est lisible par les visiteurs (CLE4a).
 */
export function useCardCatalog(enabled = true): Record<string, string> | null {
  const { data } = useQuery({
    queryKey: ["keys-cards-catalog"],
    enabled,
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.from("keys_cards").select("code, condition_text");
      if (error || !Array.isArray(data)) return {};
      const out: Record<string, string> = {};
      for (const r of data as Array<{ code: string; condition_text: string | null }>) {
        if (r.code && r.condition_text) out[r.code] = r.condition_text;
      }
      return out;
    },
  });
  return data ?? null;
}

export function usePublicCards(id: string | null | undefined): PublicCard[] {
  const { enabled } = useKeysEnabled();
  const { data } = useQuery({
    queryKey: ["keys-public-cards", id],
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.from("member_cards_public").select("card_code, titre, famille, position").eq("user_id", id).order("position");
      if (error || !Array.isArray(data)) return [];
      return (data as Array<{ card_code: string; titre: string; famille: string | null }>).map((r) => ({ code: r.card_code, titre: r.titre, famille: r.famille }));
    },
  });
  const cards = enabled && id ? data ?? [] : [];
  // Le catalogue n'est lu que lorsqu'il y a une carte à expliquer.
  const catalog = useCardCatalog(cards.length > 0);
  return withCardConditions(cards, catalog);
}

/** Lot CLE4d : timbres d'un profil (member_stamps_public : réglage, visibilité du profil, drapeau ; coordonnées arrondies). */
export interface PublicStamp { commune: string; region: string | null; lat: number | null; lng: number | null }

export function usePublicStamps(id: string | null | undefined): PublicStamp[] {
  const { enabled } = useKeysEnabled();
  const { data } = useQuery({
    queryKey: ["keys-public-stamps", id],
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.from("member_stamps_public").select("commune, region, latitude, longitude").eq("user_id", id).order("commune");
      if (error || !Array.isArray(data)) return [];
      return (data as Array<{ commune: string; region: string | null; latitude: number | null; longitude: number | null }>).map((r) => ({
        commune: r.commune, region: r.region, lat: r.latitude == null ? null : Number(r.latitude), lng: r.longitude == null ? null : Number(r.longitude),
      }));
    },
  });
  return enabled && id ? data ?? [] : [];
}

/** Lot CLE4d : cartes choisies de plusieurs membres en une lecture (liste des candidatures). */
export function usePublicCardsMany(ids: Array<string | null | undefined>): Record<string, Array<{ code: string; titre: string }>> {
  const { enabled } = useKeysEnabled();
  const key = [...new Set(ids.filter((x): x is string => !!x))].sort();
  const { data } = useQuery({
    queryKey: ["keys-public-cards-many", key.join(",")],
    enabled: enabled && key.length > 0,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.from("member_cards_public").select("user_id, card_code, titre, position").in("user_id", key).order("position");
      if (error || !Array.isArray(data)) return {};
      const out: Record<string, Array<{ code: string; titre: string }>> = {};
      for (const r of data as Array<{ user_id: string; card_code: string; titre: string }>) {
        (out[r.user_id] ??= []).push({ code: r.card_code, titre: r.titre });
      }
      return out;
    },
  });
  return enabled ? data ?? {} : {};
}

type RewardsSettingKey = "show_stamps" | "show_menagerie";

export function useRewardsSettings() {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  const qc = useQueryClient();
  const key = ["keys-rewards-settings", user?.id];
  const { data, isLoading } = useQuery({
    queryKey: key,
    enabled: enabled && !!user?.id,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data } = await db.from("keys_member_settings").select("show_stamps, show_menagerie").eq("user_id", user!.id).maybeSingle();
      return { show_stamps: data?.show_stamps ?? true, show_menagerie: data?.show_menagerie ?? true } as Record<RewardsSettingKey, boolean>;
    },
  });
  const mutation = useMutation({
    mutationFn: async ({ field, value }: { field: RewardsSettingKey; value: boolean }) => {
      const { error } = await db
        .from("keys_member_settings")
        .upsert({ user_id: user!.id, [field]: value, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (error) throw error;
      return { field, value };
    },
    onSuccess: ({ field, value }) => {
      qc.setQueryData(key, (old: Record<RewardsSettingKey, boolean> | undefined) => ({ show_stamps: true, show_menagerie: true, ...old, [field]: value }));
      qc.invalidateQueries({ queryKey: ["keys-my-menagerie"] });
      qc.invalidateQueries({ queryKey: ["keys-my-rewards"] });
      qc.invalidateQueries({ queryKey: ["keys-public-menagerie"] });
    },
  });
  return {
    showStamps: data?.show_stamps ?? true,
    showMenagerie: data?.show_menagerie ?? true,
    loading: isLoading,
    saving: mutation.isPending,
    setSetting: (field: RewardsSettingKey, value: boolean) => mutation.mutateAsync({ field, value }),
  };
}
