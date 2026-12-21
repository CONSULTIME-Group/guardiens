import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as FileText } from "../_libs/lucide-react66.mjs";
import { t as ScrollText } from "../_libs/lucide-react132.mjs";
import { t as Shield } from "../_libs/lucide-react141.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminLegal-shEe77xj.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Ligne « comparaison tarifaire » de la checklist des pages légales admin
* (lot SEO1, 19/10/2026). Elle se calcule sur les articles publiés, jamais en
* dur. Un article compte quand il cite un prix en euros ET un lien externe
* (registre de l'arène du 19/10/2026, fait 13a : 10 articles comparatifs
* nomment des prestataires locaux et leurs prix).
*/
var PRICE_COMPARISON_RULE = {
	/** Motif LIKE : un prix en euros dans le texte. */
	price: "%€%",
	/** Motif LIKE : un lien Markdown vers un site externe. */
	externalLink: "%](http%"
};
function priceComparisonCheck(q) {
	if (q.isLoading) return {
		state: "loading",
		label: "Comparaison tarifaire dans les articles : lecture en cours",
		slugs: []
	};
	if (q.isError || !Array.isArray(q.data)) return {
		state: "error",
		label: "Comparaison tarifaire dans les articles : lecture impossible, contrôle à refaire",
		slugs: []
	};
	const n = q.data.length;
	if (n === 0) return {
		state: "ok",
		label: "Comparaison tarifaire : 0 article publié cite des prix avec des liens externes",
		slugs: []
	};
	const plural = n > 1;
	return {
		state: "alert",
		label: `Comparaison tarifaire : ${n} article${plural ? "s" : ""} publié${plural ? "s" : ""} cite${plural ? "nt" : ""} des prix avec des liens externes, à revoir`,
		slugs: q.data
	};
}
var legalPages = [
	{
		title: "Conditions Générales d'Utilisation",
		path: "/cgu",
		icon: ScrollText,
		description: "Règles d'utilisation de la plateforme, responsabilités des utilisateurs et de l'éditeur.",
		lastUpdate: "Gérée dans le code (Terms.tsx)"
	},
	{
		title: "Politique de confidentialité",
		path: "/confidentialite",
		icon: Shield,
		description: "Traitement des données personnelles, durée de conservation, droits RGPD.",
		lastUpdate: "Gérée dans le code (Privacy.tsx)"
	},
	{
		title: "Mentions légales",
		path: "/mentions-legales",
		icon: FileText,
		description: "Informations sur l'éditeur (Jérémie Martinot, EI), hébergement, contact.",
		lastUpdate: "Gérée dans le code (MentionsLegales.tsx)"
	},
	{
		title: "Conditions Générales de Service",
		path: "/cgs",
		icon: ScrollText,
		description: "Conditions commerciales du service : gratuité, fonctionnalités incluses, passage éventuel au payant.",
		lastUpdate: "Gérée dans le code (Cgs.tsx)"
	},
	{
		title: "Politique cookies",
		path: "/cookies",
		icon: Shield,
		description: "Cookies par finalité, durée, émetteur, et gestion du consentement.",
		lastUpdate: "Gérée dans le code (Cookies.tsx)"
	}
];
/**
* Lot SEO1 (19/10/2026) : la ligne « comparaison tarifaire » se calcule sur
* les articles publiés (src/lib/admin/priceComparisonCheck.ts), jamais en dur.
*/
var usePriceComparisonArticles = () => useQuery({
	queryKey: ["admin-legal-price-comparison"],
	staleTime: 3e5,
	queryFn: async () => {
		const { data, error } = await supabase.from("articles").select("slug").eq("published", true).like("content", PRICE_COMPARISON_RULE.price).like("content", PRICE_COMPARISON_RULE.externalLink).order("slug");
		if (error) throw error;
		return (data ?? []).map((r) => r.slug);
	}
});
var AdminLegal = () => {
	const price = priceComparisonCheck(usePriceComparisonArticles());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Pages légales",
				description: "Consultez les pages légales du site. Toute modification se fait dans le code source."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-primary/20 bg-primary/5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "py-4 px-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-5 w-5 text-primary mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: "Conformité RGPD"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-1",
							children: "Bandeau de consentement actif. La mesure d'audience (Google Analytics 4) est soumise à consentement et se charge seulement après « Tout accepter ». Choix conservé 6 mois. Les pages sont conformes pour une EI de droit français (SIRET 894 864 040 00015)."
						})] })]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4",
				children: legalPages.map((page) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "flex items-center justify-between py-4 px-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2 rounded-lg bg-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(page.icon, { className: "h-5 w-5 text-muted-foreground" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-medium text-sm",
								children: page.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-0.5 max-w-md",
								children: page.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground/60 mt-1",
								children: page.lastUpdate
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-2 shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "text-xs h-8",
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: page.path,
								target: "_blank",
								rel: "noopener noreferrer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5 mr-1.5" }), "Voir"]
							})
						})
					})]
				}) }, page.path))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
				className: "pb-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Checklist conformité"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [[
					{
						label: "Mentions légales complètes (éditeur, hébergeur, contact)",
						done: true
					},
					{
						label: "CGU avec conditions d'utilisation et responsabilités",
						done: true
					},
					{
						label: "Politique de confidentialité RGPD",
						done: true
					},
					{
						label: "Bandeau cookies : accepter, refuser, personnaliser, choix conservé 6 mois",
						done: true
					},
					{
						label: "Lien de désabonnement dans les emails",
						done: true
					},
					{
						label: "Droit de suppression de compte (RGPD Art. 17)",
						done: true
					}
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-2 w-2 rounded-full ${item.done ? "bg-success" : "bg-warning"}` }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: item.label
						}),
						item.done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							className: "text-[10px] h-4",
							children: "OK"
						})
					]
				}, item.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-testid": "legal-price-comparison",
					"data-state": price.state,
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-2 w-2 rounded-full ${price.state === "ok" ? "bg-success" : price.state === "loading" ? "bg-muted-foreground" : "bg-warning"}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: price.label
							}),
							price.state === "ok" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								className: "text-[10px] h-4",
								children: "OK"
							})
						]
					}), price.slugs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "ml-4 list-disc space-y-0.5 pl-3 text-[11px] text-muted-foreground",
						children: price.slugs.map((slug) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `/actualites/${slug}`,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "underline underline-offset-2",
							children: slug
						}) }, slug))
					})]
				})]
			}) })] })
		]
	});
};
//#endregion
export { AdminLegal as default };
