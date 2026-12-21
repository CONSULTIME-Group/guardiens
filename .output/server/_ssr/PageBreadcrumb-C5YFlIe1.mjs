import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PageBreadcrumb-C5YFlIe1.js
var import_jsx_runtime = require_jsx_runtime();
var BASE_URL = "https://guardiens.fr";
/**
* Unified breadcrumb component:
* 1. Visible HTML breadcrumb trail (semantic <nav>)
* 2. Schema.org BreadcrumbList JSON-LD in <head>
*/
var PageBreadcrumb = ({ items }) => {
	const location = useLocation$1();
	const { t } = useTranslation();
	const allItems = [{
		label: t("article.home", "Accueil"),
		href: "/"
	}, ...items];
	const currentUrl = `${BASE_URL}${location.pathname.replace(/\/+$/, "") || "/"}`;
	const schema = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: allItems.flatMap((item, i) => {
			const isLast = i === allItems.length - 1;
			const href = item.href ? `${BASE_URL}${item.href}` : isLast ? currentUrl : void 0;
			if (!href) return [];
			const entry = {
				"@type": "ListItem",
				position: 0,
				name: item.label
			};
			if (href) entry.item = href;
			return [entry];
		}).map((entry, index) => ({
			...entry,
			position: index + 1
		}))
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
		type: "application/ld+json",
		"data-head-key": "breadcrumb",
		children: JSON.stringify(schema)
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": "Fil d'Ariane",
		className: "hidden md:block max-w-5xl mx-auto px-4 pt-4 pb-2",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "flex items-center flex-wrap gap-0 text-sm text-muted-foreground",
			children: allItems.map((item, i) => {
				const isLast = i === allItems.length - 1;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center",
					children: [i > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-1.5 text-muted-foreground/50 select-none",
						"aria-hidden": true,
						children: "›"
					}), isLast ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-foreground font-medium truncate max-w-[220px]",
						"aria-current": "page",
						children: item.label
					}) : item.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: item.href,
						className: "hover:underline hover:text-foreground transition-colors truncate max-w-[180px]",
						children: item.label
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate max-w-[180px]",
						children: item.label
					})]
				}, i);
			})
		})
	})] });
};
//#endregion
export { PageBreadcrumb as t };
