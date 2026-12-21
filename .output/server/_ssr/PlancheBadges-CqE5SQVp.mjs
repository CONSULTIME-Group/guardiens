import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { a as SPECIAL_BADGE_IDS, i as PROPRIO_BADGE_IDS, n as GARDIEN_BADGE_IDS, r as MISSION_BADGE_IDS, t as BADGE_DEFINITIONS } from "./badge-definitions-qqf3Jq7o.mjs";
import { t as BadgeSceauLarge } from "./BadgeSceauLarge-DJ56bm2w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PlancheBadges-CqE5SQVp.js
var import_jsx_runtime = require_jsx_runtime();
var SECTIONS = [
	{
		title: "Écussons Gardien",
		ids: GARDIEN_BADGE_IDS
	},
	{
		title: "Écussons Propriétaire",
		ids: PROPRIO_BADGE_IDS
	},
	{
		title: "Badges spéciaux",
		ids: SPECIAL_BADGE_IDS
	},
	{
		title: "Entraide",
		ids: MISSION_BADGE_IDS
	}
];
function PlancheBadges() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background px-4 py-6 md:py-10 md:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Planche des badges, Guardiens" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl md:text-3xl font-heading font-bold text-foreground text-center mb-2",
				children: "Les badges Guardiens"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-muted-foreground text-sm mb-6 md:mb-10 max-w-md mx-auto",
				children: "Attribués par la communauté après chaque garde ou mission."
			}),
			SECTIONS.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-8 md:mb-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-heading font-semibold text-foreground mb-4 border-b border-border pb-2",
					children: section.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 md:gap-6",
					children: section.ids.map((id) => {
						const def = BADGE_DEFINITIONS[id];
						if (!def) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-center text-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeSceauLarge, {
									id,
									size: 96
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-foreground leading-tight",
									children: def.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground leading-snug",
									children: def.tooltip
								})
							]
						}, id);
					})
				})]
			}, section.title))
		]
	});
}
//#endregion
export { PlancheBadges as default };
