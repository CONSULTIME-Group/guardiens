//#region node_modules/.nitro/vite/services/ssr/assets/bio-text-DRVmcJDu.js
/**
* Masque les contenus sensibles dans une bio publique avant affichage.
*
* Objectif : empêcher la fuite de coordonnées personnelles sur les surfaces
* publiques et indexables (fiche profil, cartes de recherche, JSON-LD, OG)
* et inciter les utilisateurs à passer par la messagerie interne.
*
* Règles appliquées :
*  - Emails       → « [contact masqué] »
*  - Téléphones FR et internationaux → « [contact masqué] »
*  - URLs http(s) et domaines en clair → « [lien masqué] »
*  - Handles @xxx (réseaux sociaux)   → « [contact masqué] »
*  - Compactage des espaces résiduels.
*
* NON appliqué : on ne touche jamais à la DB, c'est purement présentationnel.
*
* Deux variantes :
*  - sanitizeBioForCard   : masquage + suppression des emoji (cartes compactes)
*  - sanitizeBioForPublic : masquage seul, les emoji sont conservés
*/
var EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
var PHONE_RE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{1,4}\)?[\s.-]?){2,5}\d{2,4}/g;
var URL_RE = /\b(?:https?:\/\/|www\.)[^\s]+/gi;
var BARE_DOMAIN_RE = /\b[a-zA-Z][a-zA-Z0-9-]{1,}\.(?:fr|com|net|org|io|co|app|eu|be|ch|ca|de|es|it|uk)(?=$|[\s,;:!?)"']|\/|\.(?:\s|$))/g;
var HANDLE_RE = /(?:^|\s)@[A-Za-z0-9_.]{2,}/g;
var DATE_RE = /\b(0?[1-9]|[12]\d|3[01])[\s./-](0?[1-9]|1[0-2])[\s./-](?:19|20)\d{2}\b/;
/** true si la séquence détectée est en réalité une date (ou une plage de dates). */
function looksLikeDate(match) {
	return DATE_RE.test(match.trim());
}
function maskContacts(input) {
	let out = input.replace(EMAIL_RE, "[contact masqué]").replace(URL_RE, "[lien masqué]").replace(BARE_DOMAIN_RE, "[lien masqué]").replace(HANDLE_RE, " [contact masqué]");
	out = out.replace(PHONE_RE, (match) => {
		if (match.replace(/\D/g, "").length < 8) return match;
		if (looksLikeDate(match)) return match;
		return "[contact masqué]";
	});
	return out.replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").trim();
}
/**
* Masquage des coordonnées, emoji conservés.
* À utiliser sur les surfaces publiques longues (fiche profil, JSON-LD, OG).
*/
function sanitizeBioForPublic(input) {
	if (!input) return "";
	return maskContacts(input);
}
/**
* Masquage des coordonnées + suppression des emoji.
* À réserver aux cartes compactes, où l'emoji casse la mise en page.
*/
function sanitizeBioForCard(input) {
	if (!input) return "";
	let out = maskContacts(input);
	out = out.replace(/\p{Extended_Pictographic}|[\u200D\uFE0F\u20E3]/gu, "");
	return out.replace(/\s+/g, " ").trim();
}
//#endregion
export { sanitizeBioForPublic as n, sanitizeBioForCard as t };
