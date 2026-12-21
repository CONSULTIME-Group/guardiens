import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/walks-BlicACT3.js
/**
* Lot CLE5b1 (09/12/2026) : balades, base et balade préférée du chien.
* Maquette CLE4 et CLE5 revue le 09/12 (https://claude.ai/artifact/B5pdvc722AVhJZWzU9j5Wp) :
* aucun tracé, un point de départ public choisi dans les lieux du guide de la
* commune (sinon posé sur la carte), des repères à toucher et deux phrases.
* Migration 0216 (repère cle5b1_balades) : écritures par walk_save_dog,
* lecture par get_property_walk (un visiteur ne lit ni le départ ni le texte).
*/
var WALK_DURATIONS = [
	30,
	45,
	60,
	90,
	120
];
var WALK_DISTANCE_BANDS = [
	"1_2",
	"2_4",
	"4_7",
	"7_plus"
];
var WALK_SHAPES = ["boucle", "aller_retour"];
var WALK_LEASHES = [
	"laisse",
	"liberte",
	"inconnu"
];
function walkDurationLabel(min) {
	switch (min) {
		case 30: return "30 min";
		case 45: return "45 min";
		case 60: return "1 h";
		case 90: return "1 h 30";
		case 120: return "2 h et plus";
		default: return null;
	}
}
var WALK_DISTANCE_LABELS = {
	"1_2": "1 à 2 km",
	"2_4": "2 à 4 km",
	"4_7": "4 à 7 km",
	"7_plus": "7 km et plus"
};
var WALK_SHAPE_LABELS = {
	boucle: "Boucle",
	aller_retour: "Aller-retour"
};
var WALK_LEASH_LABELS = {
	laisse: "En laisse",
	liberte: "Liberté possible",
	inconnu: "Je ne sais pas"
};
var WALK_FOREST_LEASH_NOTE = "En forêt, du 15 avril au 30 juin, laisse obligatoire hors des allées.";
var WALK_START_TOO_CLOSE_MESSAGE = "Choisissez un point public un peu plus loin : parking, place, entrée du chemin.";
var WALK_PLACE_KIND_LABELS = {
	walk_trail: "Sentier",
	general_park: "Parc",
	dog_park: "Espace canin"
};
function walkPlaceSubLabel(place) {
	const kind = WALK_PLACE_KIND_LABELS[place.category] ?? "Lieu";
	const detail = place.detail ? place.detail.replace(/\s+de\s+.+$/u, "") : null;
	return detail ? `${kind} · ${detail}` : kind;
}
var EMPTY_DOG_WALK = {
	startPlaceId: null,
	startLabel: "",
	startLat: null,
	startLng: null,
	durationMin: null,
	distanceBand: null,
	shape: null,
	leash: "inconnu",
	water: false,
	shade: false,
	body: "",
	shareInGuide: false
};
function draftFromWalk(walk) {
	if (!walk || walk.viewer !== "owner") return { ...EMPTY_DOG_WALK };
	return {
		startPlaceId: walk.start_place_id ?? null,
		startLabel: walk.start_label ?? "",
		startLat: walk.start_lat ?? null,
		startLng: walk.start_lng ?? null,
		durationMin: WALK_DURATIONS.includes(walk.duration_min) ? walk.duration_min : null,
		distanceBand: walk.distance_band,
		shape: walk.shape,
		leash: walk.leash ?? "inconnu",
		water: !!walk.water,
		shade: !!walk.shade,
		body: walk.body ?? "",
		shareInGuide: !!walk.share_in_guide
	};
}
/** Contrôles du formulaire, mêmes bornes que la base. */
function dogWalkErrors(d) {
	const errors = [];
	if (d.startLat == null || d.startLng == null || d.startLabel.trim().length < 2) errors.push("start");
	if (d.durationMin == null) errors.push("duration");
	const len = d.body.trim().length;
	if (len < 20 || len > 600) errors.push("body");
	return errors;
}
function dogWalkPayload(d, city, departementCode) {
	return {
		city: city.trim(),
		departement_code: departementCode ?? null,
		start_place_id: d.startPlaceId,
		start_label: d.startLabel.trim(),
		start_lat: d.startLat,
		start_lng: d.startLng,
		duration_min: d.durationMin,
		distance_band: d.distanceBand,
		shape: d.shape,
		leash: d.leash,
		water: d.water,
		shade: d.shade,
		body: d.body.trim(),
		share_in_guide: d.shareInGuide
	};
}
/** Phrase lue par un visiteur, sans départ ni texte. */
function visitorWalkSentence(walk) {
	const duration = {
		30: "Une demi-heure",
		45: "Trois quarts d'heure",
		60: "Une heure",
		90: "Une heure et demie",
		120: "Deux heures ou plus"
	}[walk.duration_min];
	const parts = [];
	parts.push(duration ? `${duration} de balade` : "Une balade");
	parts[0] += walk.city ? ` à ${walk.city}` : "";
	if (walk.shape === "boucle") parts.push("en boucle");
	if (walk.shape === "aller_retour") parts.push("en aller-retour");
	if (walk.distance_band) parts.push(`sur ${WALK_DISTANCE_LABELS[walk.distance_band]}`);
	let sentence = parts.join(", ");
	if (walk.water) sentence += ", avec un point d'eau sur le chemin";
	return `${sentence}.`;
}
function walkErrorMessage(error) {
	const msg = String(error?.message ?? error ?? "");
	if (msg.includes("WALK_START_TOO_CLOSE")) return WALK_START_TOO_CLOSE_MESSAGE;
	if (msg.includes("WALK_START_REQUIRED")) return "Choisissez le point de départ de la balade.";
	if (msg.includes("WALK_BODY_TOO_SHORT")) return "Ajoutez une ou deux phrases sur la balade.";
	if (msg.includes("WALK_NOT_OWNER")) return "Cette balade est rattachée à un autre logement.";
	if (msg.includes("WALK_NAME_REQUIRED")) return "Donnez un nom à la balade, 6 caractères au moins.";
	if (msg.includes("WALK_DETAILS_REQUIRED")) return "Indiquez la distance et le parcours de la balade.";
	if (msg.includes("WALK_MEMBER_BODY_SHORT")) return "Décrivez la balade en deux phrases au moins : 150 caractères et 25 mots.";
	if (msg.includes("WALK_TOO_MANY_PENDING")) return "Trois de vos balades attendent déjà leur relecture. La suivante pourra partir dès qu'une sera publiée.";
	if (msg.includes("WALK_SIT_NOT_YOURS")) return "Cette garde est rattachée à un autre compte.";
	if (msg.includes("WALK_NO_GUIDE")) return "Les balades rejoignent un guide de ville à 25 km au plus du départ. Choisissez un départ plus proche d'une ville du guide.";
	if (msg.includes("WALK_CITY_REQUIRED")) return "Indiquez la commune de la balade.";
	if (msg.includes("WALK_NOTE_REQUIRED")) return "Écrivez un mot à l'auteur.";
	if (msg.includes("WALK_OWN_WALK")) return "C'est votre balade.";
	if (msg.includes("WALK_NOT_ACTIVE")) return "Le merci s'ouvre aux membres venus ces 90 derniers jours.";
	if (msg.includes("WALK_THANKS_LIMIT")) return "Dix mercis aujourd'hui : la suite demain.";
	return "L'enregistrement n'a pas abouti. Réessayez dans un instant.";
}
async function fetchStartPlaces(city) {
	if (!city || city.trim().length < 2) return [];
	const { data, error } = await supabase.rpc("walk_start_places", { p_city: city });
	if (error || !Array.isArray(data)) return [];
	return data;
}
async function fetchPropertyWalk(propertyId) {
	const { data, error } = await supabase.rpc("get_property_walk", { p_property: propertyId });
	if (error || !data) return null;
	return data;
}
async function saveDogWalk(propertyId, payload) {
	const { data, error } = await supabase.rpc("walk_save_dog", {
		p_property: propertyId,
		p_walk: payload
	});
	if (error) throw error;
	return {
		...data,
		viewer: "owner"
	};
}
/** Mots d'au moins deux lettres, comme la base (regexp [[:alpha:]]{2,}). */
function walkWordCount(text) {
	return (text.match(/\p{L}{2,}/gu) ?? []).length;
}
function emptyMemberWalk() {
	return {
		...EMPTY_DOG_WALK,
		name: "",
		photos: [],
		shareInGuide: true
	};
}
function memberWalkErrors(d) {
	const errors = dogWalkErrors(d).filter((e) => e !== "body");
	if (d.name.trim().length < 6) errors.push("name");
	if (!d.distanceBand) errors.push("distance");
	if (!d.shape) errors.push("shape");
	const len = d.body.trim().length;
	if (len < 150 || len > 600 || walkWordCount(d.body) < 25) errors.push("body");
	return errors;
}
function memberWalkPayload(d, city, guideSlug) {
	return {
		...dogWalkPayload(d, city),
		name: d.name.trim(),
		guide_slug: guideSlug ?? null,
		photos: d.photos.slice(0, 3)
	};
}
function draftFromMemberWalk(w) {
	return {
		...emptyMemberWalk(),
		startPlaceId: w.start_place_id,
		startLabel: w.start_label,
		startLat: w.start_lat,
		startLng: w.start_lng,
		durationMin: WALK_DURATIONS.includes(w.duration_min) ? w.duration_min : null,
		distanceBand: w.distance_band,
		shape: w.shape,
		leash: w.leash,
		water: w.water,
		shade: w.shade,
		body: w.body,
		name: w.name ?? "",
		photos: w.photos ?? []
	};
}
function walkPath(guideSlug, slug) {
	return `/guides/${guideSlug}/balades/${slug}`;
}
function shareWalkPath(opts) {
	const q = new URLSearchParams();
	if (opts.guide) q.set("ville", opts.guide);
	if (opts.sit) q.set("garde", opts.sit);
	if (opts.edit) q.set("modifier", opts.edit);
	const s = q.toString();
	return `/balades/partager${s ? `?${s}` : ""}`;
}
/** Repères courts d'une balade : « 45 min · 2 à 4 km · Boucle · En laisse ». */
function walkTags(w) {
	const tags = [];
	const d = walkDurationLabel(w.duration_min);
	if (d) tags.push(d);
	if (w.distance_band) tags.push(WALK_DISTANCE_LABELS[w.distance_band]);
	if (w.shape) tags.push(WALK_SHAPE_LABELS[w.shape]);
	if (w.leash && w.leash !== "inconnu") tags.push(WALK_LEASH_LABELS[w.leash]);
	if (w.water) tags.push("Point d'eau");
	if (w.shade) tags.push("Ombre");
	return tags;
}
var MONTHS = [
	"janvier",
	"février",
	"mars",
	"avril",
	"mai",
	"juin",
	"juillet",
	"août",
	"septembre",
	"octobre",
	"novembre",
	"décembre"
];
/** Phrase de la fiche, faits écrits en texte pour les lecteurs et les moteurs. */
function walkSummarySentence(w) {
	const shape = w.shape === "boucle" ? "Boucle" : w.shape === "aller_retour" ? "Aller-retour" : "Balade";
	const dist = w.distance_band ? ` de ${WALK_DISTANCE_LABELS[w.distance_band]}` : "";
	const spoken = {
		30: "30 minutes",
		45: "45 minutes",
		60: "une heure",
		90: "une heure et demie",
		120: "deux heures ou plus"
	};
	const parts = [`${shape}${dist} au départ de ${w.start_label}, à ${w.city}.`];
	if (spoken[w.duration_min]) parts.push(`Comptez ${spoken[w.duration_min]} de marche${w.shade ? ", en grande partie à l'ombre" : ""}.`);
	if (w.leash === "laisse") parts.push("Chien en laisse sur le parcours.");
	if (w.leash === "liberte") parts.push("Liberté possible par endroits, selon les règles affichées sur place.");
	if (w.water) parts.push("Point d'eau sur le chemin.");
	if (w.reviewed_at && /^\d{4}-\d{2}/.test(w.reviewed_at)) parts.push(`Balade relue par l'équipe Guardiens en ${MONTHS[Number(w.reviewed_at.slice(5, 7)) - 1]} ${w.reviewed_at.slice(0, 4)}.`);
	return parts.join(" ");
}
async function saveMemberWalk(payload, sitId, walkId) {
	const { data, error } = await supabase.rpc("walk_save_member", {
		p_walk: payload,
		p_sit: sitId,
		p_walk_id: walkId
	});
	if (error) throw error;
	return data;
}
async function fetchMyMemberWalks() {
	const { data, error } = await supabase.rpc("walk_my_member_walks");
	if (error || !Array.isArray(data)) return [];
	return data;
}
async function fetchCityWalks(guideSlug, limit = 6) {
	const { data, error } = await supabase.rpc("get_city_walks", {
		p_guide_slug: guideSlug,
		p_limit: limit
	});
	const d = data;
	if (error || !d || !Array.isArray(d.walks)) return {
		total: 0,
		walks: []
	};
	return {
		total: d.total ?? d.walks.length,
		walks: d.walks
	};
}
async function fetchPublicWalk(guideSlug, slug) {
	const { data, error } = await supabase.rpc("get_public_walk", {
		p_guide_slug: guideSlug,
		p_slug: slug
	});
	if (error || !data) return null;
	return data;
}
async function thankWalk(walkId) {
	const { data, error } = await supabase.rpc("walk_thank", { p_walk: walkId });
	if (error) throw error;
	return Number(data) || 0;
}
async function fetchAdminWalkQueue() {
	const { data, error } = await supabase.rpc("walk_admin_queue");
	if (error) throw error;
	return Array.isArray(data) ? data : [];
}
async function reviewWalk(walkId, decision, note) {
	const { data, error } = await supabase.rpc("walk_review", {
		p_walk: walkId,
		p_decision: decision,
		p_note: note
	});
	if (error) throw error;
	return data;
}
//#endregion
export { walkPath as A, saveDogWalk as C, visitorWalkSentence as D, thankWalk as E, walkSummarySentence as M, walkTags as N, walkDurationLabel as O, walkWordCount as P, reviewWalk as S, shareWalkPath as T, fetchPropertyWalk as _, WALK_LEASHES as a, memberWalkErrors as b, WALK_SHAPE_LABELS as c, draftFromMemberWalk as d, draftFromWalk as f, fetchMyMemberWalks as g, fetchCityWalks as h, WALK_FOREST_LEASH_NOTE as i, walkPlaceSubLabel as j, walkErrorMessage as k, dogWalkErrors as l, fetchAdminWalkQueue as m, WALK_DISTANCE_LABELS as n, WALK_LEASH_LABELS as o, emptyMemberWalk as p, WALK_DURATIONS as r, WALK_SHAPES as s, WALK_DISTANCE_BANDS as t, dogWalkPayload as u, fetchPublicWalk as v, saveMemberWalk as w, memberWalkPayload as x, fetchStartPlaces as y };
