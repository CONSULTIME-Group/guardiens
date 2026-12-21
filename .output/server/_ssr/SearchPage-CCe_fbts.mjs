import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as useAlmaCulturalFact } from "./useAlmaCulturalFact-BC0ygLhc.mjs";
import { n as SearchSeoFooter, t as SEARCH_FAQ } from "./SearchSeoFooter-DSbQWIHu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SearchPage-CCe_fbts.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TITLES = {
	sitters: (c) => `Trouver un gardien d'animaux à domicile en France${typeof c === "number" && c > 0 ? `, ${c} gardien${c > 1 ? "s" : ""}` : ""}`,
	listings: (c) => `Annonces de garde d'animaux à domicile en France${typeof c === "number" && c > 0 ? `, ${c} annonce${c > 1 ? "s" : ""}` : ""}`
};
var SearchSeoIntro = ({ resultsCount, variant = "listings" }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
		className: "sr-only",
		children: TITLES[variant](resultsCount)
	});
};
/**
* Section pédagogique pour visiteurs anonymes, affichée entre le bloc
* recherche et le footer SEO.
*
* Objectif : transformer la consultation libre en inscription. Le visiteur
* arrive de Google, voit les annonces, mais ne comprend pas forcément :
*  - comment ça marche concrètement (3 étapes claires) ;
*  - pourquoi c'est fiable (preuves : vérif identité, avis, rencontre
*    préalable, gratuité initiale) ;
*  - combien ça coûte (rappel : consultation libre, inscription gratuite).
*
* Pas d'icônes Lucide décoratives (mémoire projet). Numérotation 1/2/3 en
* chiffres typographiés à la place.
*/
var STEPS = [
	{
		n: "1",
		title: "Consultez les annonces librement",
		text: "Parcourez les gardes ouvertes partout en France. Aucun compte requis pour explorer dates, photos, animaux et profils des propriétaires."
	},
	{
		n: "2",
		title: "Inscrivez-vous et postulez",
		text: "Créez votre profil gardien, présentez votre expérience et postulez aux annonces qui correspondent à votre disponibilité."
	},
	{
		n: "3",
		title: "Échangez, puis confirmez",
		text: "Échangez par messagerie, faites connaissance et, si vous le souhaitez, organisez une rencontre avant de confirmer la garde d'un commun accord."
	}
];
var TRUST = [
	{
		title: "Identité vérifiée",
		text: "Pièce d'identité contrôlée et badge « Vérifié » affiché sur chaque profil concerné."
	},
	{
		title: "Avis authentiques",
		text: "Chaque garde réalisée donne lieu à un avis croisé propriétaire / gardien, non modifiable."
	},
	{
		title: "Rencontre à votre choix",
		text: "Une rencontre avant la garde reste possible, si vous le souhaitez tous les deux."
	},
	{
		title: "Score de confiance",
		text: "Note publique calculée sur l'identité, l'ancienneté, les avis et les gardes réalisées."
	}
];
var SearchHowItWorksAnon = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
	"aria-labelledby": "search-how-heading",
	className: "border-t border-border bg-background",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "container max-w-6xl mx-auto px-4 py-12 md:py-16 space-y-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "search-how-heading",
					className: "font-display text-2xl md:text-3xl font-semibold text-foreground mb-3",
					children: "Comment ça marche"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm md:text-base text-muted-foreground mb-8 max-w-2xl",
					children: "Voici les trois étapes côté gardien pour trouver une garde à domicile."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "grid grid-cols-1 md:grid-cols-3 gap-5",
					children: STEPS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl border border-border bg-card p-6 flex flex-col",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "font-display text-4xl font-semibold text-primary leading-none mb-3",
								children: s.n
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-medium text-foreground mb-2",
								children: s.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground leading-relaxed",
								children: s.text
							})
						]
					}, s.n))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl md:text-3xl font-semibold text-foreground mb-3",
					children: "Une communauté de confiance"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm md:text-base text-muted-foreground mb-8 max-w-2xl",
					children: "Guardiens repose sur quatre piliers concrets pour sécuriser chaque garde."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					children: TRUST.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-border bg-card p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-medium text-foreground mb-1.5",
							children: t.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground leading-relaxed",
							children: t.text
						})]
					}, t.title))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-primary/20 bg-primary/5 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-lg md:text-xl font-semibold text-foreground",
					children: "Prêt à postuler à votre première garde ?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-1",
					children: "Guardiens est gratuit."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-2 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inscription",
							children: "Créer mon compte"
						})
					})
				})]
			})
		]
	})
});
var SearchSitter = lazyWithRetry(() => import("./SearchSitter-CWNa0vzK.mjs"), "SearchSitter");
var SearchOwner = lazyWithRetry(() => import("./SearchOwner-Xl_BGW_X.mjs"), "SearchOwner");
var CANONICAL = "https://guardiens.fr/annonces";
var TITLE = "Annonces de garde d'animaux à domicile en France · Guardiens";
var DESCRIPTION = "Découvrez toutes les annonces de garde de chats, chiens et NAC à domicile, partout en France. Consultation libre, Guardiens est gratuit.";
var SearchPage = () => {
	const { user, activeRole } = useAuth();
	const showSitterView = !user || activeRole === "sitter";
	useAlmaCulturalFact({
		surface: "search",
		context: { role: activeRole }
	});
	const jsonLd = [
		{
			"@context": "https://schema.org",
			"@type": "WebPage",
			name: TITLE,
			description: DESCRIPTION,
			url: CANONICAL,
			inLanguage: "fr-FR",
			isPartOf: {
				"@type": "WebSite",
				name: "Guardiens",
				url: "https://guardiens.fr"
			}
		},
		{
			"@context": "https://schema.org",
			"@type": "BreadcrumbList",
			itemListElement: [{
				"@type": "ListItem",
				position: 1,
				name: "Accueil",
				item: "https://guardiens.fr/"
			}, {
				"@type": "ListItem",
				position: 2,
				name: "Annonces de garde",
				item: CANONICAL
			}]
		},
		{
			"@context": "https://schema.org",
			"@type": "FAQPage",
			mainEntity: SEARCH_FAQ.map((f) => ({
				"@type": "Question",
				name: f.q,
				acceptedAnswer: {
					"@type": "Answer",
					text: f.a
				}
			}))
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: TITLE,
			description: DESCRIPTION,
			canonical: CANONICAL,
			noindex: true,
			jsonLd
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSeoIntro, { variant: showSitterView ? "listings" : "sitters" }),
		!user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bg-primary/5 border-b border-primary/20",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container max-w-6xl mx-auto px-4 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-x-4 gap-y-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "inline-flex items-center rounded-full bg-primary/15 text-primary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide self-start shrink-0",
						children: "Consultation libre"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/90 sm:truncate",
						children: "Inscrivez-vous pour postuler, échanger et sauvegarder vos favoris."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						className: "h-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inscription",
							children: "Créer mon compte"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "ghost",
						className: "h-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							children: "Se connecter"
						})
					})]
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: showSitterView ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSitter, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchOwner, {})
		}),
		!user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchHowItWorksAnon, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSeoFooter, {})] })
	] });
};
//#endregion
export { SearchPage as default };
