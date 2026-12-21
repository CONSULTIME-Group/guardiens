import { r as haversineDistance } from "./geocode--nw7k58q.mjs";
import { r as effectiveSearchRadius } from "./search-radius-DHZ6kSIs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/travelZones-0zOOsyxn.js
/**
* Mobilité géographique des gardiens (lot 2).
*
* Jetons stockés dans sitter_profiles.travel_zones (contrôle SQL
* valid_travel_zones) :
*   local                 près de chez moi, dans le rayon déclaré
*   region:FR-XXX         une région française (ISO 3166-2)
*   country:XX            un pays entier (ISO 3166-1 alpha-2), le sien inclus
*   continent:AF|AS|EU|NA|OC|SA
*   world                 le monde entier
* NULL = non renseignée : jamais présentée comme une mobilité.
* Les zones se combinent en OU.
*/
var CONTINENT_LABELS = {
	EU: "Europe",
	NA: "Amérique du Nord",
	SA: "Amérique du Sud",
	AF: "Afrique",
	AS: "Asie",
	OC: "Océanie"
};
/** Pays vers continent (ISO). Amérique centrale et Caraïbes rattachées à l'Amérique du Nord. */
var CONTINENT_OF = {};
var add = (c, codes) => codes.split(" ").forEach((k) => {
	CONTINENT_OF[k] = c;
});
add("EU", "AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM UA VA XK");
add("NA", "AG AI AW BB BL BM BQ BS BZ CA CR CU CW DM DO GD GL GP GT HN HT JM KN KY LC MF MQ MS MX NI PA PM PR SV SX TC TT US VC VG VI");
add("SA", "AR BO BR CL CO EC FK GF GY PE PY SR UY VE");
add("AF", "AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL SN SO SS ST SZ TD TG TN TZ UG YT ZA ZM ZW");
add("AS", "AE AF AM AZ BD BH BN BT CN GE HK ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE");
add("OC", "AS AU CK FJ FM GU KI MH MP NC NF NR NU NZ PF PG PN PW SB TK TO TV VU WF WS");
/** Tous les pays connus (ISO), pour les listes de choix. */
var KNOWN_COUNTRY_CODES = Object.keys(CONTINENT_OF);
function continentOf(country) {
	if (!country) return null;
	return CONTINENT_OF[country.trim().toUpperCase()] ?? null;
}
/** Régions de France métropolitaine (codes ISO 3166-2 sans préfixe). */
var FR_REGION_CODES = [
	"ARA",
	"BFC",
	"BRE",
	"CVL",
	"COR",
	"GES",
	"HDF",
	"IDF",
	"NOR",
	"NAQ",
	"OCC",
	"PDL",
	"PAC"
];
/** Libellés affichés. Règle éditoriale : le nom officiel ARA n'est jamais affiché. */
var FR_REGION_LABELS = {
	ARA: "Lyon, Grenoble, Clermont-Ferrand et Alpes du Nord",
	BFC: "Bourgogne-Franche-Comté",
	BRE: "Bretagne",
	CVL: "Centre-Val de Loire",
	COR: "Corse",
	GES: "Grand Est",
	HDF: "Hauts-de-France",
	IDF: "Île-de-France",
	NOR: "Normandie",
	NAQ: "Nouvelle-Aquitaine",
	OCC: "Occitanie",
	PDL: "Pays de la Loire",
	PAC: "Provence-Alpes-Côte d'Azur"
};
var TOKEN_RE = /^(local|world|country:[A-Z]{2}|continent:(AF|AS|EU|NA|OC|SA)|region:FR-[A-Z]{3})$/;
/** Normalise une saisie : jetons valides, uniques, triés ; vide => null (non renseignée). */
function normalizeTravelZones(input) {
	if (!input) return null;
	const out = /* @__PURE__ */ new Set();
	for (const raw of input) {
		if (!raw) continue;
		let t = raw.trim();
		const [k, v] = t.split(":");
		if (v !== void 0) t = `${k.toLowerCase()}:${v.toUpperCase()}`;
		else t = t.toLowerCase();
		if (t.startsWith("region:FR-") && !FR_REGION_CODES.includes(t.slice(10))) continue;
		if (TOKEN_RE.test(t)) out.add(t);
	}
	if (out.size === 0) return null;
	return [...out].sort();
}
function countryName(code) {
	try {
		return new Intl.DisplayNames(["fr"], { type: "region" }).of(code) || code;
	} catch {
		return code;
	}
}
/** Libellés lisibles, dans l'ordre du plus proche au plus large. */
function travelZoneLabels(zones, homeCountry) {
	const z = normalizeTravelZones(zones);
	if (!z) return [];
	const order = (t) => t === "local" ? 0 : t.startsWith("region:") ? 1 : t.startsWith("country:") ? 2 : t.startsWith("continent:") ? 3 : 4;
	return [...z].sort((a, b) => order(a) - order(b) || a.localeCompare(b)).map((t) => {
		if (t === "local") return "Près de chez soi";
		if (t === "world") return "Le monde entier";
		const [k, v] = t.split(":");
		if (k === "region") return `Région ${FR_REGION_LABELS[v.slice(3)] ?? v}`;
		if (k === "continent") return CONTINENT_LABELS[v] ?? v;
		const name = countryName(v);
		return homeCountry && v === homeCountry.toUpperCase() ? `${name} entière` : name;
	});
}
/** Jetons qui couvrent une destination : monde, continent, pays, région. */
function destinationTokens(dest) {
	const c = dest.country.toUpperCase();
	const out = ["world", `country:${c}`];
	const cont = continentOf(c);
	if (cont) out.push(`continent:${cont}`);
	if (c === "FR" && dest.regionFr && FR_REGION_CODES.includes(dest.regionFr)) out.push(`region:FR-${dest.regionFr}`);
	return out;
}
/**
* « Peut venir ici » : ne lit que les zones DÉCLARÉES. NULL ou [] = jamais
* retenu (aucune mobilité inventée, aucun opt-in implicite par la résidence).
* world, continent, pays ou région déclarés couvrent la destination. « local »
* seul : retenu uniquement avec une ville de destination, même pays, et
* position approximative dans le rayon ; sans ville, local ne couvre pas un
* pays entier.
*/
function canComeTo(s, dest) {
	const zones = normalizeTravelZones(s.travel_zones);
	if (!zones || zones.length === 0) return false;
	const tokens = new Set(destinationTokens(dest));
	if (zones.some((z) => tokens.has(z))) return true;
	if (!zones.includes("local")) return false;
	if ((s.country ?? "").toUpperCase() !== dest.country.toUpperCase()) return false;
	if (!dest.center) return false;
	const lat = s.profile?.latitude_approx, lng = s.profile?.longitude_approx;
	if (typeof lat !== "number" || typeof lng !== "number") return false;
	return haversineDistance(dest.center.lat, dest.center.lng, lat, lng) <= effectiveSearchRadius(s.geographic_radius ?? null);
}
//#endregion
export { countryName as a, travelZoneLabels as c, canComeTo as i, FR_REGION_LABELS as n, destinationTokens as o, KNOWN_COUNTRY_CODES as r, normalizeTravelZones as s, CONTINENT_LABELS as t };
