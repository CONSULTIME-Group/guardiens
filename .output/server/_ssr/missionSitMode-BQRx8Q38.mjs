//#region node_modules/.nitro/vite/services/ssr/assets/missionSitMode-BQRx8Q38.js
var SIT_MODE_QUESTION_TITLE = "Comment ça se passe ?";
var SIT_MODE_OPTIONS = [
	{
		value: "at_home",
		label: "Quelqu'un s'installe chez moi pendant mon absence"
	},
	{
		value: "visits",
		label: "Quelqu'un passe chez moi"
	},
	{
		value: "at_helper",
		label: "Mon animal va chez la personne"
	}
];
/** Lot E9 : ce qui est repris dans l'annonce, dit seulement quand c'est vrai. */
function sitPrefillNote(hasDates) {
	return hasDates ? "Votre texte et vos dates sont repris." : "Votre texte est repris.";
}
var isMissionSitMode = (value) => value === "at_home" || value === "visits" || value === "at_helper";
/** Ligne d'affichage du déroulement, fiche et email. */
function sitModeLine(mode, firstName) {
	const first = (firstName || "").trim();
	switch (mode) {
		case "at_home": return first ? `Présence chez ${first} pendant son absence` : "Présence chez vous pendant votre absence";
		case "visits": return first ? `Passages chez ${first}` : "Passages chez vous";
		case "at_helper": return "L'animal vient chez vous";
	}
}
/**
* Lot E9 (11/10/2026) : la question « Comment ça se passe ? » s'ouvre pour
* tout besoin qui parle d'animaux, en plus des gardes de plusieurs jours.
* Décision de Jérémie : on propose la garde quand quelqu'un s'installe chez
* la personne ; un animal gardé chez la personne qui aide, ou des passages,
* restent un coup de main.
*/
function shouldAskSitMode(args) {
	if (args.missionType !== "besoin") return false;
	return args.multiDay || args.titleCategory === "animals" || args.sitLike;
}
/**
* Lot E9 : les dates d'un besoin (?debut=&fin=) s'appliquent à l'annonce
* quand le texte repris du besoin est toujours à l'écran (aucun brouillon
* repris entre-temps) et qu'aucune date n'est déjà posée.
*/
function shouldApplyMissionDates(args) {
	if (args.prefillTitle === null) return false;
	if (args.remoteDraftResumed || args.localDraftRestored) return false;
	if (args.title !== args.prefillTitle) return false;
	return !args.startDate && !args.endDate;
}
/** Signal de modération « ressemble à une garde » : seulement si quelqu'un s'installe chez la personne. */
function reportsSitLike(sitLike, mode) {
	return sitLike && (!mode || mode === "at_home");
}
/** Adresse de l'annonce de garde préremplie (paramètres lus par CreateSit : debut, fin). */
function sitCreateUrl(dateNeeded, endDate) {
	const params = new URLSearchParams();
	const day = (value) => value ? value.slice(0, 10) : "";
	if (day(dateNeeded)) params.set("debut", day(dateNeeded));
	if (day(endDate)) params.set("fin", day(endDate));
	const qs = params.toString();
	return `/sits/create${qs ? `?${qs}` : ""}`;
}
//#endregion
export { shouldApplyMissionDates as a, sitModeLine as c, reportsSitLike as i, sitPrefillNote as l, SIT_MODE_QUESTION_TITLE as n, shouldAskSitMode as o, isMissionSitMode as r, sitCreateUrl as s, SIT_MODE_OPTIONS as t };
