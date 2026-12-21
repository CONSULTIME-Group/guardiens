import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, r as Navigate, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as getOptimizedImageUrl } from "./imageOptim-C27gM3Ui.mjs";
import NotFound from "./NotFound-aIkpHi4m.mjs";
import { t as ArticleCoverFallback } from "./ArticleCoverFallback-Cnk79HqC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/News-BlCmIJ27.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"news\":{\"title\":\"Le journal\",\"subtitle\":\"Conseils, guides et astuces pour les propriétaires et gardiens d'animaux.\",\"meta_description\":\"Conseils house-sitting, guides pratiques, témoignages et actualités de la communauté Guardiens. Tout pour bien préparer une garde.\",\"meta_title_default\":\"Guides & Conseils house-sitting\",\"meta_title_category\":\"{{cat}}, Guides & Conseils\",\"breadcrumb\":\"Le journal\",\"search_placeholder\":\"Rechercher un article…\",\"search_aria\":\"Rechercher dans les articles\",\"reset_filters\":\"Réinitialiser les filtres\",\"all\":\"Tous\",\"new_badge\":\"Nouveau\",\"read\":\"Lire\",\"vie_locale_title\":\"Vie locale & Entraide\",\"vie_locale_subtitle\":\"Des échanges sans argent, des gens du coin qui se rendent service, une autre façon de vivre ensemble.\",\"see_all\":\"Voir tous les articles\",\"empty_search\":\"Aucun article ne correspond à « {{q}} ».\",\"empty_default\":\"Aucun article pour le moment. Revenez bientôt !\",\"error\":\"Impossible de charger les articles. Veuillez réessayer.\",\"retry\":\"Réessayer\",\"pagination_aria\":\"Pagination\",\"prev_page\":\"Page précédente\",\"next_page\":\"Page suivante\",\"page_aria\":\"Page {{n}}\",\"categories\":{\"guide_central\":\"Guides essentiels\",\"guide_race\":\"Races\",\"guide_lieu\":\"Guide lieu\",\"guide_ville\":\"Guide ville\",\"conseil_gardien\":\"Conseils gardiens\",\"conseil_proprio\":\"Conseils propriétaires\",\"conseil\":\"Conseils\",\"temoignage\":\"Témoignage\",\"actualite\":\"Actualité\",\"ville\":\"Villes\",\"thematique\":\"House-sitting\",\"guide_local\":\"Guides locaux\",\"saisonnier\":\"Saisonniers\",\"guide_pratique\":\"Guides pratiques\",\"vie_locale\":\"Vie locale & Entraide\"},\"fr_only_badge\":\"FR\",\"fr_only_title\":\"Disponible seulement en français\",\"only_translated\":\"Uniquement les contenus traduits\"}}"), true, true);
/**
* Pagination du journal (/actualites) par chemin et non par paramètre.
*
* Pourquoi un chemin : le miroir du Worker de prérendu retire toute query
* string avant le rendu robot (liste PRERENDER_KEEP_PARAMS vide). Avec
* `?page=2`, un robot recevait la première page. `/actualites/page/2` garde
* son identité sans dépendre du Worker.
*
* Page 1 : toujours `/actualites`, jamais `/actualites/page/1`.
*/
var NEWS_BASE_PATH = "/actualites";
/**
* Lit le segment `:page`. Renvoie un entier dans [1, NEWS_MAX_PAGE], ou null
* si la valeur n'est pas un entier décimal positif ("1.5", "-1", "abc", "",
* "0", "1e3" sont refusés). Les zéros initiaux ("02") sont acceptés ici et
* normalisés par une redirection côté page. Absent = page 1.
*/
function parseNewsPageParam(raw) {
	if (raw === void 0 || raw === null) return 1;
	if (!/^\d{1,12}$/.test(raw)) return null;
	const n = Number(raw);
	if (!Number.isSafeInteger(n) || n < 1 || n > 1e4) return null;
	return n;
}
/** Vrai si le segment doit être réécrit vers sa forme canonique ("02", "1"). */
function needsNewsPageNormalization(raw, page) {
	if (raw === void 0 || page === null) return false;
	return page === 1 || raw !== String(page);
}
/** Chemin d'une page, filtres conservés en query (catégorie, recherche, langue). */
function newsPageHref(page, search = "") {
	const params = new URLSearchParams(search);
	params.delete("page");
	const qs = params.toString();
	const path = page <= 1 ? NEWS_BASE_PATH : `${NEWS_BASE_PATH}/page/${page}`;
	return qs ? `${path}?${qs}` : path;
}
/**
* Chemin canonique. Une vue filtrée (catégorie ou recherche) garde le
* canonique historique `/actualites` : seule la liste complète se pagine
* en pages indexables distinctes.
*/
function newsCanonicalPath(page, filtered) {
	if (filtered || page <= 1) return NEWS_BASE_PATH;
	return `${NEWS_BASE_PATH}/page/${page}`;
}
/** Vrai si la page demandée dépasse la dernière page connue. */
function isNewsPageOutOfRange(page, totalCount, pageSize) {
	if (page <= 1) return false;
	return page > Math.ceil(Math.max(0, totalCount) / pageSize);
}
var CATEGORY_KEYS = [
	"guide_central",
	"guide_race",
	"guide_lieu",
	"guide_ville",
	"conseil_gardien",
	"conseil_proprio",
	"conseil",
	"temoignage",
	"actualite",
	"ville",
	"thematique",
	"guide_local",
	"saisonnier",
	"guide_pratique",
	"vie_locale"
];
var CATEGORY_COLORS = {
	guide_central: "bg-primary/10 text-primary",
	guide_race: "bg-success-soft text-success",
	guide_lieu: "bg-info-soft text-info",
	guide_ville: "bg-info-soft text-info",
	conseil_gardien: "bg-warning-soft text-warning",
	conseil_proprio: "bg-warning-soft text-warning",
	conseil: "bg-warning-soft text-warning",
	temoignage: "bg-accent text-accent-foreground",
	actualite: "bg-muted text-muted-foreground",
	ville: "bg-info-soft text-info",
	thematique: "bg-secondary text-secondary-foreground",
	guide_local: "bg-secondary text-secondary-foreground",
	saisonnier: "bg-warning-soft text-warning",
	guide_pratique: "bg-success-soft text-success",
	vie_locale: "bg-warning-soft text-warning"
};
var PAGE_SIZE = 9;
var VALID_CATEGORIES = new Set(CATEGORY_KEYS);
function buildPageList(current, total) {
	if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
	const pages = [1];
	const start = Math.max(2, current - 1);
	const end = Math.min(total - 1, current + 1);
	if (start > 2) pages.push("…");
	for (let p = start; p <= end; p++) pages.push(p);
	if (end < total - 1) pages.push("…");
	pages.push(total);
	return pages;
}
function isNew(publishedAt) {
	if (!publishedAt) return false;
	const diff = Date.now() - new Date(publishedAt).getTime();
	return diff >= 0 && diff < 6048e5;
}
var EMPTY_COUNTS = {};
function News() {
	const lookPhone = useIsMobile() && isLookOn();
	const { t, i18n } = useTranslation();
	const tCat = (key) => t(`news.categories.${key}`, { defaultValue: key });
	const [searchParams] = useSearchParams();
	const navigate = useNavigate$1();
	const { page: pageParam } = useParams$1();
	const parsedPage = parseNewsPageParam(pageParam);
	const rawCategory = searchParams.get("categorie") || searchParams.get("cat") || "all";
	const activeCategory = rawCategory === "all" || VALID_CATEGORIES.has(rawCategory) ? rawCategory : "all";
	const currentPage = parsedPage ?? 1;
	const urlSearch = searchParams.get("q") || "";
	const [retryTick, setRetryTick] = (0, import_react.useState)(0);
	const { data: current = null } = useQuery({
		queryKey: [
			"news-list",
			currentPage,
			activeCategory,
			urlSearch.trim(),
			retryTick
		],
		enabled: parsedPage !== null,
		queryFn: async () => {
			try {
				const from = (currentPage - 1) * PAGE_SIZE;
				const to = from + PAGE_SIZE - 1;
				const nowIso = (/* @__PURE__ */ new Date()).toISOString();
				let query = supabase.from("articles").select("id, title, slug, excerpt, cover_image_url, category, tags, city, region, author_name, published_at", { count: "exact" }).eq("published", true).lte("published_at", nowIso).or("noindex.is.null,noindex.eq.false").order("published_at", { ascending: false }).order("id", { ascending: false }).range(from, to);
				if (activeCategory !== "all") query = query.eq("category", activeCategory);
				if (urlSearch.trim()) {
					const escaped = urlSearch.trim().replace(/[%_]/g, "\\$&");
					query = query.or(`title.ilike.%${escaped}%,excerpt.ilike.%${escaped}%`);
				}
				const { data, count, error: qError } = await query;
				if (qError && qError.code === "PGRST103") return {
					articles: [],
					total: 0,
					error: false
				};
				if (qError) return {
					articles: [],
					total: 0,
					error: true
				};
				return {
					articles: data || [],
					total: count || 0,
					error: false
				};
			} catch {
				return {
					articles: [],
					total: 0,
					error: true
				};
			}
		}
	});
	const loading = current === null;
	const error = current?.error ? t("news.error") : null;
	const articles = current?.articles ?? [];
	const totalCount = current?.total ?? 0;
	const [searchInput, setSearchInput] = (0, import_react.useState)(urlSearch);
	(0, import_react.useEffect)(() => {
		setSearchInput(urlSearch);
	}, [urlSearch]);
	(0, import_react.useEffect)(() => {
		const trimmed = searchInput.trim();
		if (trimmed === urlSearch) return;
		const t = setTimeout(() => {
			const next = new URLSearchParams(searchParams);
			if (trimmed) next.set("q", trimmed);
			else next.delete("q");
			navigate(newsPageHref(1, next), { replace: true });
		}, 350);
		return () => clearTimeout(t);
	}, [searchInput]);
	const showVieLocale = activeCategory === "all" && !urlSearch.trim();
	const { data: vieLocaleLoaded = null } = useQuery({
		queryKey: ["news-vie-locale"],
		enabled: showVieLocale,
		queryFn: async () => {
			try {
				const nowIso = (/* @__PURE__ */ new Date()).toISOString();
				const { data, error: vError } = await supabase.from("articles").select("id, title, slug, excerpt, cover_image_url, category, tags, city, region, author_name, published_at").eq("published", true).eq("category", "vie_locale").lte("published_at", nowIso).or("noindex.is.null,noindex.eq.false").order("published_at", { ascending: false }).order("id", { ascending: false }).limit(3);
				return vError ? [] : data || [];
			} catch {
				return [];
			}
		}
	});
	const vieLoaded = vieLocaleLoaded !== null;
	const vieLocaleArticles = showVieLocale ? vieLocaleLoaded ?? [] : [];
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined") window.scrollTo({ top: 0 });
	}, [currentPage]);
	const { data: categoryCounts = EMPTY_COUNTS } = useQuery({
		queryKey: ["news-category-counts"],
		queryFn: async () => {
			try {
				const nowIso = (/* @__PURE__ */ new Date()).toISOString();
				const { data } = await supabase.from("articles").select("category").eq("published", true).lte("published_at", nowIso).or("noindex.is.null,noindex.eq.false");
				const counts = {};
				(data ?? []).forEach((row) => {
					if (!row.category) return;
					counts[row.category] = (counts[row.category] || 0) + 1;
				});
				return counts;
			} catch {
				return {};
			}
		}
	});
	const totalPages = Math.ceil(totalCount / PAGE_SIZE);
	const pageList = (0, import_react.useMemo)(() => buildPageList(currentPage, totalPages), [currentPage, totalPages]);
	const updateParams = (mutate, replace = false) => {
		const next = new URLSearchParams(searchParams);
		mutate(next);
		navigate(newsPageHref(1, next), { replace });
	};
	const featuredIds = (0, import_react.useMemo)(() => new Set(vieLocaleArticles.map((a) => a.id)), [vieLocaleArticles]);
	const visibleArticles = (0, import_react.useMemo)(() => {
		if (activeCategory === "all" && !urlSearch.trim()) return articles.filter((a) => !featuredIds.has(a.id));
		return articles;
	}, [
		articles,
		featuredIds,
		activeCategory,
		urlSearch
	]);
	const CATEGORY_ORDER = [
		"guide_central",
		"thematique",
		"vie_locale",
		"conseil_gardien",
		"conseil_proprio",
		"conseil",
		"guide_race",
		"guide_local",
		"guide_pratique",
		"guide_lieu",
		"saisonnier",
		"actualite"
	];
	const totalArticles = (0, import_react.useMemo)(() => Object.values(categoryCounts).reduce((sum, n) => sum + n, 0), [categoryCounts]);
	const categories = (0, import_react.useMemo)(() => {
		const present = Object.keys(categoryCounts).filter((k) => categoryCounts[k] > 0);
		const ordered = [...CATEGORY_ORDER.filter((k) => present.includes(k)), ...present.filter((k) => !CATEGORY_ORDER.includes(k)).sort()];
		return [{
			key: "all",
			label: t("news.all", "Tous"),
			count: totalArticles
		}, ...ordered.map((k) => ({
			key: k,
			label: tCat(k),
			count: categoryCounts[k]
		}))];
	}, [
		categoryCounts,
		totalArticles,
		i18n.language
	]);
	const metaTitle = activeCategory !== "all" ? t("news.meta_title_category", { cat: tCat(activeCategory) }) : t("news.meta_title_default");
	const metaPath = newsCanonicalPath(currentPage, activeCategory !== "all" || urlSearch.trim() !== "");
	const pageTitleSuffix = currentPage > 1 ? `, page ${currentPage}` : "";
	const hasActiveFilters = urlSearch.trim() !== "" || activeCategory !== "all" || currentPage > 1;
	const resetFilters = () => {
		setSearchInput("");
		const keep = new URLSearchParams();
		const lang = searchParams.get("lang");
		if (lang) keep.set("lang", lang);
		navigate(newsPageHref(1, keep));
	};
	const legacyPage = searchParams.get("page");
	if (legacyPage !== null) {
		const n = parseNewsPageParam(legacyPage);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
			to: newsPageHref(n && !pageParam ? n : currentPage, searchParams),
			replace: true
		});
	}
	if (needsNewsPageNormalization(pageParam, parsedPage)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: newsPageHref(parsedPage, searchParams),
		replace: true
	});
	if (parsedPage === null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	if (current && !current.error && isNewsPageOutOfRange(currentPage, totalCount, PAGE_SIZE)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	const ready = !loading && (!showVieLocale || vieLoaded || Boolean(current?.error));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [current?.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: `${metaTitle}${pageTitleSuffix}`,
		description: t("news.meta_description"),
		path: metaPath,
		noindex: true,
		statusCode: 503,
		noCanonical: true
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: `${metaTitle}${pageTitleSuffix}`,
		description: t("news.meta_description"),
		path: metaPath,
		ready
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-4xl mx-auto px-4 py-4 md:py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: t("news.breadcrumb") }] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-4 md:mb-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl md:text-4xl font-heading font-bold text-foreground mb-2",
						children: t("news.title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground text-base md:text-lg",
						children: t("news.subtitle")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/ressources",
						"data-testid": "news-ressources-link",
						className: "mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline",
						children: ["Modèles à télécharger : accord de garde, livret de la maison, feuilles de score", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row gap-3 mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "search",
						placeholder: t("news.search_placeholder"),
						value: searchInput,
						onChange: (e) => setSearchInput(e.target.value),
						className: "pl-10",
						"aria-label": t("news.search_aria")
					})]
				}), hasActiveFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: resetFilters,
					className: "shrink-0 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}), t("news.reset_filters")]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2 mb-8",
				children: categories.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => updateParams((p) => {
						if (cat.key === "all") {
							p.delete("categorie");
							p.delete("cat");
						} else {
							p.set("categorie", cat.key);
							p.delete("cat");
						}
						p.delete("page");
					}),
					"aria-pressed": activeCategory === cat.key,
					className: `px-4 py-2 rounded-pill text-sm font-medium transition-colors ${activeCategory === cat.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"}`,
					children: [cat.label, typeof cat.count === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-1.5 text-xs opacity-70",
						children: [
							"(",
							cat.count,
							")"
						]
					})]
				}, cat.key))
			}),
			activeCategory === "all" && !urlSearch.trim() && currentPage === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
				className: "mb-8 md:mb-10 rounded-xl border border-primary/20 bg-primary/5 overflow-hidden transition-colors hover:bg-primary/[0.07]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col md:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "md:w-[45%] lg:w-[40%] aspect-[16/9] md:aspect-auto relative overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: "/assets/inventaire-guardiens-france-B9YNl0dn.jpg",
							alt: "Inventaire vivant de Guardiens, couverture",
							className: "w-full h-full object-cover",
							loading: "eager",
							width: 800,
							height: 450
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 p-5 md:p-8 flex flex-col justify-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: "w-fit bg-primary text-primary-foreground",
								children: "Épinglé"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl md:text-2xl font-bold text-foreground leading-tight",
								children: "L'inventaire vivant de Guardiens"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground text-sm md:text-base leading-relaxed",
								children: "Villes couvertes, races documentées, lieux dog-friendly, professionnels : tous nos chiffres mis à jour en direct."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								className: "w-fit gap-2 mt-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/actualites/inventaire-guardiens-france",
									children: ["Voir l'inventaire", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									})]
								})
							})
						]
					})]
				})
			}),
			showVieLocale && vieLocaleArticles.length > 0 && !loading && !error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 md:mb-10 p-4 md:p-6 rounded-xl bg-warning-soft/40",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-lg md:text-xl font-bold mb-1",
						children: t("news.vie_locale_title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground text-sm mb-5",
						children: t("news.vie_locale_subtitle")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid sm:grid-cols-3 gap-4 mb-4",
						children: vieLocaleArticles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/actualites/${a.slug}`,
							className: "group flex gap-3 bg-background rounded-lg p-3 hover:shadow-md transition-shadow",
							children: [a.cover_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: getOptimizedImageUrl(a.cover_image_url, 200, 75),
								alt: a.title,
								className: "w-20 h-20 rounded-lg object-cover flex-shrink-0",
								loading: "lazy",
								width: 80,
								height: 80
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleCoverFallback, {
								title: a.title,
								compact: true,
								className: "w-20 h-20 rounded-lg flex-shrink-0"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-heading text-sm font-semibold line-clamp-2 group-hover:text-primary transition-colors",
									children: a.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground line-clamp-2 mt-1",
									children: a.excerpt
								})]
							})]
						}, a.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: newsPageHref(1, (() => {
							const p = new URLSearchParams(searchParams);
							p.set("categorie", "vie_locale");
							p.delete("cat");
							return p;
						})()),
						className: "text-primary text-sm font-medium hover:underline inline-flex items-center gap-1",
						children: [
							t("news.see_all"),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3 w-3" })
						]
					})
				]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-6 md:grid-cols-2",
				children: [
					1,
					2,
					3,
					4
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-48 w-full" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-20" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-6 w-3/4" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-full" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-2/3" })
						]
					})]
				}, i))
			}) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center py-16 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
						className: "h-10 w-10 text-destructive mx-auto",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-destructive",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setRetryTick((n) => n + 1),
						children: t("news.retry")
					})
				]
			}) : visibleArticles.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center py-16 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground text-base md:text-lg",
					children: urlSearch.trim() ? t("news.empty_search", { q: urlSearch.trim() }) : t("news.empty_default")
				}), hasActiveFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: resetFilters,
					className: "gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}), t("news.reset_filters")]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "m-0 list-none p-0",
				"data-testid": "news-look-list",
				children: visibleArticles.map((article) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "border-b border-border",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: `/actualites/${article.slug}`,
						className: "flex min-h-[96px] items-center gap-3 py-3 text-foreground no-underline",
						children: [article.cover_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: getOptimizedImageUrl(article.cover_image_url, 200, 70),
							alt: "",
							width: 96,
							height: 72,
							loading: "lazy",
							className: "h-[72px] w-[96px] shrink-0 rounded-lg object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleCoverFallback, {
							title: article.title,
							className: "h-[72px] w-[96px] shrink-0 rounded-lg"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex min-w-0 flex-1 flex-col gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "m-0 font-body line-clamp-3 text-[17px] font-semibold leading-snug",
								children: article.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[15px] text-muted-foreground",
								children: [tCat(article.category), article.published_at ? format(new Date(article.published_at), "d MMM yyyy", { locale: fr }) : null].filter(Boolean).join(" · ")
							})]
						})]
					})
				}, article.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-6 md:grid-cols-2",
				children: visibleArticles.map((article) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/actualites/${article.slug}`,
					className: "group",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "overflow-hidden h-full transition-shadow hover:shadow-lg border-border",
						children: [article.cover_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "aspect-[16/9] overflow-hidden bg-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: getOptimizedImageUrl(article.cover_image_url, 480, 75),
								alt: article.title,
								className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300",
								loading: "lazy",
								width: 480,
								height: 270
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleCoverFallback, {
							title: article.title,
							className: "aspect-[16/9]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-5 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 flex-wrap",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "secondary",
											className: CATEGORY_COLORS[article.category] || "",
											children: tCat(article.category)
										}),
										isNew(article.published_at) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											className: "bg-primary text-primary-foreground",
											children: t("news.new_badge")
										}),
										article.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1 text-xs text-muted-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
												className: "h-3 w-3",
												"aria-hidden": "true"
											}), article.city]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2",
									children: article.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground text-sm line-clamp-3",
									children: article.excerpt
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between pt-2",
									children: [article.published_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("time", {
										dateTime: article.published_at,
										className: "flex items-center gap-1 text-xs text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, {
											className: "h-3 w-3",
											"aria-hidden": "true"
										}), format(new Date(article.published_at), "d MMM yyyy", { locale: fr })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity",
										children: [
											t("news.read"),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
												className: "h-3 w-3",
												"aria-hidden": "true"
											})
										]
									})]
								})
							]
						})]
					}) })
				}, article.id))
			}), totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "flex items-center justify-center gap-2 mt-10",
				"aria-label": t("news.pagination_aria"),
				children: [
					currentPage > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "icon",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: newsPageHref(currentPage - 1, searchParams),
							rel: "prev",
							"aria-label": t("news.prev_page"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "icon",
						disabled: true,
						"aria-label": t("news.prev_page"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					}),
					pageList.map((p, idx) => p === "…" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "px-2 text-muted-foreground",
						"aria-hidden": "true",
						children: "…"
					}, `gap-${idx}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: p === currentPage ? "default" : "outline",
						size: "sm",
						className: "min-w-[36px]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: newsPageHref(p, searchParams),
							"aria-current": p === currentPage ? "page" : void 0,
							"aria-label": t("news.page_aria", { n: p }),
							children: p
						})
					}, p)),
					currentPage < totalPages ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "icon",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: newsPageHref(currentPage + 1, searchParams),
							rel: "next",
							"aria-label": t("news.next_page"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "icon",
						disabled: true,
						"aria-label": t("news.next_page"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					})
				]
			})] })
		]
	})] });
}
//#endregion
export { News as default };
