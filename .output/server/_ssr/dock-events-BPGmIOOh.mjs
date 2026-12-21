import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, r as fetchMyOwnerProfile } from "./AuthContext-DiC29hUm.mjs";
import { c as fetchMyProperties, s as fetchMyPets } from "./dashboardShared-Bv48JA4P.mjs";
import { n as computeSitterCompletion, t as computeOwnerCompletion } from "./profileCompletion-N2kb8Hz2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dock-events-BPGmIOOh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
function profileNudgeAllowed(completion) {
	return typeof completion === "number" && completion < 40;
}
/**
* useProfileCompletionMissing, champs manquants du barème de complétion,
* calculés côté client avec le même barème que la fonction SQL
* `calculate_profile_completion` (parité fixée par src/lib/profileCompletion.ts).
*
* Sert au bloc « prochain pas » du rail : au-dessus de 90 % de complétion,
* on nomme précisément ce qui manque plutôt qu'une invitation générique.
* Silencieux en cas d'erreur : la phrase de repli prend le relais.
*/
var useProfileCompletionMissing = (role, userId) => {
	const [snapshot, setSnapshot] = (0, import_react.useState)({
		score: null,
		missing: []
	});
	(0, import_react.useEffect)(() => {
		if (!userId) {
			setSnapshot({
				score: null,
				missing: []
			});
			return;
		}
		let cancelled = false;
		const load = async () => {
			try {
				const { data: profile } = await fetchMyProfile(userId);
				if (!profile) {
					if (!cancelled) setSnapshot({
						score: null,
						missing: []
					});
					return;
				}
				if (role === "sitter") {
					const [{ data: sp }, { count: galleryCount }] = await Promise.all([fetchMySitterProfile(userId), supabase.from("sitter_gallery").select("id", {
						count: "exact",
						head: true
					}).eq("user_id", userId)]);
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
						sitter_gallery_count: galleryCount ?? 0
					});
					if (!cancelled) setSnapshot({
						score: result.score,
						missing: result.missing
					});
					return;
				}
				const [{ data: op }, { data: properties }, { count: galleryCount }, { data: sitterForSkills }] = await Promise.all([
					fetchMyOwnerProfile(userId),
					fetchMyProperties(userId).then((data) => ({ data })).catch(() => ({ data: [] })),
					supabase.from("owner_gallery").select("id", {
						count: "exact",
						head: true
					}).eq("user_id", userId),
					fetchMySitterProfile(userId).catch(() => ({ data: null }))
				]);
				const propertyIds = (properties ?? []).map((p) => p.id);
				let hasPet = false;
				if (propertyIds.length > 0) hasPet = (await fetchMyPets(userId).catch(() => [])).some((p) => propertyIds.includes(p.property_id));
				const result = computeOwnerCompletion({
					role: "owner",
					...profile,
					owner_competences: (op?.competences?.length ? op.competences : sitterForSkills?.competences) ?? null,
					interests: op?.interests ?? null,
					languages: op?.languages ?? null,
					life_pace: op?.life_pace ?? null,
					home_ambiance: op?.home_ambiance ?? null,
					preferred_sitter_types: op?.preferred_sitter_types ?? null,
					has_pet: hasPet,
					property_description: (properties ?? []).find((p) => (p.description?.length ?? 0) >= 50)?.description ?? null,
					has_owner_gallery: (galleryCount ?? 0) > 0
				});
				if (!cancelled) setSnapshot({
					score: result.score,
					missing: result.missing
				});
			} catch {}
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [role, userId]);
	return snapshot;
};
var ALMA_CTA_ACTION_TO_URL = {
	draft_sit: "/dashboard?intent=draft_from_prompt",
	create_entraide: "/petites-missions/creer",
	browse_sitters: "/recherche-gardiens",
	complete_profile: "/profile",
	browse_sits: "/annonces",
	view_applications: "/sits"
};
function resolveAlmaCtaHref(action) {
	if (!action || action === "none") return null;
	return ALMA_CTA_ACTION_TO_URL[action] ?? null;
}
var ALMA_OPEN_DOCK_EVENT = "alma:open-dock";
function openAlmaDock(detail = {}) {
	window.dispatchEvent(new CustomEvent(ALMA_OPEN_DOCK_EVENT, { detail }));
}
//#endregion
export { useProfileCompletionMissing as a, resolveAlmaCtaHref as i, openAlmaDock as n, profileNudgeAllowed as r, ALMA_OPEN_DOCK_EVENT as t };
