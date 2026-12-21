import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useKeysGrades-Bz7u7-47.js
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
var KEYS_FLAG = "keys_enabled";
function useKeysEnabled() {
	const flag = useFeatureFlag(KEYS_FLAG);
	const admin = useAdmin();
	const flagOn = flag.enabled === true;
	const isAdmin = admin.isAdmin === true;
	return {
		enabled: flagOn || isAdmin,
		loading: flag.loading === true || admin.loading === true,
		preview: !flagOn && isAdmin
	};
}
/**
* Lot CLE12d : barème de keys_actions (lecture ouverte aux membres connectés),
* pour que la page suive la base. Lue à l'ouverture du guide des points.
*/
function useKeysActions(enabled) {
	const { user } = useAuth();
	return useQuery({
		queryKey: ["keys-actions"],
		enabled: enabled && !!user?.id,
		staleTime: 36e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.from("keys_actions").select("code, points, cap_count, cap_period, active");
			if (error || !Array.isArray(data)) return null;
			return data;
		}
	}).data ?? null;
}
var db = supabase;
async function fetchPublicGrades(ids) {
	const unique = [...new Set(ids.filter(Boolean))].sort();
	if (unique.length === 0) return {};
	const { data, error } = await db.from("member_grades_public").select("user_id, level, commune").in("user_id", unique);
	if (error || !Array.isArray(data)) return {};
	const out = {};
	for (const row of data) if (row?.user_id && typeof row.level === "number") out[row.user_id] = {
		level: row.level,
		commune: row.commune ?? null
	};
	return out;
}
function usePublicGrades(ids) {
	const { enabled } = useKeysEnabled();
	const key = [...new Set(ids.filter((x) => !!x))].sort();
	const { data } = useQuery({
		queryKey: ["keys-public-grades", key.join(",")],
		enabled: enabled && key.length > 0,
		staleTime: 3e5,
		refetchOnWindowFocus: false,
		queryFn: () => fetchPublicGrades(key)
	});
	return enabled ? data ?? {} : {};
}
function usePublicGrade(id) {
	const grades = usePublicGrades([id]);
	return id ? grades[id] ?? null : null;
}
function useMyGrade() {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	const { data, isLoading } = useQuery({
		queryKey: ["keys-my-grade", user?.id],
		enabled: enabled && !!user?.id,
		staleTime: 6e4,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.rpc("keys_my_grade");
			if (error || !data) return null;
			return data;
		}
	});
	return {
		grade: enabled ? data ?? null : null,
		loading: enabled && isLoading
	};
}
function useGradeSetting() {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	const qc = useQueryClient();
	const { data, isLoading } = useQuery({
		queryKey: ["keys-grade-setting", user?.id],
		enabled: enabled && !!user?.id,
		staleTime: 3e5,
		queryFn: async () => {
			const { data } = await db.from("keys_member_settings").select("show_grade").eq("user_id", user.id).maybeSingle();
			return data?.show_grade ?? true;
		}
	});
	const mutation = useMutation({
		mutationFn: async (show) => {
			const { error } = await db.from("keys_member_settings").upsert({
				user_id: user.id,
				show_grade: show,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}, { onConflict: "user_id" });
			if (error) throw error;
			return show;
		},
		onSuccess: (show) => {
			qc.setQueryData(["keys-grade-setting", user?.id], show);
			qc.invalidateQueries({ queryKey: ["keys-my-grade"] });
			qc.invalidateQueries({ queryKey: ["keys-public-grades"] });
		}
	});
	return {
		showGrade: data ?? true,
		loading: isLoading,
		setShowGrade: mutation.mutateAsync,
		saving: mutation.isPending
	};
}
/**
* Lot CLE3 : quêtes de la semaine du membre connecté (keys_my_quests). L'appel
* attribue les trois quêtes de la semaine si le lundi ne l'a pas fait, et
* coche celles dont le geste est déjà fait.
*/
function useMyQuests() {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	const { data, isLoading } = useQuery({
		queryKey: ["keys-my-quests", user?.id],
		enabled: enabled && !!user?.id,
		staleTime: 6e4,
		refetchOnWindowFocus: true,
		queryFn: async () => {
			const { data, error } = await db.rpc("keys_my_quests");
			if (error || !data || typeof data !== "object") return null;
			const q = data;
			return Array.isArray(q.quests) ? q : null;
		}
	});
	return {
		quests: enabled ? data ?? null : null,
		loading: enabled && isLoading
	};
}
//#endregion
export { useMyGrade as a, usePublicGrades as c, useKeysEnabled as i, useGradeSetting as n, useMyQuests as o, useKeysActions as r, usePublicGrade as s, KEYS_FLAG as t };
