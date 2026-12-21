import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as DELETED_MEMBER_NAME } from "./memberUtils-DX1baRTP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hydrateReviewers-DNk49pWn.js
/**
* Hydrate une liste d'avis avec les infos publiques du reviewer (et optionnellement reviewee).
* Nécessaire car la table `profiles` est protégée par RLS (chaque user ne voit que son propre profil).
* On utilise donc la vue `public_profiles` qui expose les champs publics à tous.
*
* Les comptes effacés sont anonymisés, pas détruits : ils sortent de
* `public_profiles`, mais leurs avis restent visibles. La fonction
* `get_member_display` fournit alors le nom neutre "Membre supprimé".
*/
async function hydrateReviewers(reviews, options = {}) {
	if (!reviews || reviews.length === 0) return [];
	const ids = /* @__PURE__ */ new Set();
	reviews.forEach((r) => {
		if (r.reviewer_id) ids.add(r.reviewer_id);
		if (options.includeReviewee && r.reviewee_id) ids.add(r.reviewee_id);
	});
	if (ids.size === 0) return reviews.map((r) => ({
		...r,
		reviewer: null,
		reviewee: null
	}));
	const idList = Array.from(ids);
	const { data: profs } = await supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", idList);
	const map = {};
	profs?.forEach((p) => {
		map[p.id] = {
			first_name: p.first_name,
			avatar_url: p.avatar_url,
			is_deleted: false
		};
	});
	const missing = idList.filter((id) => !map[id]);
	if (missing.length > 0) {
		const { data: fallback } = await supabase.rpc("get_member_display", { _ids: missing });
		fallback?.forEach((p) => {
			map[p.id] = {
				first_name: p.is_deleted ? DELETED_MEMBER_NAME : p.first_name,
				avatar_url: p.is_deleted ? null : p.avatar_url,
				is_deleted: Boolean(p.is_deleted)
			};
		});
	}
	return reviews.map((r) => ({
		...r,
		reviewer: r.reviewer_id ? map[r.reviewer_id] || null : null,
		reviewee: options.includeReviewee && r.reviewee_id ? map[r.reviewee_id] || null : null
	}));
}
//#endregion
export { hydrateReviewers as t };
