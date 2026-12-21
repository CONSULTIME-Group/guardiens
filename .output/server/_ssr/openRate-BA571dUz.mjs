//#region node_modules/.nitro/vite/services/ssr/assets/openRate-BA571dUz.js
/**
* Lot A10 : définition unique du taux d'ouverture dans l'admin.
* Taux d'ouverture = emails ouverts / emails livrés. Jamais sur les envoyés,
* jamais de repli silencieux sur un autre dénominateur.
*/
function openRate(opened, delivered) {
	if (!delivered || delivered <= 0) return null;
	return opened / delivered;
}
/** Pourcentage arrondi à une décimale, null si aucun email livré. */
function openRatePct(opened, delivered) {
	const r = openRate(opened, delivered);
	return r === null ? null : Math.round(r * 1e3) / 10;
}
/** Libellé français : « 12,3 % », ou « · » si aucun email livré. */
function formatOpenRate(opened, delivered) {
	const p = openRatePct(opened, delivered);
	return p === null ? "·" : `${p.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
}
//#endregion
export { openRatePct as n, formatOpenRate as t };
