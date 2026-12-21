import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as departmentIn } from "./departmentGrammar-2pKaQZP9.mjs";
import { t as deptCodeFromName } from "./deptLookup-CuKtk1er.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DepartmentsIndex-BLGi1drO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SITE = "https://guardiens.fr";
/**
* Index `/departement` : porte d'entrée des 101 pages départements, jusqu'ici
* découvrables uniquement via le sitemap.
*/
var DepartmentsIndex = () => {
	const { data: depts = [], isLoading } = useQuery({
		queryKey: ["departments-index"],
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_department_pages").select("slug, department").eq("published", true).order("department");
			if (error) throw error;
			return data || [];
		}
	});
	const grouped = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const d of depts) {
			const letter = (d.department || "?").normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase();
			const list = map.get(letter) || [];
			list.push(d);
			map.set(letter, list);
		}
		return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], "fr"));
	}, [depts]);
	const jsonLd = [{
		"@context": "https://schema.org",
		"@type": "ItemList",
		name: "Départements couverts par Guardiens",
		numberOfItems: depts.length,
		itemListElement: depts.map((d, i) => ({
			"@type": "ListItem",
			position: i + 1,
			name: `Garde d'animaux, de maison et de jardin ${departmentIn(d.department)}`,
			url: `${SITE}/departement/${d.slug}`
		}))
	}];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Garde d'animaux à domicile, maison et jardin, house-sitting par département | Guardiens",
		description: "Les 101 départements français couverts par Guardiens. Trouvez un gardien pour votre maison, vos animaux et votre jardin dans votre département, ou proposez vos services près de chez vous.",
		path: "/departement",
		jsonLd
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Départements" }] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-10 md:py-14",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-3xl md:text-5xl font-bold text-foreground mb-5",
						children: "La garde d'animaux département par département"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg text-muted-foreground max-w-3xl leading-relaxed",
						children: "Guardiens fonctionne partout en France, du littoral aux zones de montagne. Chaque page département recense les villes couvertes, les gardiens inscrits et les guides locaux rédigés à partir de gardes réelles. Choisissez le vôtre pour voir ce qui s'y passe."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/house-sitting",
								className: "text-primary hover:underline",
								children: "Voir l'index des villes"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/guides",
								className: "text-primary hover:underline",
								children: "Tous les guides locaux"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/actualites/comment-devenir-home-sitter-france-guide-debutant",
								className: "text-primary hover:underline",
								children: "Devenir home-sitter"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "max-w-5xl mx-auto px-4 pb-16",
				children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-8 w-1/4" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full" })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-8",
					children: grouped.map(([letter, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-border pt-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl font-bold text-foreground mb-3",
							children: letter
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "grid grid-cols-2 md:grid-cols-3 gap-2",
							children: list.map((d) => {
								const code = deptCodeFromName(d.department);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: `/departement/${d.slug}`,
									className: "text-sm text-primary hover:underline",
									children: [d.department, code ? ` (${code})` : ""]
								}) }, d.slug);
							})
						})]
					}, letter))
				})
			})
		]
	})] });
};
//#endregion
export { DepartmentsIndex as default };
