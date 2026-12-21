import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
import { r as homeCtaTarget, t as HOME_BTN_PRIMARY } from "./homeCta-BtG1PSMp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Pricing-Cjdjd5dn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var INTRO = "Sur Guardiens, la technologie sert à se rencontrer. Entre membres, tout s'échange en temps et en services : une garde de maison, une garde d'animaux, un coup de main, une sortie, une balade.";
var sections = [{
	id: "pourquoi",
	title: "Pourquoi c'est gratuit",
	body: "Faire tourner Guardiens a un coût : serveurs, messagerie, emails, maintenance, développements, intelligence artificielle. Nous prenons entièrement à notre charge le fonctionnement du site, pour que la communauté grandisse librement."
}, {
	id: "vrai",
	title: "Ce qui reste vrai",
	body: "Aucune commission sur les gardes. Vous restez libre à tout moment."
}];
var faqItems = [
	{
		id: "cout",
		q: "Combien coûte Guardiens ?",
		a: "Guardiens est gratuit, pour les propriétaires comme pour les gardiens : publier une annonce, postuler, échanger et s'entraider."
	},
	{
		id: "inclus",
		q: "Que comprend Guardiens ?",
		a: "Les annonces de garde, les candidatures, la messagerie, le guide de la maison, l'accord de garde, l'entraide et les sorties entre membres."
	},
	{
		id: "commission",
		q: "Prenez-vous une commission ?",
		a: "Aucune commission n'est prélevée sur les gardes : l'échange se fait entre membres, en temps et en services."
	}
];
var Pricing = () => {
	const { isAuthenticated } = useAuth();
	(0, import_react.useEffect)(() => {
		trackEvent("pricing_baseline_seen", { metadata: { surface: "tarifs" } });
	}, []);
	const faqJsonLd = {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: faqItems.map((item) => ({
			"@type": "Question",
			name: item.q,
			acceptedAnswer: {
				"@type": "Answer",
				text: item.a
			}
		}))
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Tarifs : Guardiens est gratuit | Guardiens",
			description: "Guardiens est gratuit, pour les propriétaires comme pour les gardiens : publier une annonce, postuler, échanger et s'entraider.",
			path: "/tarifs"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			children: JSON.stringify(faqJsonLd)
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-background",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Tarifs" }] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					id: "main-content",
					className: "max-w-3xl mx-auto px-4 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "py-10 md:py-14 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-heading text-3xl md:text-5xl font-bold text-foreground leading-tight mb-4",
								children: "Guardiens est gratuit"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base md:text-lg font-body text-foreground/80 leading-relaxed",
								children: INTRO
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "border-2 border-primary/40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-6 md:p-10 space-y-8",
								children: [sections.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									"aria-labelledby": `tarifs-${section.id}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: `tarifs-${section.id}`,
										className: "font-heading text-2xl md:text-3xl font-semibold mb-3",
										children: section.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-body text-base md:text-lg text-foreground/80 leading-relaxed",
										children: section.body
									})]
								}, section.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-heading text-lg italic text-foreground/80 border-t pt-6",
									children: "Jérémie et Elisa"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "py-10 text-center",
							"aria-label": "Commencer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: homeCtaTarget("/sits/create", isAuthenticated),
								onClick: () => trackEvent("pricing_cta_clicked", { metadata: { cta: "publier_annonce" } }),
								className: HOME_BTN_PRIMARY + " min-h-12",
								children: "Publier mon annonce de garde"
							}), !isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/inscription?role=sitter",
									onClick: () => trackEvent("pricing_cta_clicked", { metadata: { cta: "profil_gardien" } }),
									className: "inline-flex min-h-11 items-center font-body text-sm font-semibold text-primary underline underline-offset-4",
									children: "Créer mon profil de gardien"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "pb-10 md:pb-14",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-2xl md:text-3xl font-semibold mb-6",
								children: "Questions fréquentes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
								type: "single",
								collapsible: true,
								className: "w-full",
								children: faqItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
									value: item.id,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
										onClick: () => trackEvent("pricing_faq_expanded", { metadata: { question_id: item.id } }),
										className: "font-body text-left",
										children: item.q
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
										className: "font-body text-foreground/75",
										children: item.a
									})]
								}, item.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
							className: "pb-14 text-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-body text-sm text-foreground/60",
								children: [
									"Une question sur nos tarifs ?",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/contact",
										className: "text-primary hover:underline",
										children: "Écrivez-nous"
									}),
									"."
								]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
			]
		})
	] });
};
//#endregion
export { Pricing as default };
