import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ErrorPage-D1Mhq6bh.js
var import_jsx_runtime = require_jsx_runtime();
function PublicLoadError() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-2xl mx-auto px-4 py-12 text-center space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Page momentanément indisponible",
				description: "Cette page n'a pas pu être chargée. Vous pouvez réessayer dans un instant.",
				noindex: true,
				noCanonical: true,
				statusCode: 503
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl font-semibold",
				children: "Page momentanément indisponible"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "Vous pouvez réessayer dans un instant."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-primary underline",
				onClick: () => window.location.reload(),
				children: "Réessayer"
			})
		]
	});
}
//#endregion
export { PublicLoadError as t };
