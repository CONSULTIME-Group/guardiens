//#region node_modules/.nitro/vite/services/ssr/assets/seoTitle-BrQnaD8L.js
var TITLE_SUFFIX = " | Guardiens";
/** Plancher laissé au titre de l'annonce quand le nom de la ville est très long. */
var MIN_TITLE_CHARS = 12;
var TRAILING_STOPWORDS = /* @__PURE__ */ new Set([
	"a",
	"à",
	"au",
	"aux",
	"avec",
	"de",
	"des",
	"du",
	"d",
	"en",
	"et",
	"la",
	"le",
	"les",
	"l",
	"ou",
	"par",
	"pour",
	"sur",
	"un",
	"une",
	"dans",
	"mon",
	"ma",
	"mes",
	"ce",
	"cet",
	"cette",
	"ses",
	"son",
	"sa",
	"chez",
	"sans"
]);
/** Espaces multiples, insécables et de bord ramenés à un espace simple. */
function collapseSpaces(value) {
	return (value ?? "").replace(/[\s ]+/g, " ").trim();
}
/**
* Titre saisi par un membre, nettoyé sans le réécrire : espaces doublés,
* espace avant une virgule ou un point (« Aïko , mon border collie »),
* espaces collés aux parenthèses (« (Provence verte ) »).
*/
function tidyTitle(value) {
	return collapseSpaces(value).replace(/\s+([,.])/g, "$1").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
}
/** Mots qui restent en minuscule dans un nom de commune, sauf en tête. */
var CITY_SMALL_WORDS = /* @__PURE__ */ new Set([
	"de",
	"du",
	"des",
	"le",
	"la",
	"les",
	"et",
	"en",
	"sur",
	"sous",
	"lès",
	"lez",
	"aux",
	"au",
	"à"
]);
/**
* Nom de commune saisi librement, remis en casse usuelle (lot SEO-META2) :
* « barjols » → « Barjols », « PLECHATEL » → « Plechatel »,
* « Vabres l'abbaye » → « Vabres l'Abbaye », « Vallon pont d’arc » → « Vallon Pont d’Arc ».
* Seule la casse change : ni trait d'union ajouté, ni accent, ni mot retiré.
*/
function formatCityName(value) {
	const text = collapseSpaces(value);
	if (!text) return "";
	const cap = (w) => w ? w.charAt(0).toUpperCase() + w.slice(1) : w;
	let first = true;
	return text.toLowerCase().split(/(\s|-|,)/).map((part) => {
		if (!part || part === " " || part === "-" || part === ",") return part;
		const isFirst = first;
		first = false;
		const elided = part.match(/^(l|d|qu)(['’])(.+)$/);
		if (elided) return `${isFirst ? cap(elided[1]) : elided[1]}${elided[2]}${cap(elided[3])}`;
		if (!isFirst && CITY_SMALL_WORDS.has(part)) return part;
		return cap(part);
	}).join("");
}
function stripAccents(value) {
	return value.normalize("NFD").replace(/[̀-ͯ]/g, "");
}
/** Vrai si `text` contient déjà `city` (casse et accents ignorés), comme mot ou groupe de mots entier. */
function mentionsCity(text, city) {
	const c = stripAccents(collapseSpaces(city)).toLowerCase();
	if (!c) return false;
	const t = stripAccents(collapseSpaces(text)).toLowerCase();
	const escaped = c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "u").test(t);
}
/**
* Coupe `value` à `max` caractères au dernier mot entier, retire les mots
* de liaison ou chiffres isolés qui termineraient la phrase, puis ajoute « … ».
* Une valeur qui tient déjà est renvoyée telle quelle.
*/
function truncateAtWord(value, max) {
	const text = collapseSpaces(value);
	if (text.length <= max) return text;
	const room = Math.max(1, max - 1);
	let cut = text.slice(0, room + 1);
	if (text[room] !== " ") {
		const lastSpace = cut.lastIndexOf(" ");
		cut = lastSpace > 0 ? cut.slice(0, lastSpace) : text.slice(0, room);
	} else cut = text.slice(0, room);
	let asideDropped = false;
	let endsAfterAside = false;
	const open = cut.lastIndexOf("(");
	if (open >= 0 && open > cut.lastIndexOf(")")) {
		const before = cut.slice(0, open).trimEnd();
		if (before.length >= 8) {
			const close = text.indexOf(")", open);
			endsAfterAside = close >= 0 && text.slice(close + 1).trim() === "";
			cut = before;
			asideDropped = true;
		} else cut = cut.slice(0, open) + cut.slice(open + 1);
	}
	const words = cut.split(" ").filter(Boolean);
	const keepUntilStop = [...words];
	while (keepUntilStop.length > 1 && (TRAILING_STOPWORDS.has(keepUntilStop[keepUntilStop.length - 1].toLowerCase()) || /^\d+$/.test(keepUntilStop[keepUntilStop.length - 1]))) keepUntilStop.pop();
	let out = keepUntilStop.join(" ");
	if (out.length < 8) out = words.join(" ");
	out = out.replace(/[\s,;:.\-\u2013\u2014]+$/u, "");
	return asideDropped && endsAfterAside ? out : `${out}…`;
}
/**
* Titre d'une annonce de garde, sans le suffixe " | Guardiens".
*  - forme cible : « {titre} à {ville} »
*  - la ville n'est pas répétée si le titre la contient déjà
*  - seule la partie {titre} est raccourcie, jamais la ville
*/
function buildSitTitle(title, city) {
	const base = tidyTitle(title) || "Garde de maison et animaux";
	const place = formatCityName(city);
	if (!place) return truncateAtWord(base, 48);
	if (mentionsCity(base, place)) {
		const whole = truncateAtWord(base, 48);
		if (mentionsCity(whole, place)) return whole;
	}
	const tail = ` à ${place}`;
	return `${truncateAtWord(base, Math.max(MIN_TITLE_CHARS, 48 - tail.length))}${tail}`;
}
var VOWEL_START = /^[aeiouyàâäéèêëîïôöùûüœæ]/i;
/** Noms de race commençant par un h muet. Tout autre h est traité comme aspiré (Husky : « de Husky »). */
var MUTE_H_PREFIXES = [
	"hispano",
	"hawaï",
	"hawai"
];
/** « de » devant consonne ou h aspiré, « d' » devant voyelle ou h muet. */
function elideDe(word) {
	const w = collapseSpaces(word);
	if (!w) return "de";
	const lower = w.toLowerCase();
	const muteH = lower.startsWith("h") && MUTE_H_PREFIXES.some((p) => lower.startsWith(p));
	return VOWEL_START.test(w) || muteH ? `d'${w}` : `de ${w}`;
}
/**
* Titre d'une fiche de race, suffixe « | Guardiens » compris (lot SEO-META2).
* Gabarit complet quand il tient en 60 caractères, sinon on retire
* « : conseils gardien », puis « à domicile ». Le nom de la race n'est jamais coupé.
*/
function buildBreedTitle(breedName) {
	const head = `Garde ${elideDe(breedName)}`;
	return [`${head} à domicile : conseils gardien | Guardiens`, `${head} à domicile | Guardiens`].find((c) => c.length <= 60) ?? `${head} | Guardiens`;
}
/**
* Titre d'une fiche d'entraide (besoin ou projet), sans le suffixe « | Guardiens »
* (lot SEO-META2). Forme complète « {titre} · Coup de main à {ville} » quand elle
* tient, sinon la forme des annonces « {titre} à {ville} », où seul le titre est coupé.
*/
function buildMissionTitle(title, city, opts = {}) {
	const label = opts.label ?? "Coup de main";
	const separator = opts.separator ?? " · ";
	const base = tidyTitle(title);
	const place = formatCityName(city) || "France";
	if (!base) return `${label} à ${place}`;
	const full = `${base}${separator}${label} à ${place}`;
	if (full.length <= 48) return full;
	return buildSitTitle(base, place);
}
/**
* Titre d'une fiche d'association, suffixe « | Guardiens » compris (lot SEO-META3).
* Forme complète « {nom} : {type} à {ville} ({département}) » quand elle tient en
* 60 caractères. Sinon, dans l'ordre : sans département, puis le nom et la ville
* (recherche locale), puis le nom et le type, puis le nom seul coupé au mot.
*/
function buildAssociationTitle(name, typeLabel, city, departement) {
	const n = tidyTitle(name);
	const type = collapseSpaces(typeLabel).toLowerCase();
	const c = collapseSpaces(city);
	const d = collapseSpaces(departement);
	const dept = d && c && d.toLowerCase() !== c.toLowerCase() ? ` (${d})` : "";
	const candidates = [];
	if (c && !mentionsCity(n, c)) {
		if (type) candidates.push(`${n} : ${type} à ${c}${dept}`, `${n} : ${type} à ${c}`);
		candidates.push(`${n} à ${c}${dept}`, `${n} à ${c}`);
	}
	if (type) candidates.push(`${n} : ${type}`);
	return `${candidates.find((x) => x.length <= 48) ?? truncateAtWord(n, 48)}${TITLE_SUFFIX}`;
}
//#endregion
export { buildSitTitle as a, buildMissionTitle as i, buildAssociationTitle as n, formatCityName as o, buildBreedTitle as r, TITLE_SUFFIX as t };
