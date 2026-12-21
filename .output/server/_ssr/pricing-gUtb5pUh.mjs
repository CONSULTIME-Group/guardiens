//#region node_modules/.nitro/vite/services/ssr/assets/pricing-gUtb5pUh.js
var NBSP = "\xA0";
/** Vrai quand le payant est réellement en vigueur : date renseignée et atteinte. */
function isPaywallInForce(activationDate = null, now = /* @__PURE__ */ new Date()) {
	if (!activationDate) return false;
	const d = new Date(activationDate);
	return !Number.isNaN(d.getTime()) && d <= now;
}
/**
* Accès gratuit pour tous les gardiens : flag éteint, ou flag allumé sans
* date d'activation atteinte. Aucune date codée en dur.
*/
function isFreeAccessForAll(pricingActive = false, activationDate = null, now = /* @__PURE__ */ new Date()) {
	return !pricingActive || !isPaywallInForce(activationDate, now);
}
function isPricingActive() {
	return false;
}
function getPricingBaseline() {
	return "Guardiens est gratuit. Les propriétaires publient leur annonce et échangent avec les gardiens, les gardiens candidatent et construisent leur profil.";
}
`${NBSP}`;
//#endregion
export { isPricingActive as i, isFreeAccessForAll as n, isPaywallInForce as r, getPricingBaseline as t };
