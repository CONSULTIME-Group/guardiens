import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { r as Navigate, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { n as getAuthorBySlug, t as buildAuthorOrFilter } from "./authors-C_zCPu3w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuthorPage-BBn-2xZm.js
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"author_page\":{\"meta_title\":\"{{name}}, Auteur Guardiens\",\"breadcrumb_authors\":\"Auteurs\",\"portrait_alt\":\"Portrait de {{name}}\",\"articles_by\":\"Articles signés {{name}}\",\"no_articles\":\"Aucun article publié pour le moment.\",\"read\":\"Lire\",\"categories\":{\"conseil\":\"Conseil\",\"conseil_gardien\":\"Conseil gardien\",\"conseil_proprio\":\"Conseil proprio\",\"guide_pratique\":\"Guide pratique\",\"guide_lieu\":\"Guide lieu\",\"guide_local\":\"Guide local\",\"guide_race\":\"Guide race\",\"ville\":\"Ville\",\"vie_locale\":\"Vie locale\",\"saisonnier\":\"Saisonnier\",\"temoignage\":\"Témoignage\",\"actualite\":\"Actualité\"}}}"), true, true);
var EMPTY_ARTICLES = [];
function AuthorPage() {
	const { slug } = useParams$1();
	const { t } = useTranslation();
	const author = slug ? getAuthorBySlug(slug) : void 0;
	const { data: articles = EMPTY_ARTICLES, isPending } = useQuery({
		queryKey: ["author-articles", author?.slug],
		enabled: !!author,
		queryFn: async () => {
			if (!author) return EMPTY_ARTICLES;
			const orFilter = buildAuthorOrFilter(author);
			const { data } = await supabase.from("articles").select("slug, title, excerpt, category, cover_image_url, published_at, author_name").eq("published", true).or("noindex.is.null,noindex.eq.false").or(orFilter).order("published_at", { ascending: false });
			return data || [];
		}
	});
	const loading = !!author && isPending;
	if (!slug || !author) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/actualites",
		replace: true
	});
	const personSchema = {
		"@context": "https://schema.org",
		"@type": "Person",
		name: author.firstName,
		description: author.shortBio,
		url: `https://guardiens.fr/auteurs/${author.slug}`,
		image: `https://guardiens.fr${author.photo}`,
		worksFor: {
			"@type": "Organization",
			name: "Guardiens",
			url: "https://guardiens.fr"
		},
		...author.sameAs && author.sameAs.length > 0 && { sameAs: author.sameAs }
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: t("author_page.meta_title", { name: author.firstName }),
			description: author.shortBio,
			path: `/auteurs/${author.slug}`
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			children: JSON.stringify(personSchema)
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			id: "main-content",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
				label: t("author_page.breadcrumb_authors"),
				href: "/actualites"
			}, { label: author.firstName }] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-4xl mx-auto px-4 py-6 md:py-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex flex-col sm:flex-row items-center sm:items-start gap-4 md:gap-6 mb-6 md:mb-12",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: author.photo,
						alt: t("author_page.portrait_alt", { name: author.firstName }),
						width: 144,
						height: 144,
						loading: "eager",
						decoding: "async",
						className: "w-36 h-36 rounded-full object-cover shrink-0"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center sm:text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-3xl md:text-4xl font-heading font-bold text-foreground mb-3",
							children: author.firstName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground leading-relaxed max-w-2xl",
							children: author.longBio
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "author-articles-heading",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "author-articles-heading",
						className: "font-heading text-xl font-semibold text-foreground mb-5",
						children: t("author_page.articles_by", { name: author.firstName })
					}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							0,
							1,
							2
						].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-48 rounded-xl" }, i))
					}) : articles.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "py-10 text-center text-sm text-muted-foreground",
						children: t("author_page.no_articles")
					}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: articles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/actualites/${a.slug}`,
							className: "group",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "h-full hover:shadow-md transition-shadow",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "secondary",
											className: "mb-2 text-xs",
											children: t(`author_page.categories.${a.category}`, { defaultValue: a.category })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-heading font-semibold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-1",
											children: a.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground line-clamp-2",
											children: a.excerpt
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary",
											children: [
												t("author_page.read"),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3 w-3" })
											]
										})
									]
								})
							})
						}, a.slug))
					})]
				})]
			})]
		})
	] });
}
//#endregion
export { AuthorPage as default };
