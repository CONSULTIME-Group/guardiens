import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { o as toEnvKeys, t as ENVIRONMENTS } from "./environments-DF4QaIEu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sitStory-BDsuGKyS.js
/**
* Lot DEP4 (16/12/2026) : « Racontez la journée », juste après la publication
* d'une annonce (maquettes v10d du canevas, audit
* claude/lots/audit-depot-annonce-16-decembre-2026.md sections 6 bis à 9).
*
* Toutes les réponses vont dans des champs qui existent : animaux (pets),
* annonce (sits.daily_routine, sits.environments), logement (properties.
* equipments, car_required) et profil propriétaire (owner_profiles.
* environments, handover_preference). Une question dont la réponse est déjà
* connue n'est pas reposée ; ce qui est connu s'affiche coché.
*/
var ALONE_CHOICES = [
	{
		value: "never",
		label: "Jamais"
	},
	{
		value: "2h",
		label: "2 h"
	},
	{
		value: "6h",
		label: "6 h"
	},
	{
		value: "all_day",
		label: "La journée"
	}
];
var WALK_CHOICES = [
	{
		value: "none",
		label: "Jardin seulement"
	},
	{
		value: "30min",
		label: "30 min"
	},
	{
		value: "1h",
		label: "1 h"
	},
	{
		value: "2h_plus",
		label: "2 h et plus"
	}
];
var ACTIVITY_CHOICES = [
	{
		value: "calm",
		label: "Calme"
	},
	{
		value: "moderate",
		label: "Modéré"
	},
	{
		value: "sportive",
		label: "Sportif"
	}
];
var CARE_CHOICES = [
	{
		value: "aucun",
		label: "Aucun"
	},
	{
		value: "traitement",
		label: "Un traitement"
	},
	{
		value: "regime",
		label: "Un régime"
	}
];
var MEAL_CHOICES = [
	"Le matin",
	"Matin et soir",
	"Trois fois",
	"À volonté"
];
var TASK_CHOICES = [
	"Arroser les plantes",
	"Relever le courrier",
	"Sortir les poubelles",
	"Ouvrir les volets",
	"Le potager"
];
/** Libellés de equipments déjà utilisés par le profil propriétaire (OwnerStepHousing). */
var PLACE_EQUIPMENTS = [
	"Jardin",
	"Terrasse",
	"Piscine",
	"Cheminée",
	"WiFi",
	"Parking"
];
/** Valeurs de owner_profiles.handover_preference déjà en base (66 profils au 16/12). */
var HANDOVER_CHOICES = [
	{
		value: "La veille avec nuit commune",
		label: "La veille, avec une nuit commune"
	},
	{
		value: "Le jour du départ",
		label: "Le jour du départ"
	},
	{
		value: "À distance, clés chez une personne de confiance ou boîte à clé",
		label: "À distance : personne de confiance ou boîte à clés"
	}
];
var CAR_CHOICES = [{
	value: true,
	label: "Une voiture est indispensable"
}, {
	value: false,
	label: "Tout se fait à pied ou en bus"
}];
/** Motifs du départ proposés dans l'annonce express (sits.absence_reason). */
var REASON_CHIPS = [
	{
		key: "vacances",
		label: "Vacances",
		sentence: "Nous partons en vacances."
	},
	{
		key: "fetes",
		label: "Fêtes en famille",
		sentence: "Nous passons les fêtes en famille."
	},
	{
		key: "travail",
		label: "Travail",
		sentence: "Nous partons pour le travail."
	},
	{
		key: "proche",
		label: "Un proche à aider",
		sentence: "Nous partons auprès d'un proche."
	},
	{
		key: "autre",
		label: "Autre",
		sentence: ""
	}
];
/** Vrai si la phrase du motif peut être remplacée par un choix (vide ou phrase proposée). */
function reasonIsReplaceable(current, proposed) {
	const t = current.trim();
	if (!t) return true;
	if (proposed.includes(t)) return true;
	return REASON_CHIPS.some((c) => c.sentence && c.sentence === t);
}
function planStory(i) {
	const routineFilled = (i.dailyRoutine ?? "").trim().length >= 40;
	const pets = i.pets.map((pet) => ({
		pet,
		alone: !i.pets.length ? false : !pet.alone_duration,
		walk: pet.species === "dog" && !pet.walk_duration,
		activity: !pet.activity_level,
		care: !(pet.medication ?? "").trim() && !(pet.special_needs ?? "").trim()
	}));
	const meals = !routineFilled && i.pets.length > 0;
	const environments = toEnvKeys(i.sitEnvironments).length === 0;
	const knownEnvironments = toEnvKeys(i.ownerEnvironments).length ? toEnvKeys(i.ownerEnvironments) : toEnvKeys([i.propertyEnvironment]);
	const knownEquipments = (i.equipments ?? []).filter((e) => PLACE_EQUIPMENTS.includes(e));
	const equipments = (i.equipments ?? []).length === 0;
	const car = !i.carAnswered;
	const tasks = !routineFilled;
	const handover = !(i.handover ?? "").trim();
	const animauxCount = pets.reduce((n, p) => n + Number(p.alone) + Number(p.walk) + Number(p.activity) + Number(p.care), 0) + Number(meals);
	const maisonCount = Number(environments) + Number(equipments) + Number(car);
	const gardeCount = Number(tasks) + Number(handover);
	const screens = [];
	if (animauxCount > 0) screens.push("animaux");
	if (maisonCount > 0) screens.push("maison");
	if (gardeCount > 0) screens.push("garde");
	return {
		pets,
		meals,
		environments,
		knownEnvironments,
		equipments,
		knownEquipments,
		car,
		tasks,
		handover,
		screens,
		count: animauxCount + maisonCount + gardeCount
	};
}
function emptyAnswers(plan) {
	return {
		pets: {},
		environments: plan.environments ? [...plan.knownEnvironments] : [],
		equipments: [...plan.knownEquipments],
		tasks: []
	};
}
/** Nombre de questions répondues (compteur du pied d'écran). */
function answeredCount(plan, a) {
	let n = 0;
	for (const q of plan.pets) {
		const p = a.pets[q.pet.id] ?? {};
		if (q.alone && p.alone) n++;
		if (q.walk && p.walk) n++;
		if (q.activity && p.activity) n++;
		if (q.care && p.care) n++;
	}
	if (plan.meals && a.meals) n++;
	const sameAsKnown = a.environments.length === plan.knownEnvironments.length && a.environments.every((k) => plan.knownEnvironments.includes(k));
	if (plan.environments && a.environments.length && !(plan.knownEnvironments.length && sameAsKnown)) n++;
	if (plan.equipments && a.equipments.length) n++;
	if (plan.car && a.car !== void 0) n++;
	if (plan.tasks && a.tasks.length) n++;
	if (plan.handover && a.handover) n++;
	return n;
}
var ALONE_TEXT = {
	never: "a toujours besoin de compagnie",
	"2h": "supporte la solitude deux heures au plus",
	"6h": "supporte la solitude jusqu'à six heures",
	all_day: "supporte la solitude toute la journée"
};
var WALK_TEXT = {
	none: "profite du jardin",
	"30min": "sort une demi-heure par jour",
	"1h": "sort une heure par jour",
	"2h_plus": "sort deux heures et plus par jour"
};
var ACTIVITY_TEXT = {
	calm: "tempérament calme",
	moderate: "tempérament modéré",
	sportive: "tempérament sportif"
};
var MEAL_TEXT = {
	"Le matin": "Repas le matin.",
	"Matin et soir": "Repas matin et soir.",
	"Trois fois": "Trois repas par jour.",
	"À volonté": "Croquettes à volonté."
};
var lowerFirst = (s) => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
var joinFr = (items) => items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`;
/**
* Phrase de sits.daily_routine (« Ce que les gardiens liront ») : seuls les
* faits choisis, au présent, sans formule de remplissage.
*/
function composeRoutine(plan, a) {
	const parts = [];
	for (const q of plan.pets) {
		const p = a.pets[q.pet.id] ?? {};
		const name = formatFirstName(q.pet.name) || "L'animal";
		const bits = [];
		if (p.alone) bits.push(ALONE_TEXT[p.alone]);
		if (p.walk) bits.push(WALK_TEXT[p.walk]);
		let sentence = bits.length ? `${name} ${joinFr(bits)}` : "";
		if (p.activity) sentence = sentence ? `${sentence}, ${ACTIVITY_TEXT[p.activity]}` : `${name}, ${ACTIVITY_TEXT[p.activity]}`;
		if (p.care === "traitement" || p.care === "regime") {
			const note = (p.careNote ?? "").trim().replace(/[.!]+$/, "");
			const care = note ? lowerFirst(note) : p.care === "traitement" ? "un traitement à donner" : "un régime à suivre";
			sentence = sentence ? `${sentence} ; ${care}` : `${name} : ${care}`;
		}
		if (sentence) parts.push(`${sentence}.`);
	}
	if (a.meals && MEAL_TEXT[a.meals]) parts.push(MEAL_TEXT[a.meals]);
	if (a.tasks.length) parts.push(`Pendant la garde : ${joinFr(a.tasks.map(lowerFirst))}.`);
	if (a.handover) {
		const h = HANDOVER_CHOICES.find((c) => c.value === a.handover);
		if (h) parts.push(`Remise des clés : ${lowerFirst(h.label)}.`);
	}
	return parts.join(" ");
}
/** Phrase de la maison pour l'aperçu (sans écriture : la fiche lit les champs). */
function composeHouseLine(a) {
	const envs = a.environments.map((k) => ENVIRONMENTS.find((e) => e.key === k)?.label ?? k);
	const bits = [];
	if (envs.length) bits.push(joinFr(envs.map(lowerFirst)));
	if (a.equipments.length) bits.push(`avec ${joinFr(a.equipments.map((e) => e === "WiFi" ? "WiFi" : lowerFirst(e)))}`);
	let line = bits.join(", ");
	if (a.car === true) line = line ? `${line}. Une voiture est indispensable` : "Une voiture est indispensable";
	if (a.car === false) line = line ? `${line}. Tout se fait à pied ou en bus` : "Tout se fait à pied ou en bus";
	return line ? `La maison : ${line}.` : "";
}
/** Ligne du compteur : « 1 réponse ajoutée », « 3 réponses ajoutées ». */
function answeredLine(n) {
	return n > 1 ? `${n} réponses ajoutées` : `${n} réponse ajoutée`;
}
//#endregion
export { reasonIsReplaceable as _, HANDOVER_CHOICES as a, REASON_CHIPS as c, answeredCount as d, answeredLine as f, planStory as g, emptyAnswers as h, CAR_CHOICES as i, TASK_CHOICES as l, composeRoutine as m, ALONE_CHOICES as n, MEAL_CHOICES as o, composeHouseLine as p, CARE_CHOICES as r, PLACE_EQUIPMENTS as s, ACTIVITY_CHOICES as t, WALK_CHOICES as u };
