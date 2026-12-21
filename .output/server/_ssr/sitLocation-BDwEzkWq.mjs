//#region node_modules/.nitro/vite/services/ssr/assets/sitLocation-BDwEzkWq.js
var clean = (v) => {
	if (typeof v !== "string") return "";
	const t = v.trim();
	return t && t.toLowerCase() !== "null" && t.toLowerCase() !== "undefined" ? t : "";
};
/** Commune réelle (annonce puis profil), chaîne vide si aucune. */
var sitCommune = (i) => clean(i.sitCity) || clean(i.ownerCity);
var sitLocationLabel = (i) => {
	const commune = sitCommune(i);
	if (commune) return commune;
	const postal = clean(i.postalCode);
	const dept = clean(i.departementName);
	if (postal && dept) return `${postal}, ${dept}`;
	return postal || dept || "Commune à préciser";
};
/** Code département déduit d'un code postal (97x et 98x sur trois chiffres). */
var deptCodeFromPostal = (postal) => {
	const p = clean(postal);
	if (!/^\d{5}$/.test(p)) return null;
	return p.startsWith("97") || p.startsWith("98") ? p.slice(0, 3) : p.slice(0, 2);
};
//#endregion
export { sitCommune as n, sitLocationLabel as r, deptCodeFromPostal as t };
