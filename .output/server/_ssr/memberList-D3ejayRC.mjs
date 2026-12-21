import { i as getDeptLabel } from "./departments-DVbRxmXx.mjs";
import { i as homeDepartmentCodeFromPostal, t as OVERSEAS_NAMES } from "./homeListingPlace-Bnl3GsTD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/memberList-D3ejayRC.js
var DEFAULT_MEMBER_STATUS_FILTER = "current";
var MEMBER_STATUS_FILTERS = [
	{
		value: "current",
		label: "Actifs et suspendus"
	},
	{
		value: "active",
		label: "Actifs"
	},
	{
		value: "suspended",
		label: "Suspendus"
	},
	{
		value: "deleted",
		label: "Supprimés"
	},
	{
		value: "all",
		label: "Tous les comptes"
	}
];
/** Statut vide = actif, comme partout dans l'admin. */
var MEMBER_STATUS_OR = {
	current: "account_status.is.null,account_status.neq.deleted",
	active: "account_status.eq.active,account_status.is.null"
};
function applyMemberStatusFilter(query, filter) {
	const or = MEMBER_STATUS_OR[filter];
	if (or) return query.or(or);
	if (filter === "suspended" || filter === "deleted") return query.eq("account_status", filter);
	return query;
}
/** Collectivités d'outre-mer proposées dans le filtre Département. */
var ADMIN_EXTRA_DEPT_NAMES = { ...OVERSEAS_NAMES };
/** Département d'un code postal, collectivités d'outre-mer comprises (987 Polynésie, 988 Nouvelle-Calédonie). */
/** Lot PAYS1 : pays où un code postal donne un département (France et outre-mer). */
var FRENCH_COUNTRY_CODES = [
	"FR",
	"GP",
	"MQ",
	"GF",
	"RE",
	"YT",
	"PM",
	"BL",
	"MF",
	"WF",
	"PF",
	"NC"
];
/**
* Département lu sur le code postal, pour un membre de France ou d'outre-mer
* seulement (lot PAYS1 : « 05540 » à Hastière, Belgique, s'affichait
* Alpes-de-Haute-Provence). Pays vide = France.
*/
function adminDeptLabel(postalCode, country) {
	const c = (country || "FR").toUpperCase();
	if (!FRENCH_COUNTRY_CODES.includes(c)) return "·";
	const label = getDeptLabel(postalCode ?? null);
	if (label !== "-") return label;
	const code = homeDepartmentCodeFromPostal(postalCode);
	if (code && OVERSEAS_NAMES[code]) return `${code} ${OVERSEAS_NAMES[code]}`;
	return "·";
}
//#endregion
export { adminDeptLabel as a, MEMBER_STATUS_FILTERS as i, DEFAULT_MEMBER_STATUS_FILTER as n, applyMemberStatusFilter as o, FRENCH_COUNTRY_CODES as r, ADMIN_EXTRA_DEPT_NAMES as t };
