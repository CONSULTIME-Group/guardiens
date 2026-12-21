import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminPageHeader-DzqRUvGy.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Unified header for every admin page.
* Provides a consistent breadcrumb + h1 + optional action area.
*/
var AdminPageHeader = ({ title, description, breadcrumb, actions }) => {
	const items = [
		{
			label: "Admin",
			to: "/admin"
		},
		...breadcrumb ?? [],
		{ label: title }
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 mb-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground",
					children: title
				}), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground max-w-2xl",
					children: description
				})]
			}), actions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2",
				children: actions
			})]
		})]
	});
};
//#endregion
export { AdminPageHeader as t };
