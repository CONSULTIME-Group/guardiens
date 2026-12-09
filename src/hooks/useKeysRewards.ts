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

export interface PublicMenagerie { animals: number; breeds: number }

export function usePublicMenagerie(id: string | null | undefined): PublicMenagerie | null {
  const { enabled } = useKeysEnabled();
  const { data } = useQuery({
    queryKey: ["keys-public-menagerie", id],
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.from("member_menagerie_public").select("animals, breeds").eq("user_id", id).maybeSingle();
      if (error || !data || typeof data.animals !== "number") return null;
      return { animals: data.animals, breeds: typeof data.breeds === "number" ? data.breeds : 0 } as PublicMenagerie;
    },
  });
  return enabled && id ? data ?? null : null;
}

export function usePublicCards(id: string | null | undefined): Array<{ code: string; titre: string }> {
  const { enabled } = useKeysEnabled();
  const { data } = useQuery({
    queryKey: ["keys-public-cards", id],
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.from("member_cards_public").select("card_code, titre, position").eq("user_id", id).order("position");
      if (error || !Array.isArray(data)) return [];
      return (data as Array<{ card_code: string; titre: string }>).map((r) => ({ code: r.card_code, titre: r.titre }));
    },
  });
  return enabled && id ? data ?? [] : [];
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
