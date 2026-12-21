import { t as require_jsx_runtime } from "../_libs/react2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArticleCoverFallback-Cnk79HqC.js
var import_jsx_runtime = require_jsx_runtime();
/** Repli typographique quand un article n'a pas d'image de couverture :
*  papier crème, lavis vert pin et terracotta, initiale du titre.
*  Même règle que sur /races : jamais de trou dans la grille.
*  Source unique : /actualites, page article, ressources du dashboard. */
var ArticleCoverFallback = ({ title, compact = false, className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	"aria-hidden": "true",
	className: `flex flex-col items-center justify-center ${className}`,
	style: {
		backgroundColor: "hsl(var(--hero-paper))",
		backgroundImage: "radial-gradient(ellipse 65% 55% at 26% 20%, hsl(var(--primary) / 0.10), transparent 70%),radial-gradient(ellipse 60% 50% at 76% 80%, hsl(var(--secondary) / 0.14), transparent 70%)"
	},
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `font-heading font-semibold text-secondary/70 select-none leading-none ${compact ? "text-2xl" : "text-5xl"}`,
		children: title.trim().charAt(0).toUpperCase()
	})
});
//#endregion
export { ArticleCoverFallback as t };
