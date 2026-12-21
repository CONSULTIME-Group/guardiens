import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { r as Navigate, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as Building2 } from "../_libs/lucide-react20.mjs";
import { t as ClipboardList } from "../_libs/lucide-react45.mjs";
import { t as Compass } from "../_libs/lucide-react49.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as PublicLoadError } from "./ErrorPage-D1Mhq6bh.mjs";
import { r as interpolatePlaceholders } from "./contentPlaceholders-CMeAO4IH.mjs";
import NotFound from "./NotFound-aIkpHi4m.mjs";
import { t as useContentStats } from "./useContentStats-B4jCHT2o.mjs";
import { t as buildOgImageUrl } from "./ogImage-CQ_9zFpp.mjs";
import { t as ShareLink } from "./ShareLink-CbEjFjUC.mjs";
import { i as rewriteDepartmentMention, n as departmentInCapitalized, r as departmentOf, t as departmentIn } from "./departmentGrammar-2pKaQZP9.mjs";
import { t as DepartmentAssociations } from "./DepartmentAssociations-Dj0dMGiX.mjs";
import { n as neighborDeptNames } from "./deptLookup-CuKtk1er.mjs";
import { t as countLabel } from "./pluralizeFr-BNkceSjT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DepartmentPage-mP6b5t0_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Bloc de maillage horizontal : les départements limitrophes réellement
* publiés. L'adjacence vient des frontières administratives officielles
* (src/data/departmentAdjacency.ts), pas d'une approximation par distance.
*/
var NeighborDepartments = ({ department }) => {
	const names = neighborDeptNames(department);
	const { data: pages = [] } = useQuery({
		queryKey: ["neighbor-departments", department],
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_department_pages").select("slug, department").in("department", names).eq("published", true).order("department");
			if (error) throw error;
			return data || [];
		},
		enabled: names.length > 0
	});
	if (pages.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "max-w-5xl mx-auto px-4 py-10 border-t border-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-2xl font-bold text-foreground mb-3",
				children: "Les départements limitrophes"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mb-5",
				children: "Beaucoup de gardes se jouent à quelques dizaines de kilomètres, parfois de l'autre côté d'une frontière départementale. Voici ce qui se passe juste à côté."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-2",
				children: pages.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/departement/${p.slug}`,
					className: "text-sm text-primary hover:underline",
					children: p.department
				}) }, p.slug))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/departement",
						className: "text-primary hover:underline",
						children: "Index des départements"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/house-sitting",
						className: "text-primary hover:underline",
						children: "Index des villes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/actualites/comment-devenir-home-sitter-france-guide-debutant",
						className: "text-primary hover:underline",
						children: "Devenir home-sitter"
					})
				]
			})
		]
	});
};
/**
* Gardiens d'un département, lus dans la vue publique `public_profiles`
* uniquement (prénom et ville, déjà publics sur /gardiens/:id). Aucun
* filtre de vivier (ni complétion, ni vérification, ni prénom renseigné) :
* tri par identité vérifiée, puis avatar_url non nul d'abord (à l'intérieur,
* ordre alphabétique de l'adresse de l'image, sans signification, seulement
* stable), puis identifiant, puis plafond. Le nombre réel est renvoyé pour le
* lien vers la liste complète.
*/
function useDepartmentPublicSitters(departmentName) {
	const { data, isLoading, isFetched, isError } = useQuery({
		queryKey: ["department-public-sitters", departmentName],
		enabled: !!departmentName,
		staleTime: 3e5,
		retry: 1,
		queryFn: async () => {
			const { data: dept, error: deptError } = await supabase.from("departements").select("code").eq("nom", departmentName).maybeSingle();
			const code = dept?.code ?? null;
			if (deptError) throw deptError;
			if (!code) return {
				sitters: [],
				total: 0
			};
			const { data: rows, count, error } = await supabase.from("public_profiles").select("id, first_name, city", { count: "exact" }).in("role", ["sitter", "both"]).eq("departement_code", code).order("identity_verified", {
				ascending: false,
				nullsFirst: false
			}).order("avatar_url", {
				ascending: true,
				nullsFirst: false
			}).order("id", { ascending: true }).limit(12);
			if (error) throw error;
			return {
				sitters: rows ?? [],
				total: count ?? 0
			};
		}
	});
	return {
		sitters: data?.sitters ?? [],
		total: data?.total ?? 0,
		isLoading: !!departmentName && (isLoading || !isFetched),
		isError
	};
}
/** Libellé affiché : prénom public, repli neutre si absent (jamais d'identifiant). */
var sitterLinkLabel = (s) => {
	const name = publicFirstName(s.first_name) || "Gardien inscrit";
	return s.city ? `${name}, ${s.city}` : name;
};
/** Liens HTML vers les fiches publiques des gardiens du département. */
var DepartmentSitterLinks = ({ deptIn, sitters, total, isError = false }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "max-w-5xl mx-auto px-4 py-6 md:py-10 border-t border-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-heading text-2xl font-bold text-foreground mb-4",
				children: ["Des gardiens inscrits ", deptIn]
			}),
			isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "La liste des gardiens n'a pas pu être chargée."
			}) : sitters.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"Aucun gardien n'est encore inscrit ",
					deptIn,
					"."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-2",
				children: sitters.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/gardiens/${s.id}`,
					className: "text-sm text-primary hover:underline",
					children: sitterLinkLabel(s)
				}) }, s.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/recherche-gardiens",
					className: "text-primary hover:underline",
					children: "Voir tous les gardiens"
				}), !isError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-muted-foreground",
					children: [
						" (",
						total,
						" inscrits ",
						deptIn,
						")"
					]
				})]
			})
		]
	});
};
/**
* @param {{ noindex?: boolean | null } | null | undefined} page
* @param {number} publishedCityCount
* @returns {boolean}
*/
function isDepartmentIndexable(page, publishedCityCount) {
	if (!page || page.noindex === true) return false;
	return Number(publishedCityCount) > 0;
}
/**
* Slug ASCII : minuscules, accents retirés, tout autre caractère en tiret.
* Sert à rattraper une adresse saisie avec accents (« /departement/isère »).
*/
function asciiSlug(input) {
	return (input ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
var DepartmentPage = () => {
	const { slug } = useParams$1();
	const { data: page, isLoading, isError: pageFailed } = useQuery({
		queryKey: ["department-page", slug],
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_department_pages").select("*").eq("slug", slug).eq("published", true).maybeSingle();
			if (error) throw error;
			return data;
		},
		enabled: !!slug
	});
	const { data: departmentRedirect, isError: redirectFailed } = useQuery({
		queryKey: ["department-redirect", slug],
		enabled: !!slug && !isLoading && !pageFailed && !page,
		staleTime: 3e5,
		queryFn: async () => {
			const plain = asciiSlug(slug);
			if (plain && plain !== slug) {
				const { data: plainPage, error: plainError } = await supabase.from("seo_department_pages").select("slug").eq("slug", plain).eq("published", true).maybeSingle();
				if (plainError) throw plainError;
				if (plainPage) return plain;
			}
			let current = slug;
			const visited = /* @__PURE__ */ new Set([current]);
			for (let i = 0; i < 5; i++) {
				const { data, error } = await supabase.from("redirects").select("slug_to").eq("scope", "department").eq("slug_from", current).maybeSingle();
				if (error) throw error;
				if (!data?.slug_to || visited.has(data.slug_to)) break;
				current = data.slug_to;
				visited.add(current);
				if (current.startsWith("/")) break;
			}
			return current !== slug ? current : null;
		}
	});
	const { data: cityPages = [], isLoading: citiesLoading, isError: citiesFailed } = useQuery({
		queryKey: ["department-cities", page?.department],
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_city_pages").select("id, city, slug, sitter_count, active_sits_count").eq("department", page.department).eq("published", true).not("slug", "like", "test-%").order("city");
			if (error) throw error;
			return data || [];
		},
		enabled: !!page?.department
	});
	const deptSitters = useDepartmentPublicSitters(page?.department);
	const { values: contentStats, isLoading: contentStatsLoading } = useContentStats({ departmentSlug: slug ?? null });
	const introText = (0, import_react.useMemo)(() => page?.intro_text ? interpolatePlaceholders(page.intro_text, contentStats ?? {}) : page?.intro_text, [page, contentStats]);
	const highlightsText = (0, import_react.useMemo)(() => page?.highlights ? interpolatePlaceholders(page.highlights, contentStats ?? {}) : page?.highlights, [page, contentStats]);
	const { data: guides = [] } = useQuery({
		queryKey: ["department-guides", page?.department],
		queryFn: async () => {
			const { data, error } = await supabase.from("city_guides").select("id, city, slug").eq("department", page.department).eq("published", true).order("city");
			if (error) throw error;
			return data || [];
		},
		enabled: !!page?.department
	});
	if (pageFailed || redirectFailed || citiesFailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicLoadError, {});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-5xl mx-auto px-4 py-16",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-3/4 mb-4" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full mb-8" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-3 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" })
					]
				})
			]
		})
	});
	if (!page) {
		if (departmentRedirect === void 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-screen bg-background",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-5xl mx-auto px-4 py-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-3/4 mb-4" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full mb-8" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-3 gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" })
						]
					})
				]
			})
		});
		if (departmentRedirect) {
			const target = departmentRedirect.startsWith("/") ? departmentRedirect : `/departement/${departmentRedirect}`;
			const isPrerender = typeof navigator !== "undefined" && /Prerender/i.test(navigator.userAgent);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Page département déplacée",
				description: "Cette page a été regroupée avec la page correspondante.",
				path: target,
				canonical: `https://guardiens.fr${target}`,
				statusCode: 301,
				prerenderHeader: `Location: https://guardiens.fr${target}`
			}), !isPrerender && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
				to: target,
				replace: true
			})] });
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	}
	const deptIn = departmentIn(page.department);
	const deptInCap = departmentInCapitalized(page.department);
	const deptOf = departmentOf(page.department);
	const h1Title = rewriteDepartmentMention(page.h1_title, page.department);
	const metaTitle = page.meta_title ? rewriteDepartmentMention(page.meta_title, page.department) : `Garde d'animaux et de maison ${deptIn}, house-sitting entre particuliers | Guardiens`;
	const metaDescription = page.meta_description ? rewriteDepartmentMention(page.meta_description, page.department) : `Trouvez un gardien pour vos animaux et votre maison ${deptIn}. Garde d'animaux, de maison et de jardin entre particuliers. Guardiens est gratuit. ${countLabel(cityPages.length, "ville couverte")} sur Guardiens.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: metaTitle,
		description: metaDescription,
		path: `/departement/${page.slug}`,
		noindex: !isDepartmentIndexable(page, cityPages.length),
		image: buildOgImageUrl({
			title: page.department,
			subtitle: countLabel(cityPages.length, "ville couverte"),
			kind: "departement"
		}),
		ready: !contentStatsLoading && !deptSitters.isLoading && !citiesLoading
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Départements" }, { label: page.department }] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-8 md:py-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-3xl md:text-5xl font-bold text-foreground mb-6",
						children: h1Title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg text-muted-foreground max-w-3xl leading-relaxed mb-4",
						children: introText
					}),
					highlightsText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base text-foreground/80 max-w-3xl leading-relaxed mb-8",
						children: highlightsText
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareLink, {
							url: `https://guardiens.fr/departement/${page.slug}`,
							title: h1Title,
							text: introText ?? "",
							source: "department_page"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-4 mb-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "secondary",
								className: "text-base px-4 py-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4" }), countLabel(cityPages.length, "ville couverte")]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "secondary",
								className: "text-base px-4 py-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-4 w-4" }), countLabel(guides.length, "guide local")]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "outline",
								className: "text-base px-4 py-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-4 w-4" }), "Inscription avec une adresse email"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inscription",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "lg",
								className: "gap-2",
								children: [
									"Trouver un gardien ",
									deptIn,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inscription",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "lg",
								variant: "outline",
								className: "gap-2",
								children: [
									"Devenir gardien ",
									deptIn,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
								]
							})
						})]
					})
				]
			}),
			cityPages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-heading text-2xl font-bold text-foreground mb-6",
					children: [
						"Villes ",
						deptOf,
						" sur Guardiens"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-4",
					children: cityPages.map((city) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: `/house-sitting/${city.slug}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "hover:shadow-md transition-shadow h-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 mb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-5 w-5 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-semibold text-foreground",
										children: city.city
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3 text-sm text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-3.5 w-3.5" }),
											city.sitter_count,
											" gardiens"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-3.5 w-3.5" }),
											city.active_sits_count,
											" annonces"
										]
									})]
								})]
							})
						})
					}, city.id))
				})]
			}),
			guides.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-heading text-2xl font-bold text-foreground mb-6",
					children: ["Guides locaux ", deptOf]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-4",
					children: guides.map((guide) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: `/guides/${guide.slug}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "hover:shadow-md transition-shadow h-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-5 flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-5 w-5 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-semibold text-foreground",
									children: ["Guide de ", guide.city]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Parcs, balades, vétos, cafés…"
								})] })]
							})
						})
					}, guide.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DepartmentAssociations, { departementName: page.department }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-heading text-2xl font-bold text-foreground mb-4",
						children: [
							"Combien coûte une garde d'animaux ",
							deptIn,
							" ?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base text-foreground/90 leading-relaxed mb-3",
						children: "Guardiens est gratuit, pour tous les membres, et aucune commission n'est prélevée sur les gardes. Le gardien est logé chez vous, l'échange se fait en temps et en services."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base text-foreground/80 leading-relaxed",
						children: "Chez Guardiens, un gardien s'installe chez vous : vos animaux gardent leurs repères, la maison reste habitée pendant votre absence, et la relation se noue directement entre particuliers. Les profils dont l'identité a été validée affichent l'écusson « Identité vérifiée », et les avis de la communauté sont publics. Une rencontre se propose si vous le souhaitez tous les deux."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-heading text-2xl font-bold text-foreground mb-4",
						children: [
							"Comment trouver un gardien fiable ",
							deptIn,
							" ?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-base text-foreground/90 leading-relaxed mb-4",
						children: [
							"Pour trouver un gardien fiable ",
							deptIn,
							", publiez votre annonce sur Guardiens, recevez des candidatures de gardiens de votre secteur, consultez leurs profils et avis, échangez avec eux, puis confirmez la garde. Le processus tient en trois étapes."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-3 gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold text-foreground mb-2",
									children: "1. Publiez votre annonce"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Décrivez votre maison, vos animaux, les dates, vos attentes. Guardiens est gratuit. Précisez votre ville ou commune pour être trouvé par les gardiens à proximité."
								})]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold text-foreground mb-2",
									children: "2. Échangez avec les candidats"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Consultez les profils, l'écusson « Identité vérifiée » quand il est présent, les avis de la communauté, l'expérience animale. Échangez par la messagerie, et rencontrez-vous autour d'un café ou lors d'une visite du logement si vous le souhaitez."
								})]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold text-foreground mb-2",
									children: "3. Confirmez la garde"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Échangez les informations pratiques via la messagerie intégrée : clés, routine de l'animal, contacts du vétérinaire. Un guide de maison optionnel permet de tout centraliser."
								})]
							}) })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-heading text-2xl font-bold text-foreground mb-4",
						children: ["Vétérinaires et cliniques d'urgence ", deptIn]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-base text-foreground/90 leading-relaxed mb-3",
						children: [
							"Chaque garde Guardiens s'accompagne d'un guide de maison où le propriétaire renseigne le vétérinaire habituel, la clinique d'urgence la plus proche et la conduite à tenir en cas d'incident. ",
							deptInCap,
							", les cliniques vétérinaires de garde couvrent la plupart des villes moyennes, avec des permanences 24h/24 dans les chefs-lieux."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-base text-foreground/80 leading-relaxed",
						children: [
							"Consultez ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/observatoire-garde-animaux",
								className: "underline text-primary",
								children: "l'observatoire Guardiens de la garde d'animaux"
							}),
							" pour les chiffres nationaux (densité de vétérinaires, cliniques d'urgence, tarifs moyens). Le réseau ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/gardien-urgence",
								className: "underline text-primary",
								children: "gardien d'urgence"
							}),
							" est à venir : il ouvrira dès que chaque secteur comptera assez de gardiens expérimentés, et il pourra alors relayer votre gardien titulaire en cas d'imprévu majeur."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-2xl font-bold text-foreground mb-4",
						children: "Fiches races populaires"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base text-foreground/80 leading-relaxed mb-4",
						children: "Selon la race de votre animal, les besoins de garde diffèrent : rythme des sorties, sensibilité au stress, comportement en présence d'inconnus. Nos fiches race, nationales, aident les gardiens à préparer chaque mission."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 md:grid-cols-3 gap-3",
						children: [
							{
								slug: "border-collie-guide-race-complet",
								label: "Border Collie"
							},
							{
								slug: "bouledogue-francais-guide-race-complet",
								label: "Bouledogue français"
							},
							{
								slug: "malinois-guide-race-complet",
								label: "Malinois"
							},
							{
								slug: "labrador-retriever-guide-race",
								label: "Labrador Retriever"
							},
							{
								slug: "golden-retriever-guide-race-complet",
								label: "Golden Retriever"
							},
							{
								slug: "maine-coon-guide-race",
								label: "Maine Coon"
							}
						].map((race) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/actualites/${race.slug}`,
							className: "rounded-lg border border-border px-4 py-3 text-sm text-foreground hover:bg-accent transition-colors",
							children: race.label
						}, race.slug))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DepartmentSitterLinks, {
				deptIn,
				sitters: deptSitters.sitters,
				total: deptSitters.total,
				isError: deptSitters.isError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-heading text-2xl font-bold text-foreground mb-8",
					children: [
						"Pourquoi Guardiens ",
						deptIn,
						" ?"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4 md:p-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-8 w-8 text-primary mb-3" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold text-foreground mb-2",
									children: "Proximité"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Des gardiens qui habitent dans votre département. On se connaît, on se fait confiance."
								})
							]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4 md:p-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-8 w-8 text-primary mb-3" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold text-foreground mb-2",
									children: "Confiance"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Écusson « Identité vérifiée » sur les profils validés, avis croisés détaillés, métriques de fiabilité."
								})
							]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4 md:p-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-8 w-8 text-primary mb-3" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold text-foreground mb-2",
									children: "Guardiens est gratuit"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Inscription avec une adresse email. Aucune commission prélevée sur les gardes."
								})
							]
						}) })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeighborDepartments, { department: page.department }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-8 md:py-16 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-4",
						children: ["Rejoignez Guardiens ", deptIn]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mb-8 max-w-xl mx-auto",
						children: "Propriétaire ou gardien, rejoignez un réseau de confiance basé sur la proximité."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/inscription",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "lg",
							className: "gap-2",
							children: ["Créer mon compte ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-3",
						children: "Inscription par email · Guardiens est gratuit"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify({
					"@context": "https://schema.org",
					"@type": "Service",
					name: `Garde d'animaux et de maison ${deptIn}`,
					description: `Garde d'animaux, de maison et de jardin entre particuliers ${deptIn}. Guardiens est gratuit. ${countLabel(cityPages.length, "ville couverte")}.`,
					provider: {
						"@type": "Organization",
						name: "Guardiens",
						url: "https://guardiens.fr"
					},
					areaServed: {
						"@type": "AdministrativeArea",
						name: page.department,
						containedInPlace: {
							"@type": "AdministrativeArea",
							name: page.region || "France"
						}
					},
					serviceType: [
						"Pet sitting",
						"House sitting",
						"Garde d'animaux",
						"Gardiennage de maison",
						"Entretien du jardin pendant une absence"
					],
					offers: {
						"@type": "Offer",
						price: "0",
						priceCurrency: "EUR",
						description: "Guardiens est gratuit."
					}
				}) }
			})
		]
	})] });
};
//#endregion
export { DepartmentPage as default };
