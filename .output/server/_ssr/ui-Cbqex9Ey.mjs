import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ui-Cbqex9Ey.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TONE = {
	default: "text-foreground",
	primary: "text-primary",
	success: "text-success",
	warning: "text-warning",
	info: "text-info",
	destructive: "text-destructive"
};
var KpiTile = ({ label, value, hint, icon, tone = "default", onClick, active, className }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(onClick ? "button" : "div", {
		type: onClick ? "button" : void 0,
		onClick,
		className: cn("rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-colors", onClick && "hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active && "border-primary ring-1 ring-primary/30", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-xs font-medium text-muted-foreground",
				children: [icon, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("mt-1 font-heading text-2xl font-semibold tabular-nums", TONE[tone]),
				children: value
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 text-xs text-muted-foreground",
				children: hint
			})
		]
	});
};
var EmptyState = ({ children, className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground", className),
	children
});
var ErrorState = ({ detail, onRetry, className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	role: "alert",
	className: cn("rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-4 text-sm text-destructive flex flex-wrap items-center gap-3", className),
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-medium",
			children: UNAVAILABLE_LABEL
		}),
		detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-destructive/80",
			children: detail
		}),
		onRetry && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			variant: "outline",
			onClick: onRetry,
			className: "ml-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5 mr-1.5" }), " Relancer la lecture"]
		})
	]
});
var LoadingState = ({ label = "Chargement…", className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	role: "status",
	className: cn("flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground", className),
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
		className: "h-4 w-4 animate-spin",
		"aria-hidden": true
	}), label]
});
var Pager = ({ page, total, onPage }) => {
	const pages = Math.max(1, Math.ceil(total / 24));
	if (pages <= 1) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between gap-2 pt-2 text-sm text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			"Page ",
			page + 1,
			" sur ",
			pages,
			" · ",
			total,
			" éléments"
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "outline",
				disabled: page === 0,
				onClick: () => onPage(page - 1),
				children: "Précédente"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "outline",
				disabled: page >= pages - 1,
				onClick: () => onPage(page + 1),
				children: "Suivante"
			})]
		})]
	});
};
/** Recherche insensible à la casse et aux accents, puis pagination par 24. */
var normalizeSearch = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function usePagedSearch(rows, text) {
	const [query, setQueryRaw] = (0, import_react.useState)("");
	const [page, setPage] = (0, import_react.useState)(0);
	const q = normalizeSearch(query.trim());
	const filtered = q ? rows.filter((r) => normalizeSearch(text(r)).includes(q)) : rows;
	const maxPage = Math.max(0, Math.ceil(filtered.length / 24) - 1);
	const current = Math.min(page, maxPage);
	const visible = filtered.slice(current * 24, (current + 1) * 24);
	const setQuery = (v) => {
		setQueryRaw(v);
		setPage(0);
	};
	return {
		query,
		setQuery,
		page: current,
		setPage,
		filtered,
		visible,
		total: filtered.length
	};
}
var SearchInput = ({ value, onChange, placeholder = "Rechercher", className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
	type: "search",
	"aria-label": placeholder,
	placeholder,
	value,
	onChange: (e) => onChange(e.target.value),
	className: cn("max-w-xs", className)
});
//#endregion
export { Pager as a, usePagedSearch as c, LoadingState as i, ErrorState as n, SearchInput as o, KpiTile as r, normalizeSearch as s, EmptyState as t };
