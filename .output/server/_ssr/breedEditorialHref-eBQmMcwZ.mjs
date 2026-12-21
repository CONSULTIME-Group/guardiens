import { r as slugify } from "./normalize-CXBXcD-i.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/breedEditorialHref-eBQmMcwZ.js
/**
* Construction unique du href d'une fiche de race, partagée entre le client
* (BreedEditorialLink, PetAdviceSection, rail des dashboards) et les
* fonctions edge (rappel J-7). Le href est toujours construit sur le nom
* OFFICIEL de la fiche retourné par `resolveBreedFiche`, jamais sur la
* saisie libre : c'est ce qui garantit l'absence de soft 404.
*/
var buildBreedEditorialHref = (species, breed) => `/races/${species}-${slugify(breed)}`;
//#endregion
export { buildBreedEditorialHref as t };
