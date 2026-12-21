//#region node_modules/.nitro/vite/services/ssr/assets/sitCreateAbandon-CPJ30w8T.js
/**
* Lot P2 (arène du 19/10/2026) : mesure de l'abandon à l'étape 0
* « L'essentiel » de la création d'annonce.
*
* L'événement existant `sits_create_abandoned` porte, quand l'abandon a lieu
* à l'étape 0, le nom du dernier champ touché et l'atteinte de
* l'enregistrement du brouillon. Seul un nom de champ issu de la liste
* fermée STEP0_FIELDS entre dans les métadonnées : la valeur saisie reste
* dans le formulaire.
*/
/** Champs de l'étape 0, dans l'ordre d'affichage. */
var STEP0_FIELDS = [
	"sit_location",
	"sit_city",
	"title",
	"start_date",
	"end_date",
	"description",
	"absence_reason",
	"sitter_expectations",
	"daily_routine",
	"owner_message"
];
/**
* Identifiant DOM vers nom de champ. L'identifiant le plus proche de
* l'élément touché l'emporte (les dates avant leur bloc, les deux questions
* de description avant le bloc description).
*/
var STEP0_FIELD_BY_DOM_ID = {
	"start-date": "start_date",
	"end-date": "end_date",
	"sit-location-field": "sit_location",
	"sit-city-field": "sit_city",
	"title-field": "title",
	"absence-reason-field": "absence_reason",
	"expectations-field": "sitter_expectations",
	"description-field": "description",
	"daily-routine-field": "daily_routine",
	"owner-message-field": "owner_message"
};
var FIELD_SET = new Set(STEP0_FIELDS);
/** Nom de champ de la liste fermée, ou null. */
function sanitizeStep0Field(value) {
	return typeof value === "string" && FIELD_SET.has(value) ? value : null;
}
/** Remonte depuis l'élément touché jusqu'au premier identifiant connu. */
function resolveStep0Field(target) {
	let el = target;
	let guard = 0;
	while (el && guard < 40) {
		const id = typeof el.id === "string" ? el.id : "";
		if (id && STEP0_FIELD_BY_DOM_ID[id]) return STEP0_FIELD_BY_DOM_ID[id];
		el = el.parentElement ?? null;
		guard += 1;
	}
	return null;
}
var INTENT_SET = /* @__PURE__ */ new Set([
	"save_and_exit",
	"back_link",
	"mutual_aid",
	"setup_quit",
	"sitter_exit",
	"live_sit",
	"profile",
	"blocker_action",
	"arrival_resume",
	"not_a_draft"
]);
var REDIRECT_INTENTS = /* @__PURE__ */ new Set(["arrival_resume", "not_a_draft"]);
var REDIRECT_PREFIXES = [
	"/onboarding",
	"/arrivee",
	"/bienvenue",
	"/login",
	"/auth"
];
var UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
/** Chemin de destination sans paramètres ni identifiant, 80 caractères au plus. */
function normalizeExitPath(path) {
	if (typeof path !== "string" || !path.startsWith("/")) return null;
	return path.split(/[?#]/)[0].replace(UUID_RE, ":id").slice(0, 80) || null;
}
function sanitizeExitIntent(value) {
	return typeof value === "string" && INTENT_SET.has(value) ? value : null;
}
function classifyAbandonExit(input) {
	if (input.exit === "page_close") return "closed";
	const intent = sanitizeExitIntent(input.intent);
	if (intent) return REDIRECT_INTENTS.has(intent) ? "redirect" : "intentional";
	const next = normalizeExitPath(input.nextPath);
	if (next && REDIRECT_PREFIXES.some((p) => next === p || next.startsWith(p + "/"))) return "redirect";
	return "abandon";
}
/** Repère posé dans sessionStorage (même onglet, survit au rechargement). */
var CLOSE_MARKER_KEY = "guardiens_sit_create_closed_v1";
function buildCloseMarker(step, now) {
	return {
		at: now,
		step: Number.isFinite(step) ? step : 0
	};
}
var NAV_TYPES = /* @__PURE__ */ new Set([
	"reload",
	"back_forward",
	"navigate",
	"prerender"
]);
/**
* Métadonnées de `sits_create_reopened`, ou null si aucun repère valable
* (absent, illisible, futur, ou plus vieux que 30 minutes).
*/
function buildReopenMetadata(raw, now, navigationType) {
	let marker = raw;
	if (typeof raw === "string") try {
		marker = JSON.parse(raw);
	} catch {
		return null;
	}
	const m = marker;
	if (!m || typeof m.at !== "number" || !Number.isFinite(m.at)) return null;
	const gap = now - m.at;
	if (gap < 0 || gap > 18e5) return null;
	return {
		closed_step: typeof m.step === "number" && Number.isFinite(m.step) ? m.step : 0,
		gap_s: Math.round(gap / 1e3),
		navigation: typeof navigationType === "string" && NAV_TYPES.has(navigationType) ? navigationType : "unknown"
	};
}
/**
* Métadonnées de `sits_create_abandoned`. Les clés d'étape 0 n'apparaissent
* qu'à l'étape 0. Aucune valeur saisie : seulement des booléens, l'étape,
* le mode de sortie et un nom de champ de la liste fermée.
*/
function buildAbandonMetadata(input) {
	const base = {
		step: input.step,
		has_draft: input.hasDraftParam,
		exit: input.exit,
		exit_kind: classifyAbandonExit(input),
		exit_reason: sanitizeExitIntent(input.intent),
		next_path: input.exit === "page_close" ? null : normalizeExitPath(input.nextPath),
		draft_exists: !!input.draftExists
	};
	if (input.step !== 0) return base;
	return {
		...base,
		step0_form_shown: input.formShown,
		step0_last_field: sanitizeStep0Field(input.lastField),
		step0_draft_saved: input.draftSaved
	};
}
var STEP0_BUCKET_LABELS = {
	sit_location: "Lieu de la garde (domicile ou autre)",
	sit_city: "Commune du logement",
	title: "Titre",
	start_date: "Date de début",
	end_date: "Date de fin",
	description: "Description (bouton d'aide)",
	absence_reason: "Raison de l'absence",
	sitter_expectations: "Attentes envers le gardien",
	daily_routine: "Journée type",
	owner_message: "Un mot de vous",
	none: "Formulaire affiché, aucun champ touché",
	setup_only: "Écran de prérequis seul, formulaire jamais affiché",
	before_measure: "Relevé antérieur à la mesure du lot P2"
};
/** Agrège des métadonnées d'abandon (étape 0) par dernier champ touché. */
function aggregateStep0Abandons(metadatas) {
	const counts = /* @__PURE__ */ new Map();
	for (const m of metadatas) {
		if (!m || Number(m.step) !== 0) continue;
		let bucket;
		if (!("step0_last_field" in m)) bucket = "before_measure";
		else if (m.step0_form_shown === false) bucket = "setup_only";
		else bucket = sanitizeStep0Field(m.step0_last_field) ?? "none";
		const cur = counts.get(bucket) ?? {
			count: 0,
			draftSaved: 0
		};
		cur.count += 1;
		if (m.step0_draft_saved === true) cur.draftSaved += 1;
		counts.set(bucket, cur);
	}
	return Array.from(counts.entries()).map(([bucket, v]) => ({
		bucket,
		label: STEP0_BUCKET_LABELS[bucket],
		count: v.count,
		draftSaved: v.draftSaved
	})).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "fr"));
}
//#endregion
export { buildReopenMetadata as a, buildCloseMarker as i, aggregateStep0Abandons as n, resolveStep0Field as o, buildAbandonMetadata as r, CLOSE_MARKER_KEY as t };
