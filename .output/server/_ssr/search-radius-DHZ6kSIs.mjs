//#region node_modules/.nitro/vite/services/ssr/assets/search-radius-DHZ6kSIs.js
/** Choix proposés dans le formulaire gardien. 30 n'y figure jamais : c'est le marqueur de silence. */
var RADIUS_CHOICE_OPTIONS = [
	10,
	15,
	20,
	25,
	40,
	50,
	75,
	100
];
/** Vrai uniquement si la valeur est une déclaration : non nulle et différente du marqueur de silence. */
var isRadiusDeclared = (declared) => typeof declared === "number" && Number.isFinite(declared) && declared > 0 && declared !== 30;
/** Rayon réellement appliqué à la distribution. Même logique que public.effective_search_radius(). */
var effectiveSearchRadius = (declared) => isRadiusDeclared(declared) ? declared : 100;
/**
* Une interface ne doit jamais écrire 30 : la valeur serait relue comme un
* silence. Un curseur qui s'y arrête est ramené à 35, arbitrage documenté.
*/
var declarableRadius = (value) => value === 30 ? 35 : value;
//#endregion
export { isRadiusDeclared as i, declarableRadius as n, effectiveSearchRadius as r, RADIUS_CHOICE_OPTIONS as t };
