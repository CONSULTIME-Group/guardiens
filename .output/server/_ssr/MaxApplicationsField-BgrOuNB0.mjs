import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { r as clampMaxApplications } from "./applicationCap-CWJHsmab.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MaxApplicationsField-BgrOuNB0.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Réglage du nombre de candidatures qu'un propriétaire souhaite recevoir
* (lot Y1), partagé par la création (CreateSit) et la modification (EditSit).
*
* Une fois ce nombre atteint, l'annonce reste publiée et visible ; seules les
* nouvelles candidatures sont refusées côté serveur. Le propriétaire peut le
* relever à tout moment.
*/
var MAX_APPLICATIONS_LABEL = "Nombre de candidatures que vous souhaitez recevoir";
var MAX_APPLICATIONS_HELP = "Une fois ce nombre atteint, votre annonce reste visible et vous pouvez le relever à tout moment.";
var MaxApplicationsField = ({ value, onChange, disabled = false, liveApplications = null, id = "max-applications" }) => {
	const current = value ?? 10;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
			htmlFor: id,
			className: "text-sm font-medium text-foreground mb-1 block",
			children: MAX_APPLICATIONS_LABEL
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground mb-3",
			children: MAX_APPLICATIONS_HELP
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					size: "icon",
					className: "h-12 w-12 shrink-0 text-lg",
					"aria-label": "Diminuer",
					onClick: () => onChange(clampMaxApplications(current - 1)),
					disabled: disabled || value !== null && value <= 1,
					children: "−"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id,
					type: "number",
					min: 1,
					max: 50,
					value: value ?? "",
					disabled,
					onChange: (e) => {
						const v = e.target.value;
						onChange(v ? clampMaxApplications(parseInt(v, 10)) : null);
					},
					className: "w-24 text-center h-12 text-base"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					size: "icon",
					className: "h-12 w-12 shrink-0 text-lg",
					"aria-label": "Augmenter",
					onClick: () => onChange(clampMaxApplications(current + 1)),
					disabled: disabled || value !== null && value >= 50,
					children: "+"
				})
			]
		}),
		typeof liveApplications === "number" && liveApplications > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 text-xs text-muted-foreground",
			children: [
				liveApplications,
				" candidature",
				liveApplications > 1 ? "s" : "",
				" déjà reçue",
				liveApplications > 1 ? "s" : "",
				"."
			]
		})
	] });
};
//#endregion
export { MaxApplicationsField as t };
