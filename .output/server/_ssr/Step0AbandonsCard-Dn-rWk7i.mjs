import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { n as aggregateStep0Abandons } from "./sitCreateAbandon-CPJ30w8T.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Step0AbandonsCard-Dn-rWk7i.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot P2 (arène du 19/10/2026) : abandons à l'étape 0 « L'essentiel » de la
* création d'annonce, par dernier champ touché, sur 30 jours. Lecture seule
* de analytics_events (sits_create_abandoned, étape 0), paginée.
*/
function Step0AbandonsCard() {
	const since = (0, import_react.useMemo)(() => (/* @__PURE__ */ new Date(Date.now() - 2592e6)).toISOString(), []);
	const { data, isLoading, isError } = useQuery({
		queryKey: ["admin-step0-abandons", since],
		staleTime: 3e5,
		queryFn: async () => {
			try {
				const res = await fetchAllRows((from, to) => supabase.from("analytics_events").select("metadata").eq("event_type", "sits_create_abandoned").eq("metadata->>step", "0").gte("created_at", since).order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to));
				return {
					rows: aggregateStep0Abandons(res.rows.map((r) => r.metadata)),
					truncated: res.truncated
				};
			} catch (error) {
				reportAdminReadError("Abandons à l'étape 0", error);
				throw error;
			}
		}
	});
	const rows = data?.rows ?? [];
	const total = rows.reduce((n, r) => n + r.count, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "step0-abandons-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Abandons à l'étape 0, par dernier champ touché, 30 jours"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Création d'annonce quittée à l'étape « L'essentiel » sans publication (sits_create_abandoned). Le champ indiqué est le dernier touché avant la sortie ; la colonne Brouillon compte les sorties après un enregistrement réussi du brouillon."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "py-8 flex items-center justify-center text-muted-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" })
		}) : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-6 text-center text-sm text-destructive",
			children: UNAVAILABLE_LABEL
		}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-6 text-center text-sm text-muted-foreground",
			children: "Aucun abandon à l'étape 0 sur 30 jours."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dernier champ touché" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Abandons"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Part"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Brouillon enregistré"
			})
		] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-sm",
				children: r.label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-right tabular-nums",
				children: r.count.toLocaleString("fr-FR")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-right tabular-nums text-muted-foreground",
				children: total > 0 ? `${Math.round(r.count / total * 100)} %` : "·"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-right tabular-nums",
				children: r.bucket === "before_measure" ? "·" : r.draftSaved.toLocaleString("fr-FR")
			})
		] }, r.bucket)) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 text-xs text-muted-foreground",
			children: [
				total.toLocaleString("fr-FR"),
				" abandons à l'étape 0. Un même membre peut sortir plusieurs fois.",
				data?.truncated ? " Données partielles : plafond de lecture atteint." : ""
			]
		})] }) })]
	});
}
//#endregion
export { Step0AbandonsCard, Step0AbandonsCard as default };
