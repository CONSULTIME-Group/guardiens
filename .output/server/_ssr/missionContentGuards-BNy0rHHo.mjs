//#region node_modules/.nitro/vite/services/ssr/assets/missionContentGuards-BNy0rHHo.js
var DURATION_RX = /\b\d+\s*(j|jr|jour|jours|nuit|nuits|sem|semaine|semaines|mois|an|ans)\b|\b(une|deux|trois|quatre|plusieurs|minimum)\s+(jour|jours|nuit|nuits|semaine|semaines|mois)\b/i;
var GUARD_VOCAB_RX = /\b(garde|garder|gardiennage|gardien|gardienne|gardeuse|faire\s+garder|pension)\b/i;
var SPECIES_RX = /\b(chats?|chatons?|chien(ne)?s?|chiots?|cheval|chevaux|poney|poules?|coqs?|lapins?|hamsters?|cochons?\s+d['’]inde|furets?|oiseaux?|poissons?|tortues?|rongeurs?|nac|animaux|animal)\b/i;
var REHOMING_RX = /\b(adopt\w*|adoption|à\s+donner|a\s+donner|donne|cession|cède|cede|vend|à\s+vendre|a\s+vendre|recherche\s+famille|cherche\s+famille|nouvelle\s+famille|placement|placer)\b/i;
var normalize = (s) => s.toLowerCase().replace(/[’]/g, "'");
/**
* Détecte une mission qui ressemble à une garde d'animaux.
* Règle : vocabulaire de garde + espèce animale. La présence d'une durée
* renforce le signal et le rend plus explicable.
*
* `options.disabled` neutralise la règle. Réservé aux projets participatifs :
* un abri pour les poules est un chantier, pas une garde. L'entraide appelle
* la fonction sans option, son comportement reste identique.
*/
function sitLikeSignals(title, description, options) {
	if (options?.disabled) return null;
	const text = normalize(`${title ?? ""} ${description ?? ""}`);
	if (!text.trim()) return null;
	const hasGuard = GUARD_VOCAB_RX.test(text);
	const hasSpecies = SPECIES_RX.test(text);
	if (!hasGuard || !hasSpecies) return null;
	const hasDuration = DURATION_RX.test(text);
	const matched = ["vocabulaire de garde", "espèce animale"];
	if (hasDuration) matched.push("durée en jours ou semaines");
	return { matched };
}
/**
* Lot LIS10 (14/12/2026, décision de Jérémie) : une personne qui se propose
* comme gardienne n'a pas à publier de besoin, son profil de gardien suffit.
* Règle : première personne et formule d'offre (« je cherche des missions de
* garde », « je propose de garder vos animaux », « je me propose comme
* gardienne »). « Je cherche une garde pour mon chat » ne déclenche rien.
*/
var SELF_OFFER_RX = [
	/\b(?:opportunit\S*|missions?|offres?)\s+de\s+(?:garde|gardes|gardiennage|house[\s-]?sitting|pet[\s-]?sitting)\b/,
	/\bje\s+(?:cherche|recherche)\s+des\s+gardes\b/,
	/\bje\s+(?:propose|peux|souhaite|voudrais|serais\s+ravie?|suis\s+disponible\s+pour)\s+(?:de\s+)?garder\s+(?:vos|des|les\s+animaux\s+de)\b/,
	/\bje\s+(?:me\s+)?propose\s+(?:comme|en\s+tant\s+que)\s+(?:gardien\S*|pet[\s-]?sitter|dog[\s-]?sitter|cat[\s-]?sitter|house[\s-]?sitter)\b/,
	/\bdisponible\s+pour\s+(?:garder|gardiennage)\s+(?:vos|des)\b/
];
var FIRST_PERSON_RX = /\bje\b|\bj'/;
function selfOfferSitterSignals(title, description) {
	const text = normalize(`${title ?? ""} ${description ?? ""}`);
	if (!text.trim()) return null;
	const [offerWords, ...offerPhrases] = SELF_OFFER_RX;
	return FIRST_PERSON_RX.test(text) && offerWords.test(text) || offerPhrases.some((rx) => rx.test(text)) ? { matched: ["offre de garde à la première personne"] } : null;
}
/**
* Détecte une annonce de cession ou d'adoption d'animaux.
* Règle : marqueur de cession ou d'adoption + espèce animale, pour ne pas
* flaguer « je donne des plants de tomates ».
*/
function rehomingSignals(title, description) {
	const text = normalize(`${title ?? ""} ${description ?? ""}`);
	if (!text.trim()) return null;
	if (!REHOMING_RX.test(text) || !SPECIES_RX.test(text)) return null;
	return { matched: ["marqueur de cession ou adoption", "espèce animale"] };
}
/**
* Mention monétaire indiscutable. Lexique strictement aligné sur le trigger
* base qui refuse la publication avec hint = 'money_in_mutual_aid'.
*
* Faux positifs volontairement évités : sur Guardiens « espèces » seul
* désigne des espèces animales et « boules » désigne un chien. Seules les
* locutions « en espèces » et « en liquide » sont retenues.
*/
var MONEY_RX = /[€£$]|\b(?:eur|chf)\b|\d+\s*(?:euros?|balles|roros)\b|\bpaypal\b|\blydia\b|\bpaylib\b|\bvirement\b|\bcesu\b|\ben\s+especes\b|\ben\s+esp[èe]ces\b|\ben\s+liquide\b|\b(?:par|un)\s+ch[èe]que\b|\bde\s+l'heure\b/i;
/**
* Vocabulaire d'argent ambigu, jamais bloquant : il déclenche un rappel doux
* que l'entraide fonctionne sans argent. Le serveur ouvre de son côté un
* signal admin money_wording_mission.
*/
var MONEY_WORDING_RX = /\b(remuneration|rémunération|salaire|honoraires?|tarif|cash|remboursement|frais\s+de|dedommagement|dédommagement|defraiement|défraiement|indemnite|indemnité|prix|facture)\b/i;
/**
* Détecte une mention monétaire bloquante dans les trois champs libres
* (titre, description, contrepartie), comme le fait detectContactDetails.
*/
function hasMoneyMention(title, description, exchangeOffer) {
	const text = normalize(`${title ?? ""} ${description ?? ""} ${exchangeOffer ?? ""}`);
	if (!text.trim()) return false;
	return MONEY_RX.test(text);
}
/**
* Détecte le vocabulaire d'argent ambigu sur les trois champs libres.
* Non bloquant, sur le modèle de sitLikeSignals.
*/
function moneyWordingSignals(title, description, exchangeOffer) {
	const text = normalize(`${title ?? ""} ${description ?? ""} ${exchangeOffer ?? ""}`);
	if (!text.trim()) return null;
	const match = text.match(MONEY_WORDING_RX);
	if (!match) return null;
	return { matched: [`vocabulaire d'argent : ${match[0]}`] };
}
/** Clé sessionStorage pour la reprise du texte vers /sits/create. */
var SIT_PREFILL_KEY = "guardiens.sitPrefill";
function writeSitPrefill(prefill) {
	try {
		sessionStorage.setItem(SIT_PREFILL_KEY, JSON.stringify(prefill));
	} catch {}
}
function readSitPrefill() {
	try {
		const raw = sessionStorage.getItem(SIT_PREFILL_KEY);
		if (!raw) return null;
		sessionStorage.removeItem(SIT_PREFILL_KEY);
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== "object") return null;
		return {
			title: typeof parsed.title === "string" ? parsed.title : "",
			description: typeof parsed.description === "string" ? parsed.description : ""
		};
	} catch {
		return null;
	}
}
//#endregion
export { selfOfferSitterSignals as a, rehomingSignals as i, moneyWordingSignals as n, sitLikeSignals as o, readSitPrefill as r, writeSitPrefill as s, hasMoneyMention as t };
