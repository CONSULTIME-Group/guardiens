import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as SelectLabel, c as SelectValue, i as SelectItem, n as SelectContent, o as SelectSeparator, r as SelectGroup, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as COUNTRIES } from "./countries-C8eZLPvL.mjs";
import { n as DEST_WORLD, t as DEST_ABROAD } from "./intlSitSearch-OBXWC3p_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DestinationCountrySelect-aGdyaAg2.js
var import_jsx_runtime = require_jsx_runtime();
function DestinationCountrySelect({ value, onChange, counts, className, triggerClassName }) {
	const abroad = counts.reduce((n, c) => n + c.count, 0);
	const listed = new Set(counts.map((c) => c.code));
	const others = COUNTRIES.filter((c) => c.code !== "FR" && !listed.has(c.code));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
			value,
			onValueChange: onChange,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
				"aria-label": "Pays de destination",
				className: triggerClassName,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, {
				className: "max-h-80",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "FR",
						children: "France"
					}),
					counts.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
						value: c.code,
						children: [
							c.name,
							" (",
							c.count,
							")"
						]
					}, c.code)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectSeparator, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: DEST_WORLD,
						children: "Tous les pays, France incluse"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
						value: DEST_ABROAD,
						children: [
							"Tous les pays hors France (",
							abroad,
							")"
						]
					}),
					others.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectSeparator, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectGroup, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectLabel, { children: "Autres pays (aucune annonce pour l'instant)" }), others.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: c.code,
						children: c.name
					}, c.code))] })] })
				]
			})]
		})
	});
}
//#endregion
export { DestinationCountrySelect as t };
