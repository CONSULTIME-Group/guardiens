import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LookFold-CeoG7Uzf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot LIS8 (14/12/2026, maquettes « v6 · Annonce, profil gardien, candidature » du canevas
* https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « Ok go » de Jérémie) : une ligne qui dit
* ce qu'elle contient et se déplie. Le contenu reste dans la page (attribut hidden) : il est lu
* par les moteurs et par la recherche du navigateur, et rien ne se recharge à l'ouverture.
*/
function LookFold({ id, title, sub, children, last = false }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const panelId = `look-fold-${id}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: last ? "" : "border-b border-border",
		"data-testid": `look-fold-${id}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			"aria-expanded": open,
			"aria-controls": panelId,
			onClick: () => setOpen((o) => !o),
			className: "flex min-h-[66px] w-full items-center gap-3 py-2 text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex min-w-0 flex-1 flex-col gap-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[18px] font-semibold text-foreground",
					children: title
				}), sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[16px] leading-snug text-muted-foreground",
					children: sub
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
				className: `h-[22px] w-[22px] shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`,
				"aria-hidden": "true"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			id: panelId,
			hidden: !open,
			className: "pb-5",
			children
		})]
	});
}
//#endregion
export { LookFold as t };
