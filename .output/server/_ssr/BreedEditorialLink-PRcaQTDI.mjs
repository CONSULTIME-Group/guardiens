import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { o as resolveBreedFiche } from "./breedFicheMatch-DQdlS5n6.mjs";
import { t as buildBreedEditorialHref } from "./breedEditorialHref-eBQmMcwZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BreedEditorialLink-PRcaQTDI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* BreedEditorialLink, lien contextuel vers la fiche éditoriale /races/:slug.
*
* La fiche n'existe que si `breed_profiles` contient la race. Le
* rapprochement entre le nom déclaré (saisie libre) et le nom officiel de la
* fiche est confié à `resolveBreedFiche` : normalisation, puis préfixe
* conservateur à frontière de mot, toujours dans la même espèce, et aucun
* lien en cas d'ambiguïté. Le href est construit sur le nom officiel de la
* fiche, aligné avec la résolution de BreedPage : jamais de soft 404.
*/
/** Construction unique du href, partagée avec BreedPage, PetAdviceSection et
*  les fonctions edge (rappel J-7). Source de vérité dans
*  `supabase/functions/_shared/breeds/breedEditorialHref.ts`. */
/** Cache module : une seule requête par espèce pour toute la session. */
var candidatesBySpecies = /* @__PURE__ */ new Map();
var loadSpeciesCandidates = (species) => {
	let pending = candidatesBySpecies.get(species);
	if (!pending) {
		pending = (async () => {
			const { data } = await supabase.from("breed_profiles").select("breed").eq("species", species);
			return (data ?? []).map((row) => ({
				species,
				breed: row.breed
			}));
		})();
		candidatesBySpecies.set(species, pending);
	}
	return pending;
};
var BreedEditorialLink = ({ species, breed, className, label, ariaLabel, onClick }) => {
	const enabled = Boolean(species) && Boolean(breed) && breed.trim().length >= 2;
	const { data: candidates } = useQuery({
		queryKey: ["breed-fiche-candidates", species],
		queryFn: () => loadSpeciesCandidates(species),
		enabled,
		staleTime: Infinity
	});
	const ficheBreed = (0, import_react.useMemo)(() => {
		if (!enabled || !candidates) return null;
		const match = resolveBreedFiche(species, breed, candidates);
		return match ? match.breed : null;
	}, [
		enabled,
		candidates,
		species,
		breed
	]);
	if (!ficheBreed) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: buildBreedEditorialHref(species, ficheBreed),
		"aria-label": ariaLabel,
		onClick,
		className: cn("inline-flex items-center text-xs font-medium text-primary underline underline-offset-2 hover:text-primary/80 transition-colors", className),
		children: label ?? `Lire la fiche ${breed.trim()}`
	});
};
//#endregion
export { loadSpeciesCandidates as n, BreedEditorialLink as t };
