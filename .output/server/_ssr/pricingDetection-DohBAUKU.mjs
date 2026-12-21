//#region node_modules/.nitro/vite/services/ssr/assets/pricingDetection-DohBAUKU.js
/**
* Détection d'une proposition tarifaire dans un texte libre.
*
* Miroir strict de la fonction SQL public.looks_like_pricing(text), utilisée par les
* triggers BEFORE INSERT sur messages et applications. Toute évolution du motif doit
* être répercutée des deux côtés.
*
* La détection est volontairement informative, jamais bloquante : un propriétaire peut
* légitimement parler d'argent (courses, frais vétérinaires, carburant).
*/
var stripAccents = (txt) => txt.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Motif monnaie : €, EUR, euro, euros, sans matcher un mot plus long (europe). */
var CURRENCY = "(€|eur(os?)?\\b)";
var AMOUNT_BEFORE = new RegExp(`\\d+([.,]\\d+)?\\s*${CURRENCY}`);
var AMOUNT_AFTER = new RegExp(`${CURRENCY}\\s*\\d+`);
var PRICING_WORDS = /(tarif|devis|facture|prestation payante|par jour|par nuit|par visite|par passage)/;
function looksLikePricing(input) {
	if (!input || !input.trim()) return false;
	const t = stripAccents(input).toLowerCase();
	if (AMOUNT_BEFORE.test(t)) return true;
	if (AMOUNT_AFTER.test(t)) return true;
	if (PRICING_WORDS.test(t) && /\d/.test(t)) return true;
	return false;
}
/** Un membre déclaré ou vérifié assume sa qualité de professionnel, aucune alerte. */
function isUndeclaredPro(proStatus) {
	return !proStatus || proStatus === "none";
}
/** Faut-il avertir l'auteur du texte saisi ? */
function shouldWarnPricing(text, proStatus) {
	return isUndeclaredPro(proStatus) && looksLikePricing(text);
}
//#endregion
export { shouldWarnPricing as t };
