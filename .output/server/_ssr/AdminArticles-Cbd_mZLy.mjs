import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as Link2 } from "../_libs/lucide-react99.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Pencil } from "../_libs/lucide-react122.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { a as Pager, s as normalizeSearch } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { a as SheetHeader, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { t as ARTICLE_CATEGORIES } from "./articleCategories-Dmp3yqUz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminArticles-Cbd_mZLy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var categoryLabels = ARTICLE_CATEGORIES;
var categoryColors = {};
var FORBIDDEN_REGEX = /\bAURA\b|Auvergne-Rhône-Alpes|\bvoisin(e|s|age)?\b|\u2014/;
function getSeoScore(article) {
	const mt = (article.meta_title || "").trim();
	const md = (article.meta_description || "").trim();
	const content = article.content || "";
	const haystack = `${article.title || ""}\n${content}\n${article.excerpt || ""}\n${mt}\n${md}`;
	const checks = {
		hasMetaTitle: !!mt,
		hasMetaTitleLength: mt.length > 0 && mt.length <= 60,
		hasMetaDescription: !!md,
		hasMetaDescriptionLength: md.length >= 120 && md.length <= 155,
		hasHeroImageAlt: !!(article.hero_image_alt && article.hero_image_alt.trim()),
		hasInternalLinks: Array.isArray(article.internal_links) && article.internal_links.length >= 2,
		hasMinContentLength: content.length >= 3e3,
		noForbiddenVocab: !FORBIDDEN_REGEX.test(haystack)
	};
	if (!checks.hasMetaTitle || !checks.hasMetaDescription) return {
		score: "red",
		checks
	};
	if (!checks.noForbiddenVocab) return {
		score: "red",
		checks
	};
	if (content.length < 2e3) return {
		score: "red",
		checks
	};
	if (Object.values(checks).filter(Boolean).length === 8) return {
		score: "green",
		checks
	};
	return {
		score: "orange",
		checks
	};
}
var seoLabels = {
	hasMetaTitle: "Meta title présent",
	hasMetaTitleLength: "Meta title ≤ 60 caractères",
	hasMetaDescription: "Meta description présente",
	hasMetaDescriptionLength: `Méta description de 120 à 155 caractères`,
	hasHeroImageAlt: "Alt text image hero",
	hasInternalLinks: "Liens internes (≥ 2)",
	hasMinContentLength: "Contenu ≥ 3000 caractères",
	noForbiddenVocab: "Vocabulaire conforme (pas d'AURA, voisin, tiret cadratin)"
};
var AdminArticles = () => {
	const navigate = useNavigate$1();
	const [articles, setArticles] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [filterCategory, setFilterCategory] = (0, import_react.useState)("all");
	const [filterStatus, setFilterStatus] = (0, import_react.useState)("all");
	const [filterSeo, setFilterSeo] = (0, import_react.useState)("all");
	const [search, setSearch] = (0, import_react.useState)("");
	const [selectedArticle, setSelectedArticle] = (0, import_react.useState)(null);
	const [autoLinking, setAutoLinking] = (0, import_react.useState)(false);
	const runAutoLinks = async (dryRun) => {
		setAutoLinking(true);
		try {
			const { data, error } = await supabase.functions.invoke("auto-internal-links", { body: {
				dryRun,
				onlyMissing: true
			} });
			if (error) throw error;
			if (dryRun) toast.success(`Aperçu : ${data.targets} articles à enrichir`);
			else {
				toast.success(`${data.updated} articles enrichis avec liens internes`);
				fetchArticles();
			}
		} catch (e) {
			toast.error(`Erreur : ${e.message}`);
		} finally {
			setAutoLinking(false);
		}
	};
	const fetchArticles = async () => {
		setLoading(true);
		try {
			const { rows } = await fetchAllRows((from, to) => {
				let query = supabase.from("articles").select("*").order("created_at", { ascending: false }).order("id", { ascending: true });
				if (filterCategory !== "all") query = query.eq("category", filterCategory);
				if (filterStatus === "published") query = query.eq("published", true);
				if (filterStatus === "draft") query = query.eq("published", false);
				return query.range(from, to);
			});
			setArticles(rows);
		} catch {
			toast.error("Chargement impossible, relancez la lecture.");
		}
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		fetchArticles();
	}, [filterCategory, filterStatus]);
	const deleteArticle = async (id) => {
		const { error } = await supabase.from("articles").delete().eq("id", id);
		if (error) toast.error("Erreur de suppression");
		else {
			toast.success("Article supprimé");
			fetchArticles();
		}
	};
	const [articlePage, setArticlePage] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		setArticlePage(0);
	}, [
		search,
		filterSeo,
		filterCategory,
		filterStatus
	]);
	const filtered = articles.filter((a) => {
		if (search.trim() && !normalizeSearch(a.title ?? "").includes(normalizeSearch(search.trim()))) return false;
		if (filterSeo !== "all") {
			const { score } = getSeoScore(a);
			if (filterSeo === "complete" && score !== "green") return false;
			if (filterSeo === "incomplete" && score !== "orange") return false;
			if (filterSeo === "urgent" && score !== "red") return false;
		}
		return true;
	});
	const seoStats = {
		green: articles.filter((a) => getSeoScore(a).score === "green").length,
		orange: articles.filter((a) => getSeoScore(a).score === "orange").length,
		red: articles.filter((a) => getSeoScore(a).score === "red").length
	};
	const selectedSeo = selectedArticle ? getSeoScore(selectedArticle) : null;
	const maxArticlePage = Math.max(0, Math.ceil(filtered.length / 24) - 1);
	const currentArticlePage = Math.min(articlePage, maxArticlePage);
	const pagedArticles = filtered.slice(currentArticlePage * 24, (currentArticlePage + 1) * 24);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Articles",
				description: "Articles du journal : rédaction, publication et score SEO."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
						trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							disabled: autoLinking || seoStats.orange === 0,
							title: "Insère 3 ou 4 liens internes contextuels sur les articles qui n'en ont pas",
							children: [
								autoLinking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "h-4 w-4 mr-2" }),
								"Maillage auto (",
								seoStats.orange,
								")"
							]
						}),
						title: "Lancer le maillage automatique ?",
						description: `${seoStats.orange} articles recevront 3 ou 4 liens internes chacun, soit ${seoStats.orange * 3} à ${seoStats.orange * 4} liens ajoutés au contenu.`,
						confirmLabel: "Lancer le maillage",
						onConfirm: () => runAutoLinks(false)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => navigate("/admin/articles/new"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-2" }), " Nouvel article"]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "outline",
						className: "gap-1 cursor-pointer",
						onClick: () => setFilterSeo("all"),
						children: [
							"Tous (",
							articles.length,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "outline",
						className: "gap-1 cursor-pointer text-success border-success/50",
						onClick: () => setFilterSeo("complete"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }),
							" Complets (",
							seoStats.green,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "outline",
						className: "gap-1 cursor-pointer text-warning border-warning/50",
						onClick: () => setFilterSeo("incomplete"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3 w-3" }),
							" Incomplets (",
							seoStats.orange,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "outline",
						className: "gap-1 cursor-pointer text-destructive border-destructive/50",
						onClick: () => setFilterSeo("urgent"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3 w-3" }),
							" Urgents (",
							seoStats.red,
							")"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Rechercher…",
						value: search,
						onChange: (e) => setSearch(e.target.value),
						className: "max-w-xs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterCategory,
						onValueChange: setFilterCategory,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[180px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "Toutes catégories"
						}), Object.entries(categoryLabels).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: k,
							children: v
						}, k))] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterStatus,
						onValueChange: setFilterStatus,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[160px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Tous statuts"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "published",
								children: "Publié"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "draft",
								children: "Brouillon"
							})
						] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Titre" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Catégorie" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "SEO" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Actions"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 7,
					className: "text-center py-8 text-muted-foreground",
					children: "Chargement…"
				}) }) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 7,
					className: "text-center py-8 text-muted-foreground",
					children: "La liste se remplira dès le premier article correspondant."
				}) }) : pagedArticles.map((article) => {
					const { score } = getSeoScore(article);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "font-medium max-w-[250px] truncate",
							children: article.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							className: categoryColors[article.category] || "",
							children: categoryLabels[article.category] || article.category
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setSelectedArticle(article),
							className: "inline-flex items-center gap-1 text-sm cursor-pointer hover:opacity-80",
							children: [
								score === "green" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-success" }),
								score === "orange" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4 text-warning" }),
								score === "red" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 text-destructive" })
							]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: article.published ? "default" : "outline",
							children: article.published ? "Publié" : "Brouillon"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-sm text-muted-foreground",
							children: article.published_at ? format(new Date(article.published_at), "d MMM yyyy", { locale: fr }) : "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "icon",
										onClick: () => navigate(`/actualites/${article.slug}`),
										title: "Voir",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "icon",
										onClick: () => navigate(`/admin/articles/${article.id}`),
										title: "Modifier",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
										trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "icon",
											title: "Supprimer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
										}),
										title: "Supprimer cet article ?",
										description: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											"L'article ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
												"« ",
												article.title,
												" »"
											] }),
											" sera supprimé définitivement. Cette action est irréversible."
										] }),
										confirmLabel: "Supprimer définitivement",
										destructive: true,
										onConfirm: () => deleteArticle(article.id)
									})
								]
							})
						})
					] }, article.id);
				}) })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				"data-testid": "articles-count",
				children: [
					filtered.length,
					" article",
					filtered.length > 1 ? "s" : "",
					" trouvé",
					filtered.length > 1 ? "s" : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pager, {
				page: currentArticlePage,
				total: filtered.length,
				onPage: setArticlePage
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: !!selectedArticle,
				onOpenChange: () => setSelectedArticle(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Checklist SEO" }) }), selectedArticle && selectedSeo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-foreground truncate",
						children: selectedArticle.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: Object.entries(selectedSeo.checks).map(([key, ok]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 py-2 border-b border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm",
								children: seoLabels[key]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-2",
								children: ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 text-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setSelectedArticle(null);
										navigate(`/admin/articles/${selectedArticle.id}`);
									},
									children: "Corriger"
								})] })
							})]
						}, key))
					})]
				})] })
			})
		]
	});
};
//#endregion
export { AdminArticles as default };
