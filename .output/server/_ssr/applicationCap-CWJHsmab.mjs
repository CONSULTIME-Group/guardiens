//#region node_modules/.nitro/vite/services/ssr/assets/applicationCap-CWJHsmab.js
/** Paliers proposés au propriétaire pour relever son plafond, sans champ libre. */
var MAX_APPLICATION_STEPS = [
	10,
	15,
	20,
	30
];
/** Candidatures qui occupent une place, les refusées et annulées n'en occupent pas. */
function countOpenApplications(applications) {
	return (applications || []).filter((a) => a.status !== "rejected" && a.status !== "cancelled").length;
}
/** Vrai quand le plafond défini par le propriétaire est atteint. */
function isCapReached(maxApplications, openApplications) {
	if (!maxApplications) return false;
	return openApplications >= maxApplications;
}
/** Prochain palier strictement supérieur au plafond courant, null si déjà au sommet. */
function nextCapSteps(current) {
	const base = current ?? 10;
	return MAX_APPLICATION_STEPS.filter((s) => s > base);
}
/** Valeur saisie ramenée dans les bornes du réglage, null pour « sans plafond ». */
function clampMaxApplications(value) {
	if (value === null || value === void 0 || Number.isNaN(value)) return null;
	return Math.max(1, Math.min(50, Math.round(value)));
}
/**
* État de candidature d'une annonce vu par un gardien.
* - closed : le propriétaire a fermé les candidatures, ou l'annonce n'est plus publiée ;
* - full : annonce publiée et ouverte, plafond atteint (« Candidatures complètes ») ;
* - open : une candidature est possible.
*/
function applicationAvailability(input) {
	if (input.status && input.status !== "published") return "closed";
	if (input.acceptingApplications === false) return "closed";
	if (isCapReached(input.maxApplications, input.liveApplications)) return "full";
	return "open";
}
var SIT_FULL_NOTICE = {
	reason: "full",
	title: "Candidatures complètes",
	description: "Cette annonce a reçu toutes les candidatures prévues par le propriétaire. Elle reste visible, et d'autres gardes vous attendent dans la recherche."
};
var SIT_CLOSED_NOTICE = {
	reason: "closed",
	title: "Candidatures fermées",
	description: "Les candidatures de cette annonce sont closes. D'autres gardes vous attendent dans la recherche."
};
/**
* Traduit l'erreur SIT_CLOSED de trg_guard_application_sit_open en message
* lisible. Renvoie null pour toute autre erreur.
*/
function describeSitClosedError(message) {
	const text = String(message ?? "");
	if (!text.includes("SIT_CLOSED")) return null;
	if (text.includes("toutes les candidatures prévues")) return SIT_FULL_NOTICE;
	return SIT_CLOSED_NOTICE;
}
//#endregion
export { describeSitClosedError as a, countOpenApplications as i, applicationAvailability as n, isCapReached as o, clampMaxApplications as r, nextCapSteps as s, SIT_CLOSED_NOTICE as t };
