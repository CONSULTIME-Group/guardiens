import { t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/homeListingPlace-Bnl3GsTD.js
/**
* Libellé de localisation d'une carte d'annonce : « VILLE, DÉPARTEMENT ».
*
* Règles de repli, volontairement strictes :
* - département inconnu ou absent : la ville seule, jamais de virgule orpheline
* - ville absente : le département seul
* - les deux absents : chaîne vide, l'appelant choisit son propre repli
*
* Le nom de département vient de `departements.nom` (jamais `nom_region`,
* qui rend « Outre-mer » pour la Polynésie française).
*/
var formatCityDepartement = (city, departementName) => {
	const c = typeof city === "string" ? city.trim() : "";
	const d = typeof departementName === "string" ? departementName.trim() : "";
	if (c && d) return `${c}, ${d}`;
	return c || d || "";
};
/**
* Résout le nom de département depuis la table `departements` chargée en Map,
* en tolérant les codes numériques non normalisés (9 pour 09).
*/
var departementNameFromCode = (code, names) => {
	if (!code || !names) return null;
	const raw = String(code).trim();
	if (!raw) return null;
	return names.get(raw) ?? names.get(raw.padStart(2, "0")) ?? null;
};
/**
* Lot H2 : lieu affiché sur les cartes « En ce moment » de l'accueil.
*
* Règle (décision de Jérémie du 14/10/2026) : la commune puis le département,
* comme sur les cartes de /annonces (« Vialas, Lozère »). Hors de France, la
* commune puis le pays ou le territoire (« Punaauia, Polynésie française »).
* Le nom vient d'une table locale : aucune lecture réseau de plus sur l'accueil.
*/
/** Collectivités d'outre-mer absentes de DEPT_NAMES (codes 975 à 988). */
var OVERSEAS_NAMES = {
	"975": "Saint-Pierre-et-Miquelon",
	"977": "Saint-Barthélemy",
	"978": "Saint-Martin",
	"986": "Wallis-et-Futuna",
	"987": "Polynésie française",
	"988": "Nouvelle-Calédonie"
};
var homeDepartmentName = (code) => {
	if (!code) return null;
	const raw = String(code).trim().toUpperCase();
	if (!raw) return null;
	return DEPT_NAMES[raw] ?? DEPT_NAMES[raw.padStart(2, "0")] ?? OVERSEAS_NAMES[raw] ?? null;
};
/** Code département d'un code postal français, outre-mer compris (97x et 98x). */
var homeDepartmentCodeFromPostal = (postalCode) => {
	const cp = (postalCode ?? "").trim();
	if (!/^\d{5}$/.test(cp)) return null;
	if (cp.startsWith("97") || cp.startsWith("98")) return cp.slice(0, 3);
	if (cp.startsWith("20")) return Number(cp) <= 20190 ? "2A" : "2B";
	return cp.slice(0, 2);
};
/** Commune lisible : « VIALAS » devient « Vialas », « les Issambres » devient « Les Issambres ». */
var homeCityDisplay = (city) => {
	const c = (city ?? "").replace(/\s+/g, " ").trim();
	if (!c) return "";
	const letters = c.replace(/[^\p{L}]/gu, "");
	const base = letters.length > 1 && letters === letters.toLocaleUpperCase("fr") ? c.toLocaleLowerCase("fr").replace(/(^|[\s'’-])(\p{L})/gu, (_, sep, ch) => sep + ch.toLocaleUpperCase("fr")) : c;
	return base.charAt(0).toLocaleUpperCase("fr") + base.slice(1);
};
var countryName = (country) => {
	try {
		const name = new Intl.DisplayNames(["fr"], { type: "region" }).of(country);
		return name && name !== country ? name : null;
	} catch {
		return null;
	}
};
var includesName = (text, name) => text.toLocaleLowerCase("fr").includes(name.toLocaleLowerCase("fr"));
/**
* Lot LOC1 (08/12/2026) : département, territoire ou pays seul, même règle que
* homeListingPlace (« Polynésie française » pour 98716, « Morbihan » pour 56).
* Sert aux fiches d'annonce (« Pirae · Polynésie française »).
*/
var homeListingArea = ({ departementCode, postalCode, country }) => {
	const iso = (country ?? "FR").trim().toUpperCase() || "FR";
	return homeDepartmentName(departementCode || (iso === "FR" || iso === "PF" || iso === "NC" ? homeDepartmentCodeFromPostal(postalCode) : null)) ?? (iso !== "FR" ? countryName(iso) : null);
};
var homeListingPlace = ({ city, departementCode, postalCode, country }) => {
	const c = homeCityDisplay(city);
	const area = homeListingArea({
		departementCode,
		postalCode,
		country
	});
	if (area && c && includesName(c, area)) return c;
	return formatCityDepartement(c, area);
};
//#endregion
export { homeListingArea as a, homeDepartmentCodeFromPostal as i, departementNameFromCode as n, homeListingPlace as o, formatCityDepartement as r, OVERSEAS_NAMES as t };
