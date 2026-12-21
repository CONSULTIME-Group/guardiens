import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as CITIES } from "./cities-Da6pwi49.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/HouseSittingHub-BEOKhnej.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SITE = "https://guardiens.fr";
/**
* Hub `/house-sitting` : point d'entrée unique des 56 pages villes du silo
* house-sitting, groupées par département. Auparavant cette racine renvoyait
* une 404, ce qui laissait les pages villes sans parent dans l'arborescence.
*/
var HouseSittingHub = () => {
	const { data: dbCities = [], isLoading } = useQuery({
		queryKey: ["house-sitting-hub-cities"],
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_city_pages").select("city, slug, department").eq("published", true).not("slug", "like", "test-%").order("city");
			if (error) throw error;
			return data || [];
		}
	});
	const grouped = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		const push = (row) => {
			const dept = row.department || "Autres";
			const list = map.get(dept) || [];
			if (!list.some((c) => c.slug === row.slug)) list.push(row);
			map.set(dept, list);
		};
		for (const c of CITIES) push({
			city: c.name,
			slug: c.slug,
			department: c.department
		});
		for (const c of dbCities) push(c);
		return Array.from(map.entries()).map(([dept, cities]) => [dept, cities.sort((a, b) => a.city.localeCompare(b.city, "fr"))]).sort((a, b) => a[0].localeCompare(b[0], "fr"));
	}, [dbCities]);
	const jsonLd = [{
		"@context": "https://schema.org",
		"@type": "ItemList",
		name: "Villes couvertes par Guardiens",
		numberOfItems: grouped.reduce((n, [, cities]) => n + cities.length, 0),
		itemListElement: grouped.flatMap(([, cities]) => cities).map((c, i) => ({
			"@type": "ListItem",
			position: i + 1,
			name: `House-sitting ${c.city}`,
			url: `${SITE}/house-sitting/${c.slug}`
		}))
	}];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Home sitter en France, home sitting ville par ville | Guardiens",
		description: "Trouvez un home sitter de confiance en France. Le home sitting ville par ville, rencontre conseillée avant une garde, avis croisés, gardiens près de chez vous.",
		path: "/house-sitting",
		jsonLd
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "House-sitting" }] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-10 md:py-14",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-3xl md:text-5xl font-bold text-foreground mb-5",
						children: "Home sitting en France : trouvez votre home sitter, ville par ville"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg text-muted-foreground max-w-3xl leading-relaxed",
						children: "Le home sitting, c'est confier sa maison et ses animaux à un home sitter de confiance qui s'installe chez vous pendant votre absence. Vos animaux restent dans leur environnement, votre logement reste habité. Guardiens couvre la France entière : choisissez votre ville pour voir les home sitters inscrits près de chez vous et les gardes ouvertes."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/departement",
								className: "text-primary hover:underline",
								children: "Voir l'index des départements"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/annonces",
								className: "text-primary hover:underline",
								children: "Toutes les annonces de garde"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/actualites/comment-devenir-home-sitter-france-guide-debutant",
								className: "text-primary hover:underline",
								children: "Devenir home-sitter"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/gardiennage-maison-quebec",
								className: "text-primary hover:underline",
								children: "Gardiennage de maison au Québec"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "max-w-5xl mx-auto px-4 pb-16",
				children: isLoading && grouped.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-8 w-1/3" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full" })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-8",
					children: grouped.map(([dept, cities]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-border pt-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl font-bold text-foreground mb-3",
							children: dept
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "grid grid-cols-2 md:grid-cols-4 gap-2",
							children: cities.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: `/house-sitting/${c.slug}`,
								className: "text-sm text-primary hover:underline",
								children: ["House-sitting ", c.city]
							}) }, c.slug))
						})]
					}, dept))
				})
			})
		]
	})] });
};
//#endregion
export { HouseSittingHub as default };
