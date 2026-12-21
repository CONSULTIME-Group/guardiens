import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { a as openCookiePreferences } from "./cookieConsent-B_6Kwywx.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Cookies-WJJdb_Ji.js
var import_jsx_runtime = require_jsx_runtime();
var ESSENTIAL_COOKIES = [
	{
		name: "sb-access-token",
		issuer: "Supabase",
		purpose: "Authentification de session",
		duration: "1 heure"
	},
	{
		name: "sb-refresh-token",
		issuer: "Supabase",
		purpose: "Renouvellement de session",
		duration: "7 jours"
	},
	{
		name: "__cf_bm",
		issuer: "Cloudflare",
		purpose: "Protection anti-bot",
		duration: "30 minutes"
	},
	{
		name: "cf_clearance",
		issuer: "Cloudflare",
		purpose: "Vérification challenge",
		duration: "30 jours"
	},
	{
		name: "__lovable_anonymous_id",
		issuer: "Lovable",
		purpose: "Identifiant technique anonyme pour le fonctionnement de l'interface",
		duration: "Session"
	},
	{
		name: "guardiens_lang",
		issuer: "Guardiens",
		purpose: "Préférence de langue",
		duration: "12 mois"
	},
	{
		name: "guardiens_cookie_consent_v1",
		issuer: "Guardiens",
		purpose: "Mémorisation du choix cookies (stockage local)",
		duration: "6 mois"
	},
	{
		name: "sidebar:state",
		issuer: "Guardiens",
		purpose: "Position du menu latéral de l'espace membre",
		duration: "7 jours"
	},
	{
		name: "Notifications web",
		issuer: "Guardiens",
		purpose: "Abonnement aux notifications, seulement si vous les activez",
		duration: "Jusqu'à désactivation"
	}
];
var ANALYTICS_COOKIES = [{
	name: "_ga",
	issuer: "Google Analytics 4",
	purpose: "Identification anonyme du visiteur",
	duration: "13 mois"
}, {
	name: "_ga_XXXXX",
	issuer: "Google Analytics 4",
	purpose: "État de session",
	duration: "13 mois"
}];
var ADVERTISING_COOKIES = [{
	name: "aw.0",
	issuer: "Google Ads",
	purpose: "Comptage des conversions, seulement si vous acceptez la mesure des publicités",
	duration: "13 mois"
}, {
	name: "_gcl_aw",
	issuer: "Google Ads",
	purpose: "Rattachement d'une inscription au clic sur une publicité",
	duration: "3 mois"
}];
var Cookies = () => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Politique cookies | Guardiens",
				description: "Politique cookies Guardiens : cookies strictement nécessaires, mesure d'audience et mesure des publicités sous consentement, aucun cookie de retargeting.",
				path: "/cookies"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "main-content",
				className: "px-6 md:px-12 py-16 max-w-3xl mx-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-3xl md:text-4xl font-bold mb-2",
						children: "Politique cookies"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mb-8",
						children: "Version 1, dernière mise à jour : 13 juillet 2026"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "prose prose-lg max-w-none text-muted-foreground space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl font-bold text-foreground pt-4",
								children: "1. Qu'est-ce qu'un cookie ?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Un cookie est un petit fichier texte déposé sur votre terminal (ordinateur, tablette, smartphone) lorsque vous consultez un site web. Il permet au site de reconnaître votre navigateur et de conserver certaines informations utiles à votre navigation." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Certains cookies sont indispensables au fonctionnement du site. D'autres, comme les cookies de mesure d'audience, sont soumis à votre consentement préalable." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl font-bold text-foreground pt-4",
								children: "2. Cookies utilisés par Guardiens"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-heading text-lg font-semibold text-foreground pt-2",
								children: "2.1 Cookies strictement nécessaires (sans consentement)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "not-prose overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Nom" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Émetteur" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Finalité" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Durée" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: ESSENTIAL_COOKIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "font-mono text-xs",
										children: c.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.issuer }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.purpose }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.duration })
								] }, c.name)) })] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-heading text-lg font-semibold text-foreground pt-2",
								children: "2.2 Cookies de mesure d'audience (avec consentement)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "not-prose overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Nom" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Émetteur" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Finalité" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Durée" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: ANALYTICS_COOKIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "font-mono text-xs",
										children: c.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.issuer }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.purpose }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.duration })
								] }, c.name)) })] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Ces cookies sont déposés seulement après votre accord, donné dans le bandeau affiché à votre première visite. Votre choix est conservé 6 mois, puis nous vous le redemandons. Anonymisation IP activée, signaux publicitaires désactivés." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-heading text-lg font-semibold text-foreground pt-2",
								children: "2.3 Cookies de mesure des publicités (avec consentement)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "not-prose overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Nom" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Émetteur" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Finalité" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Durée" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: ADVERTISING_COOKIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "font-mono text-xs",
										children: c.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.issuer }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.purpose }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.duration })
								] }, c.name)) })] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Ces cookies servent uniquement à savoir si une publicité a mené à une inscription. Ils ne servent ni au retargeting ni à personnaliser les publicités. La mesure s'arrête si vous refusez la mesure des publicités ou si vous retirez votre accord." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Les règles de Google pour cette mesure sont décrites sur ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "https://business.safety.google/privacy/",
									className: "text-primary hover:underline",
									target: "_blank",
									rel: "noreferrer",
									children: "business.safety.google/privacy"
								}),
								"."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl font-bold text-foreground pt-4",
								children: "3. Gérer votre consentement"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Vous pouvez à tout moment modifier votre choix par les moyens suivants :" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "list-disc pl-6 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Cliquer sur « Gérer mes cookies » dans le pied de page du site, ou sur le bouton ci-dessous" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Modifier les préférences de votre navigateur" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: openCookiePreferences,
								children: "Gérer mes cookies"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Retirer votre accord arrête la mesure d'audience et supprime les cookies _ga et _ga_* de votre navigateur. Retirer la mesure des publicités arrête le comptage des conversions." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Que vous acceptiez ou refusiez ces mesures, le site et toutes ses fonctionnalités restent pleinement accessibles." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl font-bold text-foreground pt-4",
								children: "4. Cookies publicitaires"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Guardiens n'utilise aucun cookie de retargeting, aucun cookie de profilage commercial et aucune personnalisation publicitaire. Le seul cookie publicitaire déposé, avec votre accord, sert à compter les inscriptions issues d'une publicité Google. Aucune donnée personnelle n'est vendue ni partagée à des fins publicitaires." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl font-bold text-foreground pt-4",
								children: "5. Contact"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Pour toute question relative aux cookies : ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "mailto:contact@guardiens.fr",
									className: "text-primary hover:underline",
									children: "contact@guardiens.fr"
								}),
								"."
							] })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
		]
	});
};
//#endregion
export { Cookies as default };
