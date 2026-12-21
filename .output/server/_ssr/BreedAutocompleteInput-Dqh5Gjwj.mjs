import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BreedAutocompleteInput-Dqh5Gjwj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Saisie de race guidée, jamais bloquante.
*
* La liste de suggestions provient des fiches `breed_profiles` de l'espèce
* sélectionnée. La saisie libre reste possible : un propriétaire dont
* l'animal n'a aucune fiche doit pouvoir écrire sa race. On guide, on ne
* ferme pas. La liste se filtre à la frappe (comportement natif de
* `datalist`) et se vide dès que l'espèce change.
*/
/** Cache module : une requête par espèce pour toute la session. */
var breedsBySpecies = /* @__PURE__ */ new Map();
var loadBreedOptions = (species) => {
	let pending = breedsBySpecies.get(species);
	if (!pending) {
		pending = (async () => {
			const { data } = await supabase.from("breed_profiles").select("breed").eq("species", species).order("breed");
			return (data ?? []).map((row) => row.breed);
		})();
		breedsBySpecies.set(species, pending);
	}
	return pending;
};
/** Première lettre en capitale, pour une suggestion présentable. */
var pretty = (breed) => breed.charAt(0).toUpperCase() + breed.slice(1);
var BreedAutocompleteInput = ({ species, value, onChange, onPaste, id, placeholder, maxLength, className }) => {
	const listId = `breed-options-${(0, import_react.useId)().replace(/:/g, "")}`;
	const [options, setOptions] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let active = true;
		setOptions([]);
		if (!species) return;
		loadBreedOptions(species).then((breeds) => {
			if (active) setOptions(breeds);
		}).catch(() => {});
		return () => {
			active = false;
		};
	}, [species]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
		id,
		list: listId,
		value,
		onChange: (e) => onChange(e.target.value),
		onPaste,
		placeholder,
		maxLength,
		className,
		autoComplete: "off"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
		id: listId,
		children: options.map((breed) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: pretty(breed) }, breed))
	})] });
};
//#endregion
export { BreedAutocompleteInput as t };
