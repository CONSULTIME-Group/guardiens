import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as normalizeBreedName, i as liveMergedBreedTarget } from "./breedFicheMatch-DQdlS5n6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/breedsListingModel-DSjBxcXQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Carte de repli façon carnet aquarelle : papier, lavis vert pin et
*  terracotta, double filet de planche, initiale Playfair et nom d'espèce.
*  Elle est rendue EN PERMANENCE sous l'image : pendant le chargement, en
*  cas d'échec ou d'absence d'image, la carte reste belle. Jamais de trou. */
var TypographicFallback = ({ breed, speciesLabel, compact = false }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	"aria-hidden": "true",
	"data-testid": "breed-typographic-fallback",
	className: "absolute inset-0 flex flex-col items-center justify-center gap-1.5 border-b border-border/60",
	style: {
		backgroundColor: "hsl(var(--hero-paper))",
		backgroundImage: "radial-gradient(ellipse 65% 55% at 26% 20%, hsl(var(--primary) / 0.10), transparent 70%),radial-gradient(ellipse 60% 50% at 76% 80%, hsl(var(--secondary) / 0.14), transparent 70%)"
	},
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `pointer-events-none absolute rounded-lg border border-secondary/25 ${compact ? "inset-1" : "inset-2"}` }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `font-heading font-semibold text-secondary/70 select-none leading-none ${compact ? "text-3xl" : "text-6xl"}`,
			children: breed.trim().charAt(0).toUpperCase()
		}),
		!compact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-[10px] uppercase tracking-[0.22em] text-muted-foreground",
			children: speciesLabel
		})
	]
});
/** L'image se superpose au repli et n'apparaît qu'une fois chargée (fondu).
*  Échec de chargement (429, 404, réseau) : l'image disparaît et le repli,
*  déjà en place, prend le relais sans à-coup. Chargement différé : on ne
*  réclame au serveur que ce qui approche de l'écran. */
var BreedCardImage = ({ entry, speciesLabel }) => {
	const [loaded, setLoaded] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative aspect-[4/3] overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TypographicFallback, {
			breed: entry.breed,
			speciesLabel
		}), entry.image_url && !failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: entry.image_url,
			alt: entry.image_alt || entry.breed,
			loading: "lazy",
			decoding: "async",
			onLoad: () => setLoaded(true),
			onError: () => setFailed(true),
			className: `absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-[opacity,transform] duration-500 ${loaded ? "opacity-100" : "opacity-0"}`
		})]
	});
};
/**
* Logique pure de la page /races : ordre des sections, extraction du niveau
* de garde, exclusion des fiches fusionnées, recherche tolérante aux accents.
*
* Tout est testé dans src/__tests__/breeds-listing-model.test.ts.
*/
/**
* Ordre des sections calé sur le volume réel d'animaux gardés sur la
* plateforme (chats 75, chiens 70, chevaux 10, animaux de ferme 6, rongeurs
* 4, NAC 2, oiseaux 1). Chiens avant Chats : le catalogue de fiches chien
* est deux fois plus fourni (49 contre 23), la section est plus riche à
* l'ouverture. Plus de tri alphabétique d'espèce.
*/
var SPECIES_ORDER = [
	"dog",
	"cat",
	"horse",
	"farm_animal",
	"rodent",
	"nac",
	"bird"
];
var LEVEL_BY_NORMALIZED = {
	facile: "Facile",
	modere: "Modéré",
	exigeant: "Exigeant"
};
/**
* Pastille de niveau, partagée entre /races et la fiche détaillée : tokens
* sémantiques uniquement, texte foncé sur fond doux (contraste AA).
*/
var LEVEL_BADGE_CLASS = {
	Facile: "bg-success-soft text-success",
	"Modéré": "bg-warning-soft text-warning-foreground",
	Exigeant: "bg-destructive/10 text-destructive-text"
};
/**
* difficulty_level est un paragraphe (« Exigeant. La garde d'un Gris du
* Gabon est exigeante en raison de… », « Modéré, car … »). On n'en extrait
* que le premier mot, et on ne l'affiche que s'il correspond exactement à
* un niveau connu. Tout le reste (mot inattendu, champ vide) ne produit
* aucune pastille : mieux vaut rien qu'une information fausse.
*/
var extractDifficultyLevel = (raw) => {
	if (!raw) return null;
	const firstWord = raw.trim().match(/^[^\s.,;:]+/)?.[0];
	if (!firstWord) return null;
	return LEVEL_BY_NORMALIZED[normalizeBreedName(firstWord)] ?? null;
};
/** Liste publique : les fiches fusionnées en moins, quand leur cible est
*  bien présente dans la liste (une cible supprimée laisse la source visible). */
var visibleBreeds = (list) => list.filter((b) => liveMergedBreedTarget(b.species, b.breed, list) === null);
/** Recherche par nom, tolérante à la casse, aux accents et aux espaces
*  superflus (normalisation partagée de breedFicheMatch). */
var searchBreeds = (list, query) => {
	const q = normalizeBreedName(query);
	if (!q) return list;
	return list.filter((b) => normalizeBreedName(b.breed).includes(q));
};
/**
* Regroupe par espèce dans l'ordre éditorial SPECIES_ORDER. Une espèce
* inconnue éventuelle part en fin de page. Races triées en français à
* l'intérieur de chaque section.
*/
var groupBreedsBySpecies = (list) => {
	const bySpecies = /* @__PURE__ */ new Map();
	for (const b of list) {
		const arr = bySpecies.get(b.species) ?? [];
		arr.push(b);
		bySpecies.set(b.species, arr);
	}
	return [...SPECIES_ORDER, ...[...bySpecies.keys()].filter((s) => !SPECIES_ORDER.includes(s)).sort()].filter((s) => bySpecies.has(s)).map((species) => ({
		species,
		breeds: (bySpecies.get(species) ?? []).sort((a, b) => a.breed.localeCompare(b.breed, "fr"))
	}));
};
//#endregion
export { extractDifficultyLevel as a, visibleBreeds as c, TypographicFallback as i, LEVEL_BADGE_CLASS as n, groupBreedsBySpecies as o, SPECIES_ORDER as r, searchBreeds as s, BreedCardImage as t };
