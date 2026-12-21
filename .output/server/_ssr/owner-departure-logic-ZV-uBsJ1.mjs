//#region node_modules/.nitro/vite/services/ssr/assets/owner-departure-logic-ZV-uBsJ1.js
/**
* Logique pure du nurturing propriétaire v2, « Vous partez quand ? » (lot N4).
* Aucune dépendance : partagée entre les fonctions serveur, le client et les
* tests Vitest.
*/
var DEPARTURE_PERIODS = [
	"noel",
	"hiver",
	"printemps",
	"ete",
	"plus_tard"
];
var isDeparturePeriod = (v) => typeof v === "string" && DEPARTURE_PERIODS.includes(v);
/** Libellés des cinq boutons, dans l'ordre. */
var PERIOD_BUTTONS = [
	{
		period: "noel",
		label: "Pour Noël"
	},
	{
		period: "hiver",
		label: "Cet hiver"
	},
	{
		period: "printemps",
		label: "Au printemps"
	},
	{
		period: "ete",
		label: "Cet été"
	},
	{
		period: "plus_tard",
		label: "Je verrai plus tard"
	}
];
/** Titre « C'est noté : … » */
var PERIOD_NOTED = {
	noel: "Noël",
	hiver: "cet hiver",
	printemps: "au printemps",
	ete: "cet été"
};
/** « Votre annonce de … » */
var PERIOD_OF = {
	noel: "Noël",
	hiver: "cet hiver",
	printemps: "printemps",
	ete: "cet été"
};
/**
* Dates préremplies. Seules les dates de Noël sont fixées par la demande
* (19/12/2026 au 03/01/2027) : les autres périodes ouvrent la création sans
* date plutôt qu'avec des dates inventées.
*/
var PERIOD_PREFILL = { noel: {
	debut: "2026-12-19",
	fin: "2027-01-03"
} };
function finishUrl(period) {
	const qs = new URLSearchParams({
		express: "1",
		periode: period
	});
	const pre = PERIOD_PREFILL[period];
	if (pre) {
		qs.set("debut", pre.debut);
		qs.set("fin", pre.fin);
	}
	return `/sits/create?${qs.toString()}`;
}
/**
* Noms seuls, jamais de genre deviné (lot N5) : « Mila », « Mila et Rex »,
* « Mila, Rex et Nala ». Sans nom : « Vos animaux ».
*/
/** Première lettre du nom d'un animal en majuscule, affichage seulement (« resa » devient « Resa »). */
function capitalizePetName(name) {
	const n = (name ?? "").trim();
	return n ? n.charAt(0).toLocaleUpperCase("fr-FR") + n.slice(1) : "";
}
function petLabel(pets) {
	const names = pets.map((p) => capitalizePetName(p.name)).filter(Boolean);
	if (names.length === 0) return "Vos animaux";
	if (names.length === 1) return names[0];
	return `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}
/** Cinq éléments de 20 % : commune, logement, animaux, photo, dates. */
function computeReadiness(i) {
	const city = (i.city ?? "").trim();
	const today = i.today ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const hasCommune = !!city && typeof i.latitude === "number";
	const hasPets = i.pets.length > 0;
	const items = [
		{
			key: "commune",
			done: hasCommune,
			label: hasCommune ? `Votre commune, ${city}` : "Votre commune"
		},
		{
			key: "logement",
			done: i.hasProperty,
			label: i.hasProperty ? city ? `Votre maison à ${city}` : "Votre maison" : "Votre maison"
		},
		{
			key: "animaux",
			done: hasPets || i.hasProperty,
			label: hasPets ? petLabel(i.pets) : i.hasProperty ? "Une maison à garder" : "Vos animaux"
		},
		{
			key: "photo",
			done: i.galleryPhotoCount + i.propertyPhotoCount > 0,
			label: "Une photo de chez vous"
		},
		{
			key: "dates",
			done: i.draftStartDates.some((d) => !!d && d >= today),
			label: "Vos dates"
		}
	];
	return {
		percent: items.filter((x) => x.done).length * 20,
		items,
		todo: items.filter((x) => !x.done)
	};
}
var lowerFirst = (s) => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
/** « une photo de chez vous et vos dates », au plus deux, sinon « quelques détails ». */
function remainingPhrase(todo) {
	if (todo.length === 0) return "";
	if (todo.length === 1) return lowerFirst(todo[0].label);
	if (todo.length === 2) return `${lowerFirst(todo[0].label)} et ${lowerFirst(todo[1].label)}`;
	return "quelques détails";
}
/** « Il reste vos dates. », « Il reste une photo de chez vous et vos dates. », vide si tout est prêt. */
function remainingSentence(todo) {
	const p = remainingPhrase(todo);
	return p ? `Il reste ${p}.` : "";
}
//#endregion
export { computeReadiness as a, remainingSentence as c, capitalizePetName as i, PERIOD_NOTED as n, finishUrl as o, PERIOD_OF as r, isDeparturePeriod as s, PERIOD_BUTTONS as t };
