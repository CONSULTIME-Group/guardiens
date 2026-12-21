import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as COUNTRIES } from "./countries-C8eZLPvL.mjs";
import { n as normalizeCityTyping, t as normalizeCityName } from "./normalizeCity-BNU5Z2GP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PostalCodeCityFields-BJsEPaHh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Returns a handler that auto-fills city from a French postal code
* using the geo.api.gouv.fr API.
*
* Importance : on récupère AUSSI `centre` (GeoJSON Point [lng, lat]) pour
* propager latitude/longitude en même temps que la ville. Sans ça, le profil
* n'a pas de coords GPS et le tri par distance ne fonctionne plus
* (carrousel helpers, alertes, search radius).
*/
function usePostalCodeCity(onChange) {
	const [postalState, setPostalState] = (0, import_react.useState)({
		cities: [],
		loading: false,
		error: null
	});
	const [centreMap, setCentreMap] = (0, import_react.useState)({});
	return {
		handlePostalCodeChange: (0, import_react.useCallback)(async (value) => {
			onChange({ postal_code: value });
			setPostalState({
				cities: [],
				loading: false,
				error: null
			});
			setCentreMap({});
			if (!/^\d{5}$/.test(value)) {
				if (value.length === 0) onChange({
					city: "",
					latitude: null,
					longitude: null
				});
				return;
			}
			setPostalState({
				cities: [],
				loading: true,
				error: null
			});
			try {
				const res = await fetch(`https://geo.api.gouv.fr/communes?codePostal=${value}&fields=nom,centre&limit=20`);
				if (!res.ok) throw new Error("API error");
				const data = await res.json();
				if (!data || data.length === 0) {
					setPostalState({
						cities: [],
						loading: false,
						error: "Code postal à vérifier"
					});
					return;
				}
				const map = {};
				data.forEach((d) => {
					if (d.centre?.coordinates) {
						const [lng, lat] = d.centre.coordinates;
						map[d.nom] = {
							latitude: lat,
							longitude: lng
						};
					}
				});
				setCentreMap(map);
				const names = data.map((d) => d.nom);
				if (names.length === 1) {
					const coords = map[names[0]];
					onChange({
						city: names[0],
						postal_code: value,
						latitude: coords?.latitude ?? null,
						longitude: coords?.longitude ?? null
					});
					setPostalState({
						cities: [],
						loading: false,
						error: null
					});
				} else setPostalState({
					cities: names,
					loading: false,
					error: null
				});
			} catch {
				setPostalState({
					cities: [],
					loading: false,
					error: "Erreur de recherche"
				});
			}
		}, [onChange]),
		selectCity: (0, import_react.useCallback)((city) => {
			const coords = centreMap[city];
			onChange({
				city,
				latitude: coords?.latitude ?? null,
				longitude: coords?.longitude ?? null
			});
			setPostalState((s) => ({
				...s,
				cities: []
			}));
		}, [onChange, centreMap]),
		...postalState
	};
}
/**
* Normalisation en deux temps (voir src/lib/normalizeCity.ts), équivalente au
* total à public.normalize_city_name en base.
*/
var PostalCodeCityFields = ({ city, postalCode, onChange, cityLabel = "Ville", postalLabel = "Code postal", cityId = "city", postalId = "postal_code", className = "grid grid-cols-1 sm:grid-cols-2 gap-4", inputClassName = "rounded-lg h-12", required = false, disabled = false, country, showAbroadToggle = true, showRequiredMark = true, abroadLabel = "Je vis à l'étranger", franceLabel = "Je vis en France" }) => {
	const requiredMark = showRequiredMark && required ? " *" : "";
	const { handlePostalCodeChange, selectCity, cities, loading, error } = usePostalCodeCity(onChange);
	const [abroad, setAbroad] = (0, import_react.useState)((country || "FR") !== "FR");
	(0, import_react.useEffect)(() => {
		if (country === "FR") setAbroad(false);
	}, [country]);
	const toggleAbroad = () => {
		const next = !abroad;
		setAbroad(next);
		if (next) onChange({
			postal_code: "",
			country: country && country !== "FR" ? country : null,
			latitude: null,
			longitude: null
		});
		else onChange({ country: "FR" });
	};
	if (abroad) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
					htmlFor: cityId,
					children: [cityLabel, requiredMark]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: cityId,
					value: city,
					onChange: (e) => onChange({ city: normalizeCityTyping(e.target.value) }),
					onBlur: (e) => onChange({ city: normalizeCityName(e.target.value) }),
					className: inputClassName,
					maxLength: 100,
					disabled,
					placeholder: "Ex : Bruxelles"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
					htmlFor: `${postalId}_country`,
					children: ["Pays", requiredMark]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: country && country !== "FR" ? country : "",
					onValueChange: (v) => onChange({ country: v }),
					disabled,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: `${postalId}_country`,
						className: inputClassName,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Sélectionner un pays" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {
						className: "max-h-72",
						children: COUNTRIES.filter((c) => c.code !== "FR").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: c.code,
							children: c.name
						}, c.code))
					})]
				})]
			})]
		}), showAbroadToggle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: toggleAbroad,
			className: "text-xs text-primary hover:underline",
			children: franceLabel
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
					htmlFor: cityId,
					children: [cityLabel, requiredMark]
				}), cities.length >= 1 && !disabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: city,
					onValueChange: (v) => selectCity(v),
					disabled,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: cityId,
						className: inputClassName,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir la ville…" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: cities.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: c,
						children: c
					}, c)) })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: cityId,
					value: city,
					onChange: (e) => onChange({ city: normalizeCityTyping(e.target.value) }),
					onBlur: (e) => onChange({ city: normalizeCityName(e.target.value) }),
					className: inputClassName,
					maxLength: 100,
					disabled
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
						htmlFor: postalId,
						children: [postalLabel, requiredMark]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: postalId,
							"data-field": "postal_code",
							value: postalCode,
							onChange: (e) => {
								const v = e.target.value.replace(/\D/g, "");
								handlePostalCodeChange(v);
							},
							inputMode: "numeric",
							pattern: "[0-9]*",
							className: inputClassName,
							maxLength: 5,
							placeholder: "69001",
							disabled
						}), loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" })]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: error
					})
				]
			})]
		}), showAbroadToggle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: toggleAbroad,
			className: "text-xs text-primary hover:underline",
			children: abroadLabel
		})]
	});
};
//#endregion
export { PostalCodeCityFields as t };
