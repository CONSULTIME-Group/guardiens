/**
 * Lot CLE2 (08/12/2026) : lecture des grades du jeu « Les clés ».
 *
 * - useKeysEnabled : drapeau keys_enabled, ou compte admin pour la recette en
 *   production avant l'ouverture (même règle que les sorties, lot SORT1).
 * - usePublicGrades : niveau public de plusieurs membres en une lecture de
 *   member_grades_public (niveau 2 et plus, réglage « Afficher mon grade »,
 *   visibilité du profil). Aucun point ne sort de cette vue.
 * - useMyGrade : détail du membre connecté (keys_my_grade), pour « Vos clés ».
 * - useGradeSetting : réglage « Afficher mon grade » (keys_member_settings,
 *   hors de la table des profils).
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/useAdmin";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import type { MyGrade } from "@/lib/keysGrades";
import type { MyQuests } from "@/lib/keysQuests";

export const KEYS_FLAG = "keys_enabled";

export function useKeysEnabled(): { enabled: boolean; loading: boolean; preview: boolean } {
  const flag = useFeatureFlag(KEYS_FLAG);
  const admin = useAdmin();
  const flagOn = flag.enabled === true;
  const isAdmin = admin.isAdmin === true;
  return {
    enabled: flagOn || isAdmin,
    loading: flag.loading === true || admin.loading === true,
    preview: !flagOn && isAdmin,
  };
}

/**
 * Lot CLE12d : barème de keys_actions (lecture ouverte aux membres connectés),
 * pour que la page suive la base. Lue à l'ouverture du guide des points.
 */
export function useKeysActions(enabled: boolean) {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ["keys-actions"],
    enabled: enabled && !!user?.id,
    staleTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.from("keys_actions").select("code, points, cap_count, cap_period, active");
      if (error || !Array.isArray(data)) return null;
      return data as Array<{ code: string; points: number; cap_count: number | null; cap_period: string | null; active: boolean }>;
    },
  });
  return query.data ?? null;
}

export interface PublicGrade {
  level: number;
  commune: string | null;
}

// Les tables et la vue du lot ne sont pas encore dans les types générés.
/* eslint-disable @typescript-eslint/no-explicit-any */
const db = supabase as unknown as {
  from: (t: string) => any;
  rpc: (fn: string, args?: Record<string, unknown>) => any;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function fetchPublicGrades(ids: string[]): Promise<Record<string, PublicGrade>> {
  const unique = [...new Set(ids.filter(Boolean))].sort();
  if (unique.length === 0) return {};
  const { data, error } = await db.from("member_grades_public").select("user_id, level, commune").in("user_id", unique);
  if (error || !Array.isArray(data)) return {};
  const out: Record<string, PublicGrade> = {};
  for (const row of data as Array<{ user_id: string; level: number; commune: string | null }>) {
    if (row?.user_id && typeof row.level === "number") out[row.user_id] = { level: row.level, commune: row.commune ?? null };
  }
  return out;
}

export function usePublicGrades(ids: Array<string | null | undefined>): Record<string, PublicGrade> {
  const { enabled } = useKeysEnabled();
  const key = [...new Set(ids.filter((x): x is string => !!x))].sort();
  const { data } = useQuery({
    queryKey: ["keys-public-grades", key.join(",")],
    enabled: enabled && key.length > 0,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: () => fetchPublicGrades(key),
  });
  return enabled ? data ?? {} : {};
}

export function usePublicGrade(id: string | null | undefined): PublicGrade | null {
  const grades = usePublicGrades([id]);
  return id ? grades[id] ?? null : null;
}

export function useMyGrade(): { grade: MyGrade | null; loading: boolean } {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  const { data, isLoading } = useQuery({
    queryKey: ["keys-my-grade", user?.id],
    enabled: enabled && !!user?.id,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await db.rpc("keys_my_grade");
      if (error || !data) return null;
      return data as MyGrade;
    },
  });
  return { grade: enabled ? data ?? null : null, loading: enabled && isLoading };
}

export function useGradeSetting() {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["keys-grade-setting", user?.id],
    enabled: enabled && !!user?.id,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data } = await db.from("keys_member_settings").select("show_grade").eq("user_id", user!.id).maybeSingle();
      return (data?.show_grade ?? true) as boolean;
    },
  });
  const mutation = useMutation({
    mutationFn: async (show: boolean) => {
      const { error } = await db
        .from("keys_member_settings")
        .upsert({ user_id: user!.id, show_grade: show, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (error) throw error;
      return show;
    },
    onSuccess: (show) => {
      qc.setQueryData(["keys-grade-setting", user?.id], show);
      qc.invalidateQueries({ queryKey: ["keys-my-grade"] });
      qc.invalidateQueries({ queryKey: ["keys-public-grades"] });
    },
  });
  return { showGrade: data ?? true, loading: isLoading, setShowGrade: mutation.mutateAsync, saving: mutation.isPending };
}

/**
 * Lot CLE3 : quêtes de la semaine du membre connecté (keys_my_quests). L'appel
 * attribue les trois quêtes de la semaine si le lundi ne l'a pas fait, et
 * coche celles dont le geste est déjà fait.
 */
export function useMyQuests(): { quests: MyQuests | null; loading: boolean } {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  const { data, isLoading } = useQuery({
    queryKey: ["keys-my-quests", user?.id],
    enabled: enabled && !!user?.id,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data, error } = await db.rpc("keys_my_quests");
      if (error || !data || typeof data !== "object") return null;
      const q = data as MyQuests;
      return Array.isArray(q.quests) ? q : null;
    },
  });
  return { quests: enabled ? data ?? null : null, loading: enabled && isLoading };
}
