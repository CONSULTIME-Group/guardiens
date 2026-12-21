import { i as inferMissionCategory } from "./missionCategories-CoPyOVKo.mjs";
import { n as haversineDistance } from "./geo-nnMrLDGW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/localUsefulActions-BYLbrCEU.js
var LOCAL_ACTION_RADII = [
	5,
	15,
	30
];
var DAY_MS = 864e5;
function hasActionPoint(point) {
	return typeof point.latitude === "number" && Number.isFinite(point.latitude) && Math.abs(point.latitude) <= 90 && typeof point.longitude === "number" && Number.isFinite(point.longitude) && Math.abs(point.longitude) <= 180 && !(point.latitude === 0 && point.longitude === 0);
}
/** Préférence de rayon propre au membre, partagée par le bloc et le rail. */
var localActionRadiusKey = (userId) => `guardiens.local-actions-radius.${userId}`;
function readStoredLocalActionRadius(userId) {
	try {
		const km = Number(localStorage.getItem(localActionRadiusKey(userId)));
		if (LOCAL_ACTION_RADII.includes(km)) return km;
	} catch {}
	return 15;
}
function localActionDay(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
var validDay = (day) => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day;
function isRecentActionConfirmation(day, now = /* @__PURE__ */ new Date()) {
	if (!validDay(day)) return false;
	const age = Date.parse(localActionDay(now)) - Date.parse(day);
	return age >= 0 && age <= 30 * DAY_MS;
}
/** Garde les seuls champs bien typés ; required_skills devient une liste de textes. */
function sanitizeLocalAction(value) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return null;
	const v = value;
	const text = (k) => typeof v[k] === "string" ? v[k] : void 0;
	return {
		enabled: v.enabled === true,
		title: text("title"),
		city: text("city"),
		postal_code: text("postal_code"),
		latitude: typeof v.latitude === "number" ? v.latitude : null,
		longitude: typeof v.longitude === "number" ? v.longitude : null,
		confirmed_on: text("confirmed_on"),
		available_from: text("available_from"),
		available_until: text("available_until"),
		when_label: text("when_label"),
		duration: text("duration"),
		beginner_friendly: v.beginner_friendly === true,
		required_skills: Array.isArray(v.required_skills) ? v.required_skills.filter((s) => typeof s === "string") : []
	};
}
function associationLocalActionReady(input, sourceUrl) {
	const action = sanitizeLocalAction(input);
	let navigableSource = false;
	try {
		const url = new URL(sourceUrl ?? "");
		navigableSource = ["http:", "https:"].includes(url.protocol) && !!url.hostname;
	} catch {}
	return !!action?.title?.trim() && !!action.city?.trim() && hasActionPoint(action) && validDay(action.confirmed_on) && validDay(action.available_from) && validDay(action.available_until) && action.available_from <= action.available_until && !!action.duration?.trim() && navigableSource && (action.beginner_friendly === true || (action.required_skills?.filter((s) => s.trim()).length ?? 0) > 0);
}
var fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
var DOMAINS = [
	["jardin", /jardin|potager|arros|semis|compost|plant|haie|horticul|permaculture|recolt/],
	["meubles", /meuble|montage|monter|commode|bricol|repar|bois|reemploi/],
	["couture", /couture|coudre|textile|retouche/],
	["numerique", /informati|numerique|ordinateur|smartphone|telephone|web|excel/],
	["animaux", /animaux|animal|chien|chat|poule|oiseau|refuge|promenade/],
	["trajets", /transport|trajet|voiture|condu|covoit/],
	["courses", /courses|livraison|colis|collecte.*(aliment|nourriture)/],
	["compagnie", /compagnie|belote|scrabble|jeux|lecture|visite/],
	["cuisine", /cuisine|repas|conserve|patisserie/],
	["nature", /biodivers|naturaliste|pollinis|phenoclim|observation|spipoll/]
];
var domains = (text) => DOMAINS.filter(([, rx]) => rx.test(fold(text))).map(([key]) => key);
var escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var containsWord = (text, word) => new RegExp(`(^|[^a-z0-9])${escapeRx(word)}($|[^a-z0-9])`).test(text);
/** Pertinence de découverte, jamais une certification ou une qualification. */
function localActionSkillMatch(need, memberSkills) {
	if (typeof need !== "string") return false;
	const n = fold(need).replace(/_/g, " ").trim();
	if (!n) return false;
	const target = domains(n);
	return memberSkills.some((skill) => {
		if (typeof skill !== "string") return false;
		const s = fold(skill).trim();
		return s.length > 2 && (s === n || containsWord(s, n) || containsWord(n, s) || domains(s).some((d) => target.includes(d)));
	});
}
/** Les prérequis ne se satisfont pas par une simple proximité de catégorie. */
function requiredLocalActionSkillMatch(need, memberSkills) {
	if (typeof need !== "string") return false;
	const n = fold(need).replace(/_/g, " ").trim();
	const alias = {
		bois: /charpente|menuiserie|travail du bois/,
		maconnerie: /maconnerie/,
		toiture: /toiture|couverture/,
		electricite: /electricite|electricien/,
		plomberie: /plomberie|plombier/,
		pierre_seche: /pierre seche/,
		taille_greffe: /greffe/,
		haie: /plantation.*haie|planter.*haie/,
		potager: /potager/,
		compost: /compost/,
		permaculture: /permaculture/
	}[need];
	return !!n && memberSkills.some((skill) => {
		if (typeof skill !== "string") return false;
		const s = fold(skill).trim();
		return s.length > 2 && (s === n || s.includes(n) || (alias?.test(s) ?? false));
	});
}
var TECHNICAL_TERMS = {
	electricite: /electri/,
	toiture: /toiture|toit\b|couvreur|gouttiere/,
	bois: /charpente|menuiserie/,
	maconnerie: /maconnerie|beton|parpaing/,
	plomberie: /plomberie|plombier|chauffe.?eau|canalisation/
};
var DURATION_LABELS = {
	"1-2h": "1 à 2 heures",
	half_day: "Demi-journée",
	full_day: "Journée",
	weekend: "Week-end",
	week: "Semaine",
	several: "Plusieurs passages"
};
var durationLabel = (raw) => {
	const d = typeof raw === "string" ? raw.trim() : "";
	return DURATION_LABELS[d] ?? (d || "Durée à convenir");
};
function missionLocalAction(row, userId, now = /* @__PURE__ */ new Date()) {
	if (row.status !== "open" || row.user_id === userId || row.mission_type === "offre" || row.accepting_applications === false || !row.title?.trim() || !row.city?.trim() || !hasActionPoint(row)) return null;
	const today = localActionDay(now);
	const until = row.end_date || row.date_needed || null;
	if (until && (!validDay(until) || until < today) || row.date_needed && !validDay(row.date_needed)) return null;
	const created = row.created_at ? new Date(row.created_at) : null;
	const confirmedOn = created && Number.isFinite(created.getTime()) ? localActionDay(created) : "";
	if (!until && !isRecentActionConfirmation(confirmedOn, now)) return null;
	const project = row.category === "projet";
	const expected = (row.savoir_faire_attendus ?? []).filter((s) => s.trim());
	const category = inferMissionCategory(row.title, row.description);
	const text = fold(`${row.title} ${row.description ?? ""}`);
	const simpleTask = /arros|semis|compost|collecte|ramassage|belote|scrabble|compagnie|monter.{0,35}(meuble|commode)|montage.{0,35}meuble/.test(text);
	const technical = Object.entries(TECHNICAL_TERMS).filter(([, rx]) => rx.test(text)).map(([key]) => key);
	return {
		id: `mission:${row.id}`,
		kind: project ? "projet" : "entraide",
		title: row.title.trim(),
		city: row.city.trim(),
		latitude: row.latitude,
		longitude: row.longitude,
		href: project ? `/projets/${encodeURIComponent(row.slug || row.id)}` : `/petites-missions/${encodeURIComponent(row.id)}`,
		date: row.date_needed ?? null,
		until,
		when: row.date_needed ?? "Dates à convenir",
		duration: durationLabel(row.duration_estimate),
		confirmedOn,
		requiredSkills: project ? expected : technical,
		skills: project ? [
			...expected,
			...row.savoir_faire_transmis ?? [],
			row.title
		] : [row.title, category === "house" ? "bricolage" : category === "garden" ? "jardinage" : category],
		beginnerFriendly: project ? expected.length === 0 : simpleTask && technical.length === 0
	};
}
function associationLocalActions(row, now = /* @__PURE__ */ new Date()) {
	return (Array.isArray(row?.needs_details) ? row.needs_details : []).flatMap((raw, index) => {
		const need = raw && typeof raw === "object" ? raw : null;
		const a = sanitizeLocalAction(need?.local_action);
		if (!need || a?.enabled !== true || !associationLocalActionReady(a, typeof need.url === "string" ? need.url : null) || !isRecentActionConfirmation(a.confirmed_on, now) || a.available_until < localActionDay(now)) return [];
		return [{
			id: `association:${row.slug}:${index}`,
			kind: "association",
			title: a.title.trim(),
			city: a.city.trim(),
			latitude: a.latitude,
			longitude: a.longitude,
			href: `/associations/${encodeURIComponent(row.slug)}#besoin-${index}`,
			date: a.available_from,
			until: a.available_until,
			when: a.when_label?.trim() || a.available_from,
			duration: a.duration.trim(),
			confirmedOn: a.confirmed_on,
			skills: [a.title, ...(a.required_skills ?? []).filter((s) => s.trim())],
			requiredSkills: (a.required_skills ?? []).filter((s) => s.trim()),
			beginnerFriendly: a.beginner_friendly === true,
			organisation: row.name
		}];
	});
}
function selectLocalUsefulActions(actions, context) {
	if (!hasActionPoint(context.point)) return [];
	const radius = LOCAL_ACTION_RADII.includes(context.radiusKm) ? context.radiusKm : 15;
	const today = localActionDay(context.now);
	const seen = /* @__PURE__ */ new Set();
	return actions.flatMap((a) => {
		if (seen.has(a.id) || !hasActionPoint(a) || a.until && a.until < today) return [];
		if ((a.kind === "association" || !a.until) && !isRecentActionConfirmation(a.confirmedOn, context.now)) return [];
		seen.add(a.id);
		const distanceKm = haversineDistance({
			lat: context.point.latitude,
			lng: context.point.longitude
		}, {
			lat: a.latitude,
			lng: a.longitude
		});
		if (!Number.isFinite(distanceKm) || distanceKm > radius) return [];
		if (a.requiredSkills.length && !a.requiredSkills.every((s) => requiredLocalActionSkillMatch(s, context.skills))) return [];
		const matchingSkill = a.skills.some((s) => localActionSkillMatch(s, [...context.skills, ...context.interests ?? []]));
		if (!(a.requiredSkills.length > 0 || a.skills.some((s) => localActionSkillMatch(s, context.skills))) && !a.beginnerFriendly) return [];
		return [{
			...a,
			distanceKm,
			matchingSkill
		}];
	}).sort((a, b) => Number(b.matchingSkill) - Number(a.matchingSkill) || a.distanceKm - b.distanceKm || (a.date ?? "9999").localeCompare(b.date ?? "9999") || a.id.localeCompare(b.id)).slice(0, 2);
}
//#endregion
export { isRecentActionConfirmation as a, missionLocalAction as c, hasActionPoint as i, readStoredLocalActionRadius as l, associationLocalActionReady as n, localActionDay as o, associationLocalActions as r, localActionRadiusKey as s, LOCAL_ACTION_RADII as t, selectLocalUsefulActions as u };
