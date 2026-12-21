import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { i as getCurrentBundleHash, n as BUILD_MODE, r as BUILD_TIME, t as BUILD_ID } from "./buildInfo-DJCXG5eR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BuildInfo-CrqikHfa.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* /admin/build-info, Affiche le BUILD_ID + date du dernier build figés
* dans le bundle au moment de la compilation, ainsi que le hash du fichier
* /assets/index-XXXX.js réellement servi par le navigateur. Permet de
* confirmer en un coup d'œil que le nouveau bundle est bien en prod après
* un "Publish".
*/
function BuildInfo() {
	const [bundleHash, setBundleHash] = (0, import_react.useState)(null);
	const [now, setNow] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString());
	(0, import_react.useEffect)(() => {
		setBundleHash(getCurrentBundleHash());
		const i = setInterval(() => setNow((/* @__PURE__ */ new Date()).toISOString()), 1e3);
		return () => clearInterval(i);
	}, []);
	const buildDate = new Date(BUILD_TIME);
	const ageMs = Date.now() - buildDate.getTime();
	const ageMin = Math.floor(ageMs / 6e4);
	const ageHours = Math.floor(ageMin / 60);
	const ageDays = Math.floor(ageHours / 24);
	const ageLabel = ageDays > 0 ? `${ageDays} j` : ageHours > 0 ? `${ageHours} h` : `${ageMin} min`;
	const rows = [
		{
			k: "BUILD_ID",
			v: BUILD_ID,
			mono: true
		},
		{
			k: "BUILD_TIME (UTC)",
			v: BUILD_TIME,
			mono: true
		},
		{
			k: "BUILD_TIME (local)",
			v: buildDate.toLocaleString("fr-FR")
		},
		{
			k: "Âge du build",
			v: ageLabel
		},
		{
			k: "Mode",
			v: BUILD_MODE
		},
		{
			k: "Bundle JS servi",
			v: bundleHash ? `index-${bundleHash}.js` : "(dev / non hashé)",
			mono: true
		},
		{
			k: "User-Agent",
			v: typeof navigator !== "undefined" ? navigator.userAgent : ","
		},
		{
			k: "URL courante",
			v: typeof location !== "undefined" ? location.href : ",",
			mono: true
		},
		{
			k: "Maintenant",
			v: now,
			mono: true
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-3xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Build info, Admin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Version en ligne",
				breadcrumb: [{
					label: "Diagnostic",
					to: "/admin/diagnostics"
				}],
				description: "Version du site servie aux visiteurs, comparée à la dernière mise en ligne."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground mb-6",
				children: [
					"Cette page confirme que le bundle servi correspond bien au dernier déploiement. Recharger (",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
						className: "px-1.5 py-0.5 border rounded text-xs",
						children: "Ctrl+Shift+R"
					}),
					") si une valeur semble obsolète."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border bg-card divide-y",
				children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-4 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-44 shrink-0 text-sm text-muted-foreground",
						children: r.k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 text-sm break-all " + (r.mono ? "font-mono" : ""),
						children: r.v
					})]
				}, r.k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						const data = Object.fromEntries(rows.map((r) => [r.k, r.v]));
						navigator.clipboard?.writeText(JSON.stringify(data, null, 2));
					},
					className: "text-sm rounded-md border px-3 py-1.5 hover:bg-accent",
					children: "Copier en JSON"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => location.reload(),
					className: "text-sm rounded-md border px-3 py-1.5 hover:bg-accent",
					children: "Recharger"
				})]
			})
		]
	});
}
//#endregion
export { BuildInfo as default };
