import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { f as associationSpeciesLabel, m as associationTypeLabel } from "./associationLabels-C9zw97pr.mjs";
import { t as PUBLIC_ASSOCIATION_COLUMNS } from "./types-sDY5_M_u.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DepartmentAssociations-Dj0dMGiX.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Bloc de maillage : associations publiées du département.
* Rendu uniquement quand au moins une fiche existe.
*/
var DepartmentAssociations = ({ departementCode, departementName }) => {
	const key = departementCode || departementName || null;
	const { data = [] } = useQuery({
		queryKey: [
			"department-associations",
			departementCode,
			departementName
		],
		enabled: !!key,
		staleTime: 6e5,
		queryFn: async () => {
			let query = supabase.from("public_animal_associations").select(PUBLIC_ASSOCIATION_COLUMNS);
			query = departementCode ? query.eq("departement_code", departementCode) : query.eq("departement_name", departementName);
			const { data } = await query.order("name");
			return data ?? [];
		}
	});
	if (!key || data.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "max-w-5xl mx-auto px-4 py-8 border-t border-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-xl font-semibold text-foreground mb-4",
				children: "Associations à soutenir près de chez vous"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: data.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/associations/${a.slug}`,
					className: "block group",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "h-full transition-shadow group-hover:shadow-md",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-sm text-foreground",
									children: a.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: [
										associationTypeLabel(a.association_type),
										" · ",
										a.city
									]
								}),
								a.species.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: a.species.map((s) => associationSpeciesLabel(s)).join(", ")
								})
							]
						})
					})
				}, a.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/associations",
				className: "mt-4 inline-block text-sm text-primary hover:underline",
				children: "Toutes les associations →"
			})
		]
	});
};
//#endregion
export { DepartmentAssociations as t };
