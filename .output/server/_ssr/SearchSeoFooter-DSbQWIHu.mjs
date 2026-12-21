import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SearchSeoFooter-DSbQWIHu.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Section éditoriale SEO bas de /recherche : maillage interne vers les hubs
* villes/départements + FAQ structurée.
*
* Affichée aux visiteurs de /recherche et sur /annonces (lot RCH2, 14/11/2026 :
* la FAQ vivait seulement sur /search, en noindex). Le JSON-LD FAQPage est porté
* par SearchPage et par PublicListings.
*
* Lien interne : on pointe vers les 3 hubs SEO réels (Lyon / Annecy /
* Grenoble), pas de mention régionale (positionnement national).
*/
var HUB_CITIES = [
	{
		slug: "lyon",
		name: "Lyon"
	},
	{
		slug: "annecy",
		name: "Annecy"
	},
	{
		slug: "grenoble",
		name: "Grenoble"
	},
	{
		slug: "chambery",
		name: "Chambéry"
	}
];
var SEARCH_FAQ = [
	{
		q: "Comment fonctionne la garde d'animaux à domicile sur Guardiens ?",
		a: "Les propriétaires publient une annonce avec leurs dates et leurs animaux. Les gardiens consultent les annonces librement, postulent et échangent par messagerie. Une rencontre avant la garde reste possible, si vous le souhaitez tous les deux, et la garde se confirme d'un commun accord."
	},
	{
		q: "Combien coûte Guardiens ?",
		a: "Guardiens est gratuit. La consultation des annonces est libre, même sans compte."
	},
	{
		q: "Quels animaux peut-on faire garder ?",
		a: "Chats, chiens, NAC (rongeurs, oiseaux, reptiles), poissons, poules et animaux de basse-cour. Le propriétaire précise les espèces et le nombre dans son annonce."
	},
	{
		q: "Le gardien dort-il chez le propriétaire ?",
		a: "Oui. La garde à domicile signifie que le gardien s'installe chez le propriétaire pendant son absence, prend soin des animaux dans leur environnement habituel et veille sur la maison."
	},
	{
		q: "Comment être sûr que le gardien est fiable ?",
		a: "Chaque profil affiche un score de confiance, les avis laissés après les gardes précédentes, les badges obtenus, l'ancienneté et l'expérience animale. Une vérification d'identité est proposée à tous les membres."
	}
];
var SearchSeoFooter = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
	"aria-labelledby": "search-seo-heading",
	className: "border-t border-border bg-muted/30",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "container max-w-6xl mx-auto px-4 py-12 md:py-16 space-y-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "search-seo-heading",
				className: "font-display text-2xl md:text-3xl font-semibold text-foreground mb-3",
				children: "Garde d'animaux à domicile, de maison et de jardin, ville par ville"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm md:text-base text-muted-foreground mb-6 max-w-3xl",
				children: "Découvrez les annonces et les gardiens inscrits dans les villes les plus actives de la communauté. La plateforme couvre toute la France."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-wrap gap-2",
				children: HUB_CITIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/house-sitting/${c.slug}`,
					className: "inline-flex items-center rounded-full border border-border bg-background px-4 py-2 text-sm text-foreground hover:border-primary/40 hover:text-primary transition-colors",
					children: ["Garde d'animaux et de maison à ", c.name]
				}) }, c.slug))
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-2xl md:text-3xl font-semibold text-foreground mb-6",
			children: "Questions fréquentes"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-5 max-w-3xl",
			children: SEARCH_FAQ.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "group rounded-xl border border-border bg-background p-4 md:p-5 open:shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
					className: "cursor-pointer list-none font-medium text-foreground flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.q }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground text-xl leading-none transition-transform group-open:rotate-45",
						"aria-hidden": "true",
						children: "+"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm md:text-base text-muted-foreground leading-relaxed",
					children: item.a
				})]
			}, item.q))
		})] })]
	})
});
//#endregion
export { SearchSeoFooter as n, SEARCH_FAQ as t };
