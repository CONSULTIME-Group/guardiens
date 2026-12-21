import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { i as normalizeDeclaredSourceRows, r as declaredSourceLabel } from "./declaredSource-DFVbpfDk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DeclaredSourcesCard-CuQtEjM8.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SRC4 (16/11/2026) : réponses à « Comment avez-vous connu Guardiens ? »,
* lues par admin_declared_sources sur la même cohorte que « Inscriptions par canal ».
*/
function DeclaredSourcesCard({ range }) {
	const { data, isLoading, isError } = useQuery({
		queryKey: [
			"admin-declared-sources",
			range.from,
			range.to
		],
		staleTime: 3e5,
		queryFn: async () => {
			const { data: rows, error } = await supabase.rpc("admin_declared_sources", {
				p_from: range.from,
				p_to: range.to
			});
			if (error) {
				reportAdminReadError("Comment ils nous ont connus", error);
				throw error;
			}
			return normalizeDeclaredSourceRows(rows);
		}
	});
	const rows = data ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "declared-sources-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Comment ils nous ont connus"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Réponse des membres à l'étape d'accueil (facultative, une seule réponse), suivie depuis le 16/11/2026. Elle complète le canal mesuré : partage privé, bouche à oreille, nom tapé après une vidéo."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "py-8 flex items-center justify-center text-muted-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" })
		}) : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-6 text-center text-sm text-destructive",
			children: UNAVAILABLE_LABEL
		}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-6 text-center text-sm text-muted-foreground",
			children: "Aucune inscription sur la période."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Réponse" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Inscrits"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Avec annonce publiée"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
				"data-testid": `declared-source-${r.answer}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-medium",
						children: declaredSourceLabel(r.answer === "sans_reponse" ? null : r.answer)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right tabular-nums",
						children: r.members
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right tabular-nums",
						children: r.with_published_sit
					})
				]
			}, r.answer)) })] })
		}) })]
	});
}
//#endregion
export { DeclaredSourcesCard, DeclaredSourcesCard as default };
