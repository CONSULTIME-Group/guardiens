import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Card } from "./card-uiWJze1z.mjs";
import { n as ILLUSTRATIONS, t as EmptyState } from "./EmptyState-DUzx50N3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/TestEmptyStates-BgPtKmOa.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Page de test interne, utilisée UNIQUEMENT par la régression visuelle
* `tests/visual/empty-state-halo.spec.ts`. Elle rend chaque illustration
* EmptyState dans 3 contextes représentatifs (page, carte, modale) à des
* positions stables, pour que Playwright puisse :
*   1. comparer un screenshot complet à une baseline,
*   2. échantillonner les pixels autour de chaque illustration et vérifier
*      qu'ils correspondent EXACTEMENT à la couleur du conteneur parent
*      (=> détection ciblée du halo crème).
*
* Cette page n'est PAS référencée dans la navigation et ne doit jamais
* apparaître dans le sitemap (filtrage par préfixe `/test/`).
*/
var KEYS = Object.keys(ILLUSTRATIONS);
var Block = ({ illustration, contextLabel }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	"data-test-empty-state": true,
	"data-illustration": illustration,
	"data-context": contextLabel,
	className: "w-full",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		illustration,
		title: `${illustration} · ${contextLabel}`
	})
});
var TestEmptyStates = () => {
	(0, import_react.useEffect)(() => {
		const theme = new URLSearchParams(window.location.search).get("theme");
		if (theme === "dark") {
			document.documentElement.classList.add("dark");
			try {
				localStorage.setItem("guardiens-theme", "dark");
			} catch {}
		} else if (theme === "light") {
			document.documentElement.classList.remove("dark");
			try {
				localStorage.setItem("guardiens-theme", "light");
			} catch {}
		}
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-background p-4 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex,nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-xl",
				children: "EmptyState halo regression harness"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-context-section": "page",
				className: "bg-background space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm uppercase tracking-wider text-muted-foreground",
					children: "Page"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					children: KEYS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
						illustration: k,
						contextLabel: "page"
					}, `page-${k}`))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-context-section": "card",
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm uppercase tracking-wider text-muted-foreground",
					children: "Carte"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					children: KEYS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "p-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
							illustration: k,
							contextLabel: "card"
						})
					}, `card-${k}`))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-context-section": "modal",
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm uppercase tracking-wider text-muted-foreground",
					children: "Modale"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-foreground/40 p-6 rounded-lg",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: KEYS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-popover text-popover-foreground rounded-md p-2 shadow-lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
								illustration: k,
								contextLabel: "modal"
							})
						}, `modal-${k}`))
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-context-section": "muted",
				className: "bg-muted text-muted-foreground rounded-lg space-y-6 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm uppercase tracking-wider",
					children: "Section muted"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					children: KEYS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
						illustration: k,
						contextLabel: "muted"
					}, `muted-${k}`))
				})]
			})
		]
	});
};
//#endregion
export { TestEmptyStates as default };
