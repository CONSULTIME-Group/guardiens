import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as MemberTopBarSeason, i as MemberSidebarSnow, r as MemberSidebarSeason } from "./HeroSnow-C6A4b8sn.mjs";
import { n as SeasonMemberCard, r as SitterCockpit, t as OwnerCockpit } from "./SitterCockpit-DunHcG0K.mjs";
import { t as EmptyState } from "./EmptyState-DUzx50N3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PreviewCockpits-ONM_ynBT.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Page de prévisualisation, réservée à la recette visuelle.
*
* Elle rend les deux variantes de la carte d'accueil (gardien et
* propriétaire) avec plusieurs prénoms, pour permettre au garde fou
* Playwright de mesurer le nombre de lignes réellement rendues par le
* titre en 390 px.
*/
var CASES = [
	{
		greeting: "Bonjour",
		firstName: "Jeremie"
	},
	{
		greeting: "Bienvenue",
		firstName: "Jeremie"
	},
	{
		greeting: "Bienvenue",
		firstName: "Jean-Christophe"
	},
	{
		greeting: "Bienvenue",
		firstName: "J"
	}
];
var PreviewCockpits = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
	className: "min-w-0 px-4 py-6 space-y-8",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "sr-only",
			children: "Prévisualisation des cartes d'accueil"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-testid": "season-topbar-preview",
			className: "relative flex items-center justify-between border-b border-border bg-background px-3 py-2",
			style: { height: 61 },
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberTopBarSeason, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "relative font-heading text-lg font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-primary",
						children: "g"
					}), "uardiens"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative h-9 w-9 rounded-full bg-primary/15" })
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-testid": "season-sidebar-preview",
			className: "relative flex h-[320px] w-64 flex-col border border-border bg-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 p-4 text-sm text-muted-foreground",
					children: "Barre latérale (ordinateur)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberSidebarSeason, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberSidebarSnow, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-t border-border p-2 text-sm text-foreground/60",
					children: "Donner mon avis"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"data-testid": "season-empty-preview",
			className: "grid grid-cols-2 gap-4 md:grid-cols-4",
			children: [
				"sleepingCat",
				"emptyMailbox",
				"walkingDog",
				"emptyCalendar",
				"heartBookmark",
				"sitterReady",
				"quietLeaf"
			].map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				illustration: key,
				title: "Écran vide",
				description: "Aquarelle de saison."
			}, key))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-testid": "season-cards-preview",
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonMemberCard, { role: "sitter" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonMemberCard, { role: "owner" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonMemberCard, {
					role: "sitter",
					desktop: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonMemberCard, {
					role: "owner",
					desktop: true
				})
			]
		}),
		CASES.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"data-testid": "cockpit-case",
			"data-role": "sitter",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterCockpit, {
				firstName: c.firstName,
				greeting: c.greeting,
				isAvailable: i % 2 === 0
			})
		}, `sitter-${i}`)),
		CASES.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"data-testid": "cockpit-case",
			"data-role": "owner",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerCockpit, {
				userId: "00000000-0000-0000-0000-000000000000",
				firstName: c.firstName,
				greeting: c.greeting,
				subtitle: "Votre maison est prête à accueillir."
			})
		}, `owner-${i}`))
	]
});
//#endregion
export { PreviewCockpits as default };
