import { n as getBlockingBlockers, r as getSitPublishBlockers } from "./sit-publish-rules-BGtnv6RS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/draftReadiness-DCNAJEE6.js
function missingDraftItems(input, today) {
	const blockers = getBlockingBlockers(getSitPublishBlockers({
		descriptionMode: "two-fields",
		title: input.title,
		startDate: input.start_date,
		endDate: input.end_date,
		locationCity: input.city,
		absenceReason: input.absence_reason,
		sitterExpectations: input.sitter_expectations,
		hasProperty: input.hasProperty,
		propertyPhotoCount: input.hasPhoto ? 1 : 0,
		hasCoverPhoto: Boolean(input.cover_photo_url?.trim()),
		petCount: input.hasPets ? 1 : 0
	}, { today }));
	if (input.hasProperty === false) blockers.unshift({
		id: "property",
		label: "Votre logement"
	});
	const labels = {
		title: "Le titre de votre annonce",
		dates: "Les dates de début et de fin",
		"desc-reason": "La raison de votre besoin de garde (15 caractères minimum)",
		"desc-expectations": "Ce que vous attendez du gardien (15 caractères minimum)",
		photo: "Une photo de votre logement ou de votre galerie",
		city: "La commune de votre logement"
	};
	return blockers.map((b) => ({
		id: b.id,
		label: labels[b.id] ?? b.label
	}));
}
/** Jour de Paris au format AAAA-MM-JJ. */
function parisToday(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
function draftReadiness(sit, ctx, today = parisToday()) {
	if (sit.status !== "draft") return {
		ready: false,
		missing: [],
		blocked: "not_draft"
	};
	if (sit.published_at || sit.unpublished_at || sit.last_unpublished_reason) return {
		ready: false,
		missing: [],
		blocked: "withdrawn"
	};
	if (sit.start_date && sit.start_date.slice(0, 10) < today) return {
		ready: false,
		missing: [],
		blocked: "past"
	};
	if (!(sit.city?.trim() || ctx?.city?.trim())) return {
		ready: false,
		missing: [],
		blocked: "no_city"
	};
	const missing = missingDraftItems({
		title: sit.title,
		city: sit.city?.trim() || ctx?.city,
		start_date: sit.start_date,
		end_date: sit.end_date,
		absence_reason: sit.absence_reason,
		sitter_expectations: sit.sitter_expectations,
		cover_photo_url: sit.cover_photo_url,
		hasProperty: ctx ? ctx.hasProperty : false,
		hasPhoto: ctx ? ctx.hasPhoto : false,
		hasPets: ctx ? ctx.hasPets : false
	}, today);
	if (missing.length) return {
		ready: false,
		missing,
		blocked: null
	};
	return {
		ready: true,
		missing: [],
		blocked: null
	};
}
/** Colonnes d'annonce lues pour juger un brouillon. */
var DRAFT_COLUMNS = "id, user_id, status, title, city, start_date, end_date, absence_reason, sitter_expectations, cover_photo_url, published_at, unpublished_at, last_unpublished_reason";
/**
* Contexte propriétaire (logement, photos, animaux), lu pour les seuls
* propriétaires de brouillons. Même lecture que loadMissingDraftItems.
*/
async function loadOwnerDraftContexts(supabase, ownerIds) {
	const out = /* @__PURE__ */ new Map();
	const ids = [...new Set(ownerIds.filter(Boolean))];
	if (!ids.length) return out;
	const { data: props, error } = await supabase.from("properties").select("id, user_id, photos, cover_photo_url").in("user_id", ids);
	if (error) throw error;
	const [gallery, profiles] = await Promise.all([supabase.from("owner_gallery").select("user_id").in("user_id", ids), supabase.from("profiles").select("id, city").in("id", ids)]);
	if (gallery.error) throw gallery.error;
	if (profiles.error) throw profiles.error;
	const galleryOwners = new Set((gallery.data ?? []).map((g) => g.user_id));
	const cityBy = new Map((profiles.data ?? []).map((p) => [p.id, p.city]));
	const propIds = (props ?? []).map((p) => p.id);
	const petsBy = /* @__PURE__ */ new Map();
	if (propIds.length) {
		const { data: pets, error: pErr } = await supabase.from("pets").select("property_id").in("property_id", propIds);
		if (pErr) throw pErr;
		for (const p of pets ?? []) petsBy.set(p.property_id, (petsBy.get(p.property_id) ?? 0) + 1);
	}
	for (const id of ids) {
		const prop = (props ?? []).find((p) => p.user_id === id);
		if (!prop) {
			out.set(id, {
				hasProperty: false,
				hasPhoto: galleryOwners.has(id),
				hasPets: false,
				city: cityBy.get(id)
			});
			continue;
		}
		const photos = Array.isArray(prop.photos) ? prop.photos : [];
		out.set(id, {
			hasProperty: true,
			hasPhoto: photos.length > 0 || Boolean(prop.cover_photo_url) || galleryOwners.has(id),
			city: cityBy.get(id),
			hasPets: (petsBy.get(prop.id) ?? 0) > 0
		});
	}
	return out;
}
/** Brouillons prêts à publier, lus en trois requêtes. */
async function loadReadyDrafts(supabase, today = parisToday()) {
	const { data, error } = await supabase.from("sits").select(DRAFT_COLUMNS).eq("status", "draft").is("published_at", null).is("unpublished_at", null).gte("start_date", today).limit(500);
	if (error) throw error;
	const drafts = data ?? [];
	const ctx = await loadOwnerDraftContexts(supabase, drafts.map((d) => d.user_id ?? ""));
	return drafts.filter((d) => draftReadiness(d, ctx.get(d.user_id ?? ""), today).ready);
}
//#endregion
export { parisToday as i, loadOwnerDraftContexts as n, loadReadyDrafts as r, draftReadiness as t };
