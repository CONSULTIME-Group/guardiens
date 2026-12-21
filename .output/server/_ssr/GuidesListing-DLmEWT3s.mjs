import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as LookFold } from "./LookFold-CeoG7Uzf.mjs";
import { n as countryLabel } from "./source-CVoJP8vm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GuidesListing-DLmEWT3s.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"guides\":{\"meta_title\":\"Guides locaux pet sitting, Parcs, vétos, cafés dog-friendly | Guardiens\",\"meta_description\":\"Guides pratiques pour gardiens d'animaux : parcs dog-friendly, vétérinaires, cafés accueillants, sentiers de balade. Tout savoir avant d'arriver dans une nouvelle ville.\",\"breadcrumb\":\"Guides locaux\",\"title\":\"Guides locaux\",\"subtitle\":\"Où promener, où soigner, où bruncher, tout ce qu'un gardien doit savoir en arrivant dans une nouvelle ville.\",\"search_placeholder\":\"Rechercher une ville...\",\"all_departments\":\"Tous les départements\",\"empty_default\":\"Aucun guide disponible pour le moment.\",\"empty_search\":\"Aucun guide ne correspond à votre recherche.\",\"places_count\":\"{{n}} lieux référencés\",\"header_alt\":\"Guide local Guardiens\"}}"), true, true);
/**
* Liste des guides locaux (lot GL4, 14/10/2026) : groupes et nombre de lieux
* affichés, alignés sur la page de chaque guide (src/lib/guidePlaces.ts).
*/
var OVERSEAS_NAMES = {
	"987": "Polynésie française",
	"988": "Nouvelle-Calédonie",
	"975": "Saint-Pierre-et-Miquelon",
	"986": "Wallis-et-Futuna"
};
/** Groupe : département en France, nom du pays ailleurs, vide sinon. */
function guideGroupLabel(g) {
	const c = (g.country || "FR").toUpperCase();
	if (c !== "FR") return countryLabel(c);
	const d = (g.department ?? "").trim();
	return /^\d{2,3}$|^2[AB]$/i.test(d) ? DEPT_NAMES[d.toUpperCase()] ?? OVERSEAS_NAMES[d] ?? d : d;
}
/** Lieux affichés par guide : les seuls lieux sourcés pour un guide sourcé ou à l'étranger. */
function visiblePlaceCounts(guides, places) {
	const sourcedOnly = new Set(guides.filter((g) => g.places_sourced_at || g.country && g.country.toUpperCase() !== "FR").map((g) => g.id));
	const counts = {};
	for (const p of places) {
		if (sourcedOnly.has(p.city_guide_id) && !p.source_url) continue;
		counts[p.city_guide_id] = (counts[p.city_guide_id] ?? 0) + 1;
	}
	return counts;
}
var guideHeaderImg = "https://erhccyqevdyevpyctsjj.supabase.co/storage/v1/object/public/property-photos/misc/guide-header.webp";
var GuidesListing = () => {
	const { t } = useTranslation();
	useNavigate$1();
	const [search, setSearch] = (0, import_react.useState)("");
	const [selectedDept, setSelectedDept] = (0, import_react.useState)("all");
	const { data: guides = [], isLoading, isError, isFetching, refetch } = useQuery({
		queryKey: ["city-guides-listing"],
		queryFn: async () => {
			const { data, error } = await supabase.from("city_guides").select("*").eq("published", true).order("city").order("id");
			if (error) throw error;
			return data || [];
		}
	});
	const { data: placeRows = [] } = useQuery({
		queryKey: ["guide-place-counts", "visible"],
		queryFn: async () => {
			const out = [];
			for (let from = 0; from < 2e4; from += 1e3) {
				const { data, error } = await supabase.from("city_guide_places").select("city_guide_id, source_url").order("id").range(from, from + 999);
				if (error) throw error;
				const rows = data || [];
				out.push(...rows);
				if (rows.length < 1e3) break;
			}
			return out;
		}
	});
	const placeCounts = (0, import_react.useMemo)(() => visiblePlaceCounts(guides, placeRows), [guides, placeRows]);
	const getPlaceCount = (guideId) => placeCounts[guideId] ?? 0;
	const allDepartments = (0, import_react.useMemo)(() => [...new Set(guides.map((g) => guideGroupLabel(g)).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr")), [guides]);
	const filteredGuides = (0, import_react.useMemo)(() => {
		let result = guides;
		if (selectedDept !== "all") result = result.filter((g) => guideGroupLabel(g) === selectedDept);
		if (search.trim()) {
			const q = search.toLowerCase().trim();
			result = result.filter((g) => g.city.toLowerCase().includes(q) || guideGroupLabel(g).toLowerCase().includes(q));
		}
		return result;
	}, [
		guides,
		search,
		selectedDept
	]);
	const departments = [...new Set(filteredGuides.map((g) => guideGroupLabel(g)))].sort((a, b) => Number(a === "") - Number(b === "") || a.localeCompare(b, "fr"));
	const lookPhone = useIsMobile() && isLookOn();
	const lookFiltered = search.trim() !== "" || selectedDept !== "all";
	const lookRow = (guide) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: `/guides/${guide.slug}`,
		className: "flex min-h-[60px] items-center gap-3 border-b border-border py-2 text-foreground no-underline",
		"data-testid": "guide-look-row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex min-w-0 flex-1 flex-col",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[17px] font-semibold",
				children: guide.city
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[15px] text-muted-foreground",
				children: t("guides.places_count", { n: getPlaceCount(guide.id) })
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
			className: "h-[22px] w-[22px] shrink-0 text-muted-foreground",
			"aria-hidden": "true"
		})]
	}, guide.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: t("guides.meta_title"),
		description: t("guides.meta_description"),
		path: "/guides",
		noindex: true,
		statusCode: 503,
		noCanonical: true,
		ready: !isFetching
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: t("guides.meta_title"),
		description: t("guides.meta_description"),
		path: "/guides",
		ready: !isLoading
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: t("guides.breadcrumb") }] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative border-b border-border overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: guideHeaderImg,
						alt: t("guides.header_alt"),
						className: "w-full h-full object-cover"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-background/90 via-background/70 to-background/40" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative max-w-5xl mx-auto px-4 py-8 sm:py-14 md:py-20 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl sm:text-4xl font-bold text-foreground mb-3",
						children: t("guides.title")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground text-base md:text-lg max-w-xl",
						children: t("guides.subtitle")
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-5xl mx-auto px-4 py-6 md:py-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row gap-3 mb-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: t("guides.search_placeholder"),
							value: search,
							onChange: (e) => setSearch(e.target.value),
							className: "pl-9"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: selectedDept,
						onValueChange: setSelectedDept,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-full sm:w-56",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: t("guides.all_departments") })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: t("guides.all_departments")
						}), allDepartments.map((dept) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: dept,
							children: dept
						}, dept))] })]
					})]
				}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
					children: [
						1,
						2,
						3,
						4,
						5,
						6
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-48 bg-muted animate-pulse rounded-xl" }, i))
				}) : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center py-12 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Les guides n'ont pas pu être chargés. Réessayez dans un instant."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => refetch(),
						disabled: isFetching,
						children: "Réessayer"
					})]
				}) : filteredGuides.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-muted-foreground py-12",
					children: guides.length === 0 ? t("guides.empty_default") : t("guides.empty_search")
				}) : lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-testid": "guides-look",
					children: departments.map((dept, index) => {
						const deptGuides = filteredGuides.filter((g) => guideGroupLabel(g) === dept);
						const rows = deptGuides.map(lookRow);
						if (lookFiltered) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mb-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mb-1 font-heading text-xl font-semibold text-foreground",
								children: dept || "Autres destinations"
							}), rows]
						}, dept || "autres");
						const names = deptGuides.map((g) => g.city);
						const sub = `${names.length === 1 ? "1 guide" : `${names.length} guides`} : ${names.slice(0, 3).join(", ")}${names.length > 3 ? "…" : ""}`;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
							id: `dept-${dept || "autres"}`,
							title: !dept ? "Autres destinations" : /^\d/.test(dept) ? `Département ${dept}` : dept,
							sub,
							last: index === departments.length - 1,
							children: rows
						}, dept || "autres");
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-10",
					children: departments.map((dept) => {
						const deptGuides = filteredGuides.filter((g) => guideGroupLabel(g) === dept);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl font-semibold text-foreground mb-4",
							children: dept || "Autres destinations"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
							children: deptGuides.map((guide) => {
								const count = getPlaceCount(guide.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/guides/${guide.slug}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
										className: "h-full hover:shadow-md transition-shadow border-border",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "p-5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start gap-3 mb-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-5 w-5 text-primary" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-semibold text-foreground",
													children: guide.city
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground",
													children: t("guides.places_count", { n: count })
												})] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-muted-foreground italic line-clamp-2",
												children: guide.ideal_for
											})]
										})
									})
								}, guide.id);
							})
						})] }, dept || "autres");
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify({
					"@context": "https://schema.org",
					"@type": "CollectionPage",
					name: "Guides locaux pour pet sitters et house sitters",
					description: "Collection de guides pratiques par ville : parcs, vétérinaires, cafés dog-friendly, sentiers de balade pour les gardiens d'animaux.",
					url: "https://guardiens.fr/guides",
					isPartOf: {
						"@type": "WebSite",
						name: "Guardiens",
						url: "https://guardiens.fr"
					},
					numberOfItems: filteredGuides.length,
					mainEntity: {
						"@type": "ItemList",
						numberOfItems: guides.length,
						itemListElement: guides.map((g, i) => ({
							"@type": "ListItem",
							position: i + 1,
							url: `https://guardiens.fr/guides/${g.slug}`,
							name: g.city
						}))
					}
				}) }
			})
		]
	})] });
};
//#endregion
export { GuidesListing as default };
