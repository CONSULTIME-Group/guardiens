import { n as normalizeStrict } from "./normalize-CXBXcD-i.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/breedFicheMatch-DQdlS5n6.js
/**
* Fiches de race fusionnées (doublons éditoriaux en base).
*
* Deux fiches décrivent parfois le même animal sous deux noms. On garde la
* fiche la plus riche et on fait pointer l'autre vers elle :
*   - retirée de la page /races (une seule entrée visible) ;
*   - retirée du sitemap (scripts/generate-sitemap.mjs et
*     supabase/functions/sitemap/index.ts, qui recoipent la liste car Deno
*     et les scripts Node ne partagent pas les imports TS) ;
*   - l'URL historique redirige vers la fiche conservée (BreedPage) ;
*   - le rapprochement depuis une saisie libre renvoie la fiche conservée
*     (breedFicheMatch.ts).
*
* Format : clé d'espèce (enum pet_species) -> { slug source : nom officiel
* de la fiche cible }. La clé source est le slugify() du nom de la fiche
* absorbée.
*/
var BREED_FICHE_MERGES = {
	bird: { "gris-du-gabon": "perroquet gris du gabon" },
	cat: { "chat-des-forets-norvegiennes": "norvégien" },
	dog: {
		"jack-russel": "jack russell",
		malinois: "berger belge malinois"
	}
};
/** slugify() minimal, aligné sur src/lib/normalize.ts. Recopié ici car ce
*  module est aussi importé par des scripts Node (.mjs) hors du graphe TS. */
var keyOf = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
/**
* Si la fiche (species, breed) est une fiche absorbée, retourne le nom
* officiel de la fiche cible. Sinon null.
*/
function mergedBreedTarget(species, breed) {
	const bySpecies = BREED_FICHE_MERGES[(species || "").toLowerCase()];
	if (!bySpecies) return null;
	return bySpecies[keyOf(breed)] || null;
}
/**
* Comme mergedBreedTarget, mais seulement quand la fiche cible existe bien
* parmi `rows` (même espèce). Une cible supprimée de la base ne doit jamais
* emporter la fiche source avec elle : la source reste alors affichée,
* listée et indexée (constat Search Console du 26/10/2026 : « gris du
* gabon » redirigeait vers « perroquet gris du gabon », absente, d'où deux
* URL en 404).
*/
function liveMergedBreedTarget(species, breed, rows) {
	const target = mergedBreedTarget(species, breed);
	if (!target) return null;
	const sp = (species || "").toLowerCase();
	const key = keyOf(target);
	return (rows || []).some((r) => (r?.species || "").toLowerCase() === sp && keyOf(r?.breed) === key) ? target : null;
}
/**
* Rapprochement conservateur entre un nom de race déclaré (saisie libre dans
* une fiche animal) et les fiches éditoriales `breed_profiles`.
*
* Règles, dans l'ordre :
* 1. Normalisation partagée des deux côtés (`normalizeBreedName`) : minuscules,
*    accents retirés, espaces de bordure retirés, espaces multiples réduits.
*    La clé de comparaison neutralise en plus le singulier et le féminin mot
*    par mot (« européenne » et « européen » partagent la même clé).
* 2. Correspondance exacte sur la clé normalisée, dans la même espèce.
* 3. Alias explicites (`BREED_ALIASES`) pour les variantes réelles que la
*    seule normalisation ne résout pas (« gouttière » → « européen »).
*    Si la fiche cible d'un alias n'existe pas, aucun lien n'est affiché.
* 4. Une saisie préfixée par « croisé » ou « x » retombe sur la fiche de la
*    race citée (« croisé labrador » → « labrador retriever »), sauf si la
*    race citée est ambiguë (« x berger » ne matche rien).
* 5. Préfixe bidirectionnel à frontière de mot : le nom déclaré est un
*    préfixe du nom de fiche (« labrador » → « labrador retriever ») ou
*    l'inverse (« européen poils courts » → « européen »). Les clés de moins
*    de 5 caractères côté court sont exclues du préfixe.
* 6. Ambiguïté → aucun lien : si les candidats mènent à des fiches
*    différentes, on préfère ne rien afficher. Un lien vers la mauvaise race
*    est pire que pas de lien.
*
* GARDE-FOU ABSOLU : aucune correspondance approximative. Pas de distance de
* Levenshtein, pas de « ça ressemble à ». Normalisation exacte et alias
* explicites uniquement.
*
* Les slugs d'URL des fiches existantes ne changent jamais : ce sont les
* saisies utilisateur qu'on normalise avant comparaison.
*/
/**
* Normalisation partagée des noms de race, appliquée aux saisies libres
* comme aux noms de fiches : minuscules, accents et ligatures retirés,
* espaces de bordure retirés, espaces multiples réduits à un seul.
*/
var normalizeBreedName = (raw) => normalizeStrict(raw).replace(/\s+/g, " ");
/** Clé de comparaison normalisée (singulier et féminin neutralisés). */
var breedFicheKey = (raw) => normalizeBreedName(raw).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").split("-").map((w) => {
	if (w.endsWith("enne")) return `${w.slice(0, -4)}en`;
	if (w.endsWith("euse")) return `${w.slice(0, -4)}eux`;
	if (w.endsWith("ette")) return `${w.slice(0, -4)}et`;
	if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
	return w;
}).join("-");
/**
* Alias explicites, construits à partir des saisies réellement observées en
* base. Clé : breedFicheKey de la saisie déclarée. Valeur : nom officiel de
* la fiche cible. Un alias dont la fiche cible n'existe pas ne produit
* aucun lien.
*/
var BREED_ALIASES = {
	cat: {
		gouttiere: "européen",
		goutiere: "européen",
		"chat-de-gouttiere": "européen",
		chat: "européen",
		"europeen-black-smoke": "européen",
		charteux: "chartreux",
		"chat-de-goutiere": "européen",
		euopeen: "européen",
		"chat-noir-europeen": "européen",
		"chatte-europeen": "européen",
		"chat-domestique": "européen",
		domestique: "européen",
		"de-rue": "européen"
	},
	dog: {
		yorshire: "yorkshire terrier",
		rotweiler: "rottweiler",
		staf: "staffordshire bull terrier",
		amstaff: "american staffordshire terrier",
		westie: "west highland white terrier",
		border: "border collie",
		golden: "golden retriever",
		"american-stafford-terrier": "american staffordshire terrier",
		staff: "american staffordshire terrier",
		roumain: "berger roumain",
		"jack-russel": "jack russell",
		"shi-tzu": "shih tzu",
		shitzu: "shih tzu",
		shitsu: "shih tzu",
		chiwawa: "chihuahua",
		loulou: "loulou de poméranie",
		"spitz-nain": "loulou de poméranie"
	},
	bird: { "gri-du-gabon": "perroquet gris du gabon" }
};
/** Préfixe strict à frontière de mot : « labrador » est préfixe de
*  « labrador-retriever », mais « chat » n'est pas préfixe de « chartreux ». */
var isWordPrefix = (short, long) => long.startsWith(`${short}-`);
/** Sous cette longueur, le côté court d'un préfixe est trop flou pour être sûr. */
var MIN_PREFIX_KEY_LENGTH = 5;
/** « croisé … » / « x … » : la fiche visée est celle de la race citée. */
var CROISE_PREFIX = /^(croise|croisee|croiser|x)-/;
/** « bosseron croisé border collie » : croisement cité au milieu de la saisie. */
var CROISE_WORDS = /* @__PURE__ */ new Set([
	"croise",
	"croisee",
	"croiser"
]);
var hasCroiseWord = (key) => key.split("-").some((w) => CROISE_WORDS.has(w));
/** Retourne le candidat uniquement si tous mènent à la même fiche. */
var uniqueMatch = (matches) => {
	return new Set(matches.map((m) => m.candidate.breed.toLowerCase())).size === 1 ? matches[0].candidate : null;
};
/**
* Résout la fiche éditoriale correspondant à un nom déclaré, ou null.
* Le candidat retourné porte le nom officiel de la fiche : c'est lui qui doit
* servir à construire le href `/races/{espèce}-{slugify(fiche)}`, aligné avec
* la résolution de BreedPage.
*/
var resolveBreedFiche = (species, declaredBreed, candidates) => {
	const scoped = candidates.filter((c) => c.species === species).map((candidate) => ({
		candidate,
		key: breedFicheKey(candidate.breed)
	}));
	/** Exact puis alias. L'alias ne vaut que si sa fiche cible existe. */
	const exactOrAlias = (key) => {
		if (key.length < 2) return null;
		const exact = scoped.filter((x) => x.key === key);
		if (exact.length > 0) return uniqueMatch(exact);
		const aliasTarget = BREED_ALIASES[species]?.[key];
		if (!aliasTarget) return null;
		const targetKey = breedFicheKey(aliasTarget);
		const aliased = scoped.filter((x) => x.key === targetKey);
		return aliased.length > 0 ? aliased[0].candidate : null;
	};
	const prefixMatch = (key) => {
		if (key.length < MIN_PREFIX_KEY_LENGTH) return null;
		const prefix = scoped.filter((x) => x.key.length >= MIN_PREFIX_KEY_LENGTH && (isWordPrefix(key, x.key) || isWordPrefix(x.key, key)));
		return prefix.length > 0 ? uniqueMatch(prefix) : null;
	};
	const key = breedFicheKey(declaredBreed);
	if (key.length < 2) return null;
	const withMerge = (candidate) => {
		if (!candidate) return null;
		const target = mergedBreedTarget(candidate.species, candidate.breed);
		if (!target) return candidate;
		const targetKey = breedFicheKey(target);
		const hit = scoped.find((x) => x.key === targetKey);
		return hit ? hit.candidate : candidate;
	};
	const direct = exactOrAlias(key);
	if (direct) return withMerge(direct);
	const stripped = key.replace(CROISE_PREFIX, "");
	if (stripped !== key && stripped.length >= 2) {
		const fromStripped = exactOrAlias(stripped) ?? prefixMatch(stripped);
		if (fromStripped) return withMerge(fromStripped);
	}
	return withMerge(prefixMatch(key));
};
//#endregion
export { normalizeBreedName as a, liveMergedBreedTarget as i, breedFicheKey as n, resolveBreedFiche as o, hasCroiseWord as r, CROISE_PREFIX as t };
