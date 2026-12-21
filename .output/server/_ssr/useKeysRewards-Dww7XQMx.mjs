import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { i as useKeysEnabled } from "./useKeysGrades-Bz7u7-47.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useKeysRewards-Dww7XQMx.js
/**
* Lot INF1 (20/12/2026) : textes de la bulle d'une carte du profil public.
* La condition vient du catalogue keys_cards (condition_text, lecture ouverte
* aux visiteurs), jamais réécrite à la main.
*/
/** La condition en phrase : majuscule au début, point à la fin. */
function cardConditionSentence(condition) {
	const c = (condition ?? "").trim();
	if (!c) return null;
	const capped = c.charAt(0).toUpperCase() + c.slice(1);
	return /[.!?]$/.test(capped) ? capped : `${capped}.`;
}
/** Ce que dit la bulle d'une carte, pour un visiteur du profil. */
function cardInfoText(card, firstName) {
	const name = formatFirstName(firstName ?? "").trim() || "Ce membre";
	return {
		title: card.titre,
		condition: cardConditionSentence(card.condition),
		line: `Les cartes racontent ce que ${name} a déjà fait sur Guardiens. ${name} a choisi de montrer celle-ci.`
	};
}
/** Libellé lu par un lecteur d'écran sur une carte du profil. */
function cardTriggerLabel(card) {
	return `Carte « ${card.titre} », voir comment elle se gagne`;
}
/** Fusionne les cartes d'un profil et le catalogue (code vers condition). */
function withCardConditions(cards, catalog) {
	return cards.map((c) => ({
		...c,
		condition: catalog?.[c.code] ?? null
	}));
}
/**
* Lot INF2 (20/12/2026) : familles de cartes montrées sur chaque onglet du
* profil. Une carte de gardien (« Les longues vacances ») s'affichait sous
* « Fait garder sa maison ». Partager et constance vont partout.
*/
var CARD_FAMILIES_BY_FACET = {
	sitter: [
		"garder",
		"partager",
		"constance"
	],
	owner: [
		"recevoir",
		"partager",
		"constance"
	],
	entraide: [
		"entraider",
		"sortir",
		"partager",
		"constance"
	]
};
/** Cartes de l'onglet ; une carte sans famille connue reste visible partout. */
function cardsForFacet(cards, facet) {
	const allowed = CARD_FAMILIES_BY_FACET[facet];
	return cards.filter((c) => !c.famille || allowed.includes(c.famille));
}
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
var db = supabase;
function useMyRewards() {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	const qc = useQueryClient();
	const key = ["keys-my-rewards", user?.id];
	const query = useQuery({
		queryKey: key,
		enabled: enabled && !!user?.id,
		staleTime: 6e4,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.rpc("keys_my_rewards");
			if (error || !data || typeof data !== "object") return null;
			const r = data;
			return {
				cards: Array.isArray(r.cards) ? r.cards : [],
				stamps: Array.isArray(r.stamps) ? r.stamps : [],
				show_stamps: r.show_stamps !== false
			};
		}
	});
	const markSeen = useMutation({ mutationFn: async () => {
		const { error } = await db.rpc("keys_mark_rewards_seen");
		if (error) throw error;
	} });
	const setProfileCards = useMutation({
		mutationFn: async (codes) => {
			const { error } = await db.rpc("keys_set_profile_cards", { p_codes: codes });
			if (error) throw error;
			return codes;
		},
		onSuccess: (codes) => {
			qc.setQueryData(key, (old) => old ? {
				...old,
				cards: old.cards.map((c) => ({
					...c,
					shown: codes.includes(c.code)
				}))
			} : old);
			qc.invalidateQueries({ queryKey: ["keys-public-cards"] });
		}
	});
	return {
		rewards: enabled ? query.data ?? null : null,
		loading: enabled && query.isLoading,
		markSeen: markSeen.mutateAsync,
		setProfileCards: setProfileCards.mutateAsync,
		savingCards: setProfileCards.isPending
	};
}
function useMyMenagerie() {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	const { data, isLoading } = useQuery({
		queryKey: ["keys-my-menagerie", user?.id],
		enabled: enabled && !!user?.id,
		staleTime: 3e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.rpc("keys_my_menagerie");
			if (error || !data || typeof data !== "object") return null;
			return data;
		}
	});
	return {
		menagerie: enabled ? data ?? null : null,
		loading: enabled && isLoading
	};
}
function usePublicMenagerie(id) {
	const { enabled } = useKeysEnabled();
	const { data } = useQuery({
		queryKey: ["keys-public-menagerie", id],
		enabled: enabled && !!id,
		staleTime: 3e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			let res = await db.from("member_menagerie_public").select("animals, breeds, since").eq("user_id", id).maybeSingle();
			if (res.error) res = await db.from("member_menagerie_public").select("animals, breeds").eq("user_id", id).maybeSingle();
			const data = res.data;
			if (res.error || !data || typeof data.animals !== "number") return null;
			return {
				animals: data.animals,
				breeds: typeof data.breeds === "number" ? data.breeds : 0,
				since: typeof data.since === "string" ? data.since : null
			};
		}
	});
	return enabled && id ? data ?? null : null;
}
/**
* Lot INF1 : catalogue des cartes (code vers condition_text), lu une fois par
* page et gardé 24 h. keys_cards est lisible par les visiteurs (CLE4a).
*/
function useCardCatalog(enabled = true) {
	const { data } = useQuery({
		queryKey: ["keys-cards-catalog"],
		enabled,
		staleTime: 864e5,
		gcTime: 864e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.from("keys_cards").select("code, condition_text");
			if (error || !Array.isArray(data)) return {};
			const out = {};
			for (const r of data) if (r.code && r.condition_text) out[r.code] = r.condition_text;
			return out;
		}
	});
	return data ?? null;
}
function usePublicCards(id) {
	const { enabled } = useKeysEnabled();
	const { data } = useQuery({
		queryKey: ["keys-public-cards", id],
		enabled: enabled && !!id,
		staleTime: 3e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.from("member_cards_public").select("card_code, titre, famille, position").eq("user_id", id).order("position");
			if (error || !Array.isArray(data)) return [];
			return data.map((r) => ({
				code: r.card_code,
				titre: r.titre,
				famille: r.famille
			}));
		}
	});
	const cards = enabled && id ? data ?? [] : [];
	return withCardConditions(cards, useCardCatalog(cards.length > 0));
}
function usePublicStamps(id) {
	const { enabled } = useKeysEnabled();
	const { data } = useQuery({
		queryKey: ["keys-public-stamps", id],
		enabled: enabled && !!id,
		staleTime: 3e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.from("member_stamps_public").select("commune, region, latitude, longitude").eq("user_id", id).order("commune");
			if (error || !Array.isArray(data)) return [];
			return data.map((r) => ({
				commune: r.commune,
				region: r.region,
				lat: r.latitude == null ? null : Number(r.latitude),
				lng: r.longitude == null ? null : Number(r.longitude)
			}));
		}
	});
	return enabled && id ? data ?? [] : [];
}
/** Lot CLE4d : cartes choisies de plusieurs membres en une lecture (liste des candidatures). */
function usePublicCardsMany(ids) {
	const { enabled } = useKeysEnabled();
	const key = [...new Set(ids.filter((x) => !!x))].sort();
	const { data } = useQuery({
		queryKey: ["keys-public-cards-many", key.join(",")],
		enabled: enabled && key.length > 0,
		staleTime: 3e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.from("member_cards_public").select("user_id, card_code, titre, position").in("user_id", key).order("position");
			if (error || !Array.isArray(data)) return {};
			const out = {};
			for (const r of data) (out[r.user_id] ??= []).push({
				code: r.card_code,
				titre: r.titre
			});
			return out;
		}
	});
	return enabled ? data ?? {} : {};
}
function useRewardsSettings() {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	const qc = useQueryClient();
	const key = ["keys-rewards-settings", user?.id];
	const { data, isLoading } = useQuery({
		queryKey: key,
		enabled: enabled && !!user?.id,
		staleTime: 3e5,
		queryFn: async () => {
			const { data } = await db.from("keys_member_settings").select("show_stamps, show_menagerie").eq("user_id", user.id).maybeSingle();
			return {
				show_stamps: data?.show_stamps ?? true,
				show_menagerie: data?.show_menagerie ?? true
			};
		}
	});
	const mutation = useMutation({
		mutationFn: async ({ field, value }) => {
			const { error } = await db.from("keys_member_settings").upsert({
				user_id: user.id,
				[field]: value,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}, { onConflict: "user_id" });
			if (error) throw error;
			return {
				field,
				value
			};
		},
		onSuccess: ({ field, value }) => {
			qc.setQueryData(key, (old) => ({
				show_stamps: true,
				show_menagerie: true,
				...old,
				[field]: value
			}));
			qc.invalidateQueries({ queryKey: ["keys-my-menagerie"] });
			qc.invalidateQueries({ queryKey: ["keys-my-rewards"] });
			qc.invalidateQueries({ queryKey: ["keys-public-menagerie"] });
		}
	});
	return {
		showStamps: data?.show_stamps ?? true,
		showMenagerie: data?.show_menagerie ?? true,
		loading: isLoading,
		saving: mutation.isPending,
		setSetting: (field, value) => mutation.mutateAsync({
			field,
			value
		})
	};
}
//#endregion
export { useMyRewards as a, usePublicMenagerie as c, useMyMenagerie as i, usePublicStamps as l, cardTriggerLabel as n, usePublicCards as o, cardsForFacet as r, usePublicCardsMany as s, cardInfoText as t, useRewardsSettings as u };
