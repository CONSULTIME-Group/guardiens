//#region node_modules/.nitro/vite/services/ssr/assets/socialProofDisplay-jP91_lb6.js
var tidy = (text) => text.replace(/\s+/g, " ").replace(/([.!?])(\p{Lu})/gu, "$1 $2").trim();
/**
* Raccourcit un avis de plus de `max` caractères : il s'arrête sur la dernière
* phrase complète quand elle tient dans la seconde moitié de l'extrait, sinon
* au dernier mot entier, suivi de « … ». Un avis plus court est rendu tel
* quel, espaces resserrés.
*/
function proofExcerpt(text, max = 320) {
	const clean = tidy(text ?? "");
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max + 1);
	const sentenceEnds = [...cut.matchAll(/[.!?](?= )/g)].map((m) => (m.index ?? 0) + 1);
	const lastSentence = sentenceEnds.length ? sentenceEnds[sentenceEnds.length - 1] : 0;
	if (lastSentence >= max * .5) return cut.slice(0, lastSentence);
	const lastSpace = cut.lastIndexOf(" ");
	return `${(lastSpace > max * .6 ? cut.slice(0, lastSpace) : clean.slice(0, max)).replace(/[\s,;:.!?…(«»"'-]+$/u, "")}…`;
}
/** Petits mots qui restent en minuscules au milieu d'un nom de lieu ou d'un couple de prénoms. */
var PARTICLES = /* @__PURE__ */ new Set([
	"de",
	"du",
	"des",
	"la",
	"le",
	"les",
	"sur",
	"sous",
	"en",
	"et",
	"lès",
	"aux",
	"au"
]);
var capitalize = (word) => word.charAt(0).toLocaleUpperCase("fr") + word.slice(1).toLocaleLowerCase("fr");
/**
* Remet en forme un prénom ou une ville saisis tout en minuscules ou tout en
* capitales (« cécile », « CARHAIX PLOUGUER », « Saint vulbas »). Un mot déjà
* en casse mixte (« McDonald ») est laissé tel quel.
*/
function displayName(value) {
	const clean = (value ?? "").replace(/\s+/g, " ").trim();
	let index = 0;
	return clean.replace(/[\p{L}']+/gu, (word) => {
		const first = index === 0;
		index += 1;
		const lower = word.toLocaleLowerCase("fr");
		const upper = word.toLocaleUpperCase("fr");
		if (!(word === lower || word === upper)) return word;
		if (!first && PARTICLES.has(lower)) return lower;
		return capitalize(word);
	});
}
//#endregion
export { proofExcerpt as n, displayName as t };
