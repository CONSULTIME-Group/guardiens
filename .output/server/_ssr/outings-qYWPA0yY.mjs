import { a as spot_trajet_480_default, i as spot_jardin_480_default, n as spot_chien_480_default, r as spot_courses_480_default, t as spot_bienetre_480_default } from "./spot-trajet-480-CvIBkIMw.mjs";
import { n as spot_jeux_480_default, r as spot_verger_480_default, t as spot_bricolage_480_default } from "./spot-jeux-480-CprnszpP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/outings-qYWPA0yY.js
var OUTING_DESCRIPTION_MAX = 1500;
/** Catégories validées par Jérémie le 11/11/2026, dans l'ordre d'affichage. */
var OUTING_CATEGORIES = [
	{
		value: "jeux",
		label: "Jeux",
		art: spot_jeux_480_default,
		alt: "Deux personnes jouent aux cartes"
	},
	{
		value: "balades",
		label: "Balades et randonnées",
		art: spot_bienetre_480_default,
		alt: "Deux personnes partagent un moment dehors"
	},
	{
		value: "chiens",
		label: "Avec les chiens",
		art: spot_chien_480_default,
		alt: "Une personne promène un chien"
	},
	{
		value: "velo",
		label: "Sport",
		art: spot_trajet_480_default,
		alt: "Un trajet sur une petite route"
	},
	{
		value: "jardin",
		label: "Jardin et potager",
		art: spot_jardin_480_default,
		alt: "Une personne jardine"
	},
	{
		value: "repas",
		label: "Repas et cuisine",
		art: spot_courses_480_default,
		alt: "Un panier de courses"
	},
	{
		value: "culture",
		label: "Culture",
		art: spot_bienetre_480_default,
		alt: "Deux personnes partagent un moment"
	},
	{
		value: "ateliers",
		label: "Ateliers",
		art: spot_bricolage_480_default,
		alt: "Une personne bricole"
	},
	{
		value: "autre",
		label: "Autre",
		art: spot_verger_480_default,
		alt: "Un verger"
	}
];
var OUTING_ACTIVITY_LABELS = {
	belote: "Belote",
	tarot: "Tarot",
	echecs: "Échecs",
	jeux_societe: "Jeux de société",
	petanque: "Pétanque",
	randonnee: "Randonnée",
	marche: "Marche",
	course: "Course à pied",
	velo: "Vélo",
	football: "Football",
	rugby: "Rugby",
	basket: "Basket",
	tennis: "Tennis",
	badminton: "Badminton",
	tennis_table: "Tennis de table",
	natation: "Natation",
	yoga: "Yoga",
	balade_chiens: "Balade avec les chiens",
	jardinage: "Jardinage",
	repas_partage: "Repas partagé",
	cuisine: "Cuisine",
	bricolage: "Bricolage",
	couture: "Couture",
	visite: "Visite",
	cinema: "Cinéma",
	lecture: "Lecture",
	autre: "Autre"
};
/** Activités proposées pour chaque catégorie, dans l'ordre d'affichage ; « autre » s'ajoute partout. */
var OUTING_ACTIVITIES_BY_CATEGORY = {
	jeux: [
		"belote",
		"tarot",
		"echecs",
		"jeux_societe",
		"petanque"
	],
	balades: [
		"randonnee",
		"marche",
		"balade_chiens"
	],
	chiens: ["balade_chiens", "randonnee"],
	velo: [
		"randonnee",
		"marche",
		"course",
		"velo",
		"football",
		"rugby",
		"basket",
		"tennis",
		"badminton",
		"tennis_table",
		"natation",
		"yoga"
	],
	jardin: ["jardinage"],
	repas: ["repas_partage", "cuisine"],
	culture: [
		"visite",
		"cinema",
		"lecture"
	],
	ateliers: [
		"bricolage",
		"couture",
		"cuisine"
	],
	autre: []
};
function activitiesForCategory(category) {
	if (!category) return [];
	return [...OUTING_ACTIVITIES_BY_CATEGORY[category] ?? [], "autre"];
}
/** « Randonnée », ou le texte libre d'« autre » ; null sans activité. */
function outingActivityLabel(outing) {
	const value = outing.activity;
	if (!value || !(value in OUTING_ACTIVITY_LABELS)) return null;
	if (value === "autre") return outing.activity_note?.trim() || null;
	return OUTING_ACTIVITY_LABELS[value];
}
/** Étiquette d'une sortie : « Sport · Randonnée », ou la catégorie seule. */
function outingTagLabel(outing) {
	const category = outingCategory(outing.category).label;
	const activity = outingActivityLabel(outing);
	return activity && activity.toLowerCase() !== category.toLowerCase() ? `${category} · ${activity}` : category;
}
function outingCategory(value) {
	return OUTING_CATEGORIES.find((c) => c.value === value) ?? OUTING_CATEGORIES[OUTING_CATEGORIES.length - 1];
}
var OUTING_PLACE_KINDS = [
	{
		value: "public",
		label: "Lieu public",
		help: "Un parc, un café, une place : la fiche affiche le lieu."
	},
	{
		value: "home",
		label: "Chez moi",
		help: "La fiche affiche votre quartier. Vous donnez l'adresse par message aux inscrits."
	},
	{
		value: "online",
		label: "En ligne",
		help: "Vous envoyez le lien par message aux inscrits."
	}
];
function placesLeft(outing) {
	return Math.max(0, outing.capacity - outing.taken);
}
function outingState(outing, now = /* @__PURE__ */ new Date()) {
	if (outing.status === "cancelled") return "cancelled";
	if (new Date(outing.starts_at).getTime() <= now.getTime()) return "past";
	return placesLeft(outing) === 0 ? "full" : "open";
}
/** « 1 place sur 4 », « 3 places sur 8 », « Complet, 4 sur 4 ». */
function placesLine(outing) {
	const left = placesLeft(outing);
	if (left === 0) return `Complet, ${outing.capacity} sur ${outing.capacity}`;
	return `${left} ${left > 1 ? "places" : "place"} sur ${outing.capacity}`;
}
/** « 3 personnes déjà là ». */
function takenLine(taken) {
	return `${taken} ${taken > 1 ? "personnes" : "personne"} déjà là`;
}
/** « Gratuit » ou « Participation : 3 € » (« 3,50 € » avec des centimes). */
function feeLabel(participationEur) {
	if (participationEur === null || participationEur === void 0 || !(participationEur > 0)) return "Gratuit";
	return `Participation : ${Number.isInteger(participationEur) ? String(participationEur) : participationEur.toFixed(2).replace(".", ",")} €`;
}
var DAY_FORMAT = new Intl.DateTimeFormat("fr-FR", {
	weekday: "long",
	day: "numeric",
	month: "long",
	timeZone: "Europe/Paris"
});
var HOUR_FORMAT = new Intl.DateTimeFormat("fr-FR", {
	hour: "numeric",
	minute: "2-digit",
	hour12: false,
	timeZone: "Europe/Paris"
});
/** « Samedi 12 décembre, 18 h » ou « Samedi 12 décembre, 18 h 30 », à l'heure de Paris. */
function outingDateLabel(startsAt) {
	const date = new Date(startsAt);
	if (Number.isNaN(date.getTime())) return "";
	const day = DAY_FORMAT.format(date);
	const parts = HOUR_FORMAT.formatToParts(date);
	const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
	const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
	const time = minute === "00" ? `${hour} h` : `${hour} h ${minute}`;
	return `${day.charAt(0).toUpperCase()}${day.slice(1)}, ${time}`;
}
/** Lieu affiché sur la fiche : jamais une adresse de domicile. */
function outingPlaceLine(outing) {
	const label = outing.place_label.trim();
	if (outing.place_kind === "online") return "En ligne";
	if (outing.place_kind === "home") {
		const where = label || outing.city;
		return outing.organizer_first_name ? `${where}, chez ${outing.organizer_first_name}` : where;
	}
	return label && outing.city && !label.toLowerCase().includes(outing.city.toLowerCase()) ? `${label}, ${outing.city}` : label || outing.city;
}
function settingLabel(setting) {
	if (setting === "indoor") return "En intérieur";
	if (setting === "outdoor") return "En extérieur";
	return null;
}
var EMPTY_OUTING_DRAFT = {
	title: "",
	description: "",
	category: "",
	activity: "",
	activityNote: "",
	date: "",
	time: "",
	placeKind: "",
	placeLabel: "",
	city: "",
	postalCode: "",
	setting: "",
	capacity: 4,
	reserved: 1,
	free: true,
	fee: "",
	agendaConsent: false
};
/** Montant saisi (« 3 », « 3,50 ») lu en euros, ou null. */
function parseFee(input) {
	const value = Number(input.trim().replace(",", "."));
	if (!Number.isFinite(value) || value <= 0) return null;
	return Math.round(value * 100) / 100;
}
/** Jour et heure saisis, lus à l'heure de l'appareil. */
function draftStartsAt(draft) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || !/^\d{2}:\d{2}$/.test(draft.time)) return null;
	const [y, m, d] = draft.date.split("-").map(Number);
	const [hh, mm] = draft.time.split(":").map(Number);
	const date = new Date(y, m - 1, d, hh, mm, 0, 0);
	return Number.isNaN(date.getTime()) ? null : date;
}
/** Ce qui manque avant de publier, un message affirmatif par champ. */
function outingDraftErrors(draft, now = /* @__PURE__ */ new Date()) {
	const errors = {};
	const title = draft.title.trim();
	if (title.length < 4) errors.title = "Donnez un titre à votre sortie.";
	else if (title.length > 80) errors.title = `Gardez un titre de 80 caractères au plus.`;
	if (draft.description.length > 1500) errors.description = `Gardez un texte de ${OUTING_DESCRIPTION_MAX} caractères au plus.`;
	if (!draft.category) errors.category = "Choisissez une activité.";
	if (draft.activity === "autre") {
		const note = draft.activityNote.trim();
		if (note.length < 2) errors.activity = "Précisez l'activité en quelques mots.";
		else if (note.length > 40) errors.activity = `Gardez 40 caractères au plus.`;
	}
	if (!draft.date) errors.date = "Choisissez un jour.";
	if (!draft.time) errors.time = "Choisissez une heure.";
	const startsAt = draftStartsAt(draft);
	if (draft.date && draft.time && (!startsAt || startsAt.getTime() <= now.getTime())) errors.date = "Choisissez un jour à venir.";
	if (!draft.placeKind) errors.placeKind = "Choisissez un lieu.";
	if (draft.placeKind === "public" && draft.placeLabel.trim().length < 2) errors.placeLabel = "Indiquez le lieu du rendez-vous.";
	if (draft.placeKind && draft.placeKind !== "online" && draft.city.trim().length < 2) errors.city = "Indiquez la commune.";
	if (!Number.isInteger(draft.capacity) || draft.capacity < 2 || draft.capacity > 20) errors.capacity = `Choisissez entre 2 et 20 places.`;
	else if (!Number.isInteger(draft.reserved) || draft.reserved < 1 || draft.reserved >= draft.capacity) errors.capacity = "Gardez au moins une place à prendre.";
	if (!draft.free) {
		const fee = parseFee(draft.fee);
		if (fee === null) errors.fee = "Indiquez le montant par personne.";
		else if (fee > 200) errors.fee = `Gardez une participation de 200 € au plus.`;
	}
	return errors;
}
/** Ligne à insérer dans public.outings. */
function outingInsertFromDraft(draft, organizerId) {
	const startsAt = draftStartsAt(draft);
	if (!startsAt || !draft.category || !draft.placeKind) throw new Error("outing_draft_incomplete");
	return {
		organizer_id: organizerId,
		title: draft.title.trim().replace(/\s+/g, " "),
		description: draft.description.trim(),
		category: draft.category,
		activity: draft.activity && activitiesForCategory(draft.category).includes(draft.activity) ? draft.activity : null,
		activity_note: draft.activity === "autre" ? draft.activityNote.trim().replace(/\s+/g, " ") : null,
		starts_at: startsAt.toISOString(),
		place_kind: draft.placeKind,
		place_label: draft.placeKind === "online" ? "" : draft.placeLabel.trim(),
		city: draft.placeKind === "online" ? "" : draft.city.trim(),
		postal_code: draft.placeKind === "online" ? "" : draft.postalCode.trim(),
		setting: draft.placeKind === "online" ? null : draft.setting || null,
		capacity: draft.capacity,
		reserved: draft.reserved,
		participation_eur: draft.free ? null : parseFee(draft.fee),
		agenda_consent: draft.agendaConsent
	};
}
var pad = (n) => String(n).padStart(2, "0");
/**
* Lot SORT2 : brouillon repris d'une sortie existante. « Modifier » garde le
* jour et l'heure, « Reproposer » les laisse à choisir.
*/
function draftFromOuting(outing, opts) {
	const start = new Date(outing.starts_at);
	const validDate = opts.keepDate && !Number.isNaN(start.getTime());
	return {
		title: outing.title,
		description: outing.description,
		category: outing.category,
		activity: outing.activity ?? "",
		activityNote: outing.activity_note ?? "",
		date: validDate ? `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}` : "",
		time: validDate ? `${pad(start.getHours())}:${pad(start.getMinutes())}` : "",
		placeKind: outing.place_kind,
		placeLabel: outing.place_label,
		city: outing.city,
		postalCode: outing.postal_code,
		setting: outing.setting ?? "",
		capacity: outing.capacity,
		reserved: outing.reserved,
		free: outing.participation_eur === null,
		fee: outing.participation_eur === null ? "" : String(outing.participation_eur).replace(".", ","),
		agendaConsent: false
	};
}
/** Champs qu'un organisateur modifie sur une sortie publiée (l'accord d'agenda reste celui de la publication). */
function outingUpdateFromDraft(draft) {
	const { organizer_id: _organizer, agenda_consent: _agenda, ...row } = outingInsertFromDraft(draft, "");
	return row;
}
/** Places déjà prises par des inscrits : le total ne descend jamais dessous. */
function minCapacityForEdit(outing, reserved) {
	const attendees = Math.max(0, outing.taken - outing.reserved);
	return Math.max(2, reserved + Math.max(attendees, 1));
}
var SHARE_SOURCE_VALUE = "proche";
function outingPath(slug) {
	return `/sorties/${slug}`;
}
function outingShareUrl(slug, origin) {
	return `${origin.replace(/\/$/, "")}${outingPath(slug)}?via=${SHARE_SOURCE_VALUE}`;
}
function joinSourceFromSearch(search) {
	const via = new URLSearchParams(search).get("via");
	if (via === "proche") return "lien";
	if (via === "alerte") return "alerte";
	if (via === "garde") return "garde";
	return "site";
}
/** Texte prêt à envoyer à ses proches. */
function outingShareText(outing) {
	const left = placesLeft(outing);
	const places = left > 1 ? `il reste ${left} places` : "il reste une place";
	return `${outing.title}, ${outingDateLabel(outing.starts_at).toLowerCase()} : ${places}. Vous venez ?`;
}
/** Réponses de outing_join traduites pour le membre. */
var JOIN_REFUSAL = {
	full: "Cette sortie vient de se remplir. D'autres sorties vous attendent près de chez vous.",
	cancelled: "Cette sortie est annulée.",
	past: "Cette sortie a déjà eu lieu.",
	removed: "Votre place a été libérée par l'organisateur.",
	organizer: "Vous organisez cette sortie, votre place est déjà comptée.",
	not_found: "Cette sortie est indisponible pour le moment.",
	auth: "Connectez-vous pour prendre une place."
};
/** Lot SORT4 : distances de l'alerte « nouvelle sortie » (décision du 11/11/2026). */
var OUTING_ALERT_RADII = [
	{
		value: "quartier",
		label: "Mon quartier"
	},
	{
		value: "5",
		label: "5 km"
	},
	{
		value: "15",
		label: "15 km"
	}
];
var OUTING_ALERT_COPY = {
	title: "Sorties",
	subtitle: "Belote, balade, vélo, atelier",
	switchLabel: "Alertes sorties",
	distance: "Distance",
	quartierHelp: (postalCode) => postalCode ? `Mon quartier : les sorties qui portent votre code postal (${postalCode}).` : "Mon quartier : les sorties qui portent votre code postal.",
	rhythm: "Un email à la publication d'une sortie, un par semaine au plus.",
	saved: "Réglage enregistré",
	failed: "L'enregistrement a échoué. Réessayez dans un instant.",
	askTitle: "Arrêter les alertes sorties ?",
	askButton: "Arrêter les alertes sorties",
	stopTitle: "C'est fait",
	stopBody: "Les alertes sorties sont arrêtées.",
	stopKept: "Vos autres emails restent tels que vous les avez réglés : alertes de gardes, coups de main, messages.",
	resume: "Réactiver les alertes sorties",
	resumedTitle: "Alertes sorties réactivées",
	resumedBody: "Vous recevez de nouveau les sorties publiées près de chez vous.",
	settingsLink: "Régler toutes mes alertes",
	invalid: "Ce lien a expiré. Réglez vos alertes depuis votre compte."
};
var OUTING_COPY = {
	tabs: {
		entraide: "Entraide",
		sorties: "Sorties",
		projets: "Chantiers",
		questions: "Questions"
	},
	hubTitle: "Entraide & sorties",
	sortiesTitle: "Sorties près de chez vous",
	/** Lot ENT-MOB1 : phrase de l'onglet sous 768 px. */
	sortiesIntroShort: "Une belote, une balade : proposez un moment, les membres proches s'inscrivent.",
	sortiesIntro: "Proposez un moment à partager : une belote, une balade, une randonnée. Vous fixez le jour, le lieu et le nombre de places, les membres proches s'inscrivent.",
	propose: "Proposer une sortie",
	join: "Je viens",
	leave: "Libérer ma place",
	write: "Écrire",
	going: "Votre place est réservée",
	how: "Vous dites « Je viens », votre place est réservée. L'organisateur vous donne le rendez-vous par message, en personne ou en ligne. Un empêchement ? « Libérer ma place » la rend aux gens du coin.",
	emptyTitle: (city) => city ? `La première sortie à ${city}, c'est la vôtre` : "La première sortie près de chez vous, c'est la vôtre",
	emptyBody: "Une balade, une belote, un café au marché : vous fixez le jour et le nombre de places. Vous recevez un lien à envoyer à vos proches.",
	formIntro: "Choisissez l'activité, le jour, le lieu et le nombre de places. Vous recevez un lien à envoyer à vos proches, et chaque « Je viens » prend une place.",
	placeHome: "La fiche affiche votre quartier, et vous donnez l'adresse par message aux inscrits.",
	feeHelp: "Gratuit, ou un montant par personne pour partager les frais (location, boissons, essence). Chacun règle sur place.",
	rules: "Une sortie réunit des adultes autour d'un moment partagé. Les ventes, les prestations payées et la garde d'enfants ont leur place ailleurs.",
	agenda: "J'accepte que Guardiens relaie cette sortie sur des agendas locaux gratuits.",
	published: "Votre sortie est en ligne.",
	updated: "Votre sortie est à jour.",
	edit: "Modifier",
	editTitle: "Modifier ma sortie",
	editIntro: "Un changement de jour, d'heure ou de lieu est signalé aux inscrits dans leur cloche.",
	repropose: "Reproposer cette sortie",
	reproposeIntro: "Tout est repris de votre sortie précédente : choisissez le nouveau jour.",
	capacityFloor: "Des inscrits comptent sur leur place : gardez un total au moins égal aux places prises.",
	shareTitle: "Le lien à envoyer à vos proches",
	shareBody: "Vos proches voient la fiche sans compte. Un compte gratuit suffit pour prendre une place.",
	guest: "Un compte gratuit suffit pour prendre une place : prénom, email, code postal."
};
//#endregion
export { outingState as C, settingLabel as D, placesLine as E, takenLine as O, outingShareUrl as S, outingUpdateFromDraft as T, outingDraftErrors as _, OUTING_ALERT_RADII as a, outingPlaceLine as b, OUTING_DESCRIPTION_MAX as c, draftFromOuting as d, feeLabel as f, outingDateLabel as g, outingCategory as h, OUTING_ALERT_COPY as i, OUTING_PLACE_KINDS as l, minCapacityForEdit as m, JOIN_REFUSAL as n, OUTING_CATEGORIES as o, joinSourceFromSearch as p, OUTING_ACTIVITY_LABELS as r, OUTING_COPY as s, EMPTY_OUTING_DRAFT as t, activitiesForCategory as u, outingInsertFromDraft as v, outingTagLabel as w, outingShareText as x, outingPath as y };
