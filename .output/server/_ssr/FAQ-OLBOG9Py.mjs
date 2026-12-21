import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as CircleQuestionMark } from "../_libs/lucide-react40.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
import { t as MarkdownBody } from "./MarkdownBody-CvXTEDh9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FAQ-OLBOG9Py.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"faq\":{\"title\":\"Questions fréquentes\",\"lede\":\"Tout ce que vous devez savoir sur le house-sitting avec Guardiens.\",\"loading\":\"Chargement…\",\"empty\":\"Aucune question pour le moment.\",\"not_found_question\":\"Vous ne trouvez pas la réponse à votre question ?\",\"contact_us\":\"Contactez-nous\",\"pricing_cta_title\":\"Guardiens est gratuit\",\"pricing_cta_text\":\"Une adresse email et un mot de passe suffisent pour commencer.\",\"pricing_cta_link\":\"Voir nos engagements\",\"meta_title\":\"FAQ Guardiens, Toutes vos questions\",\"meta_description\":\"Toutes vos questions sur Guardiens, accès gardien, espace propriétaire, parrainage et l'entraide.\",\"categories\":{\"general\":\"Questions générales\",\"owner\":\"Pour les propriétaires\",\"sitter\":\"Pour les gardiens\",\"security\":\"Sécurité & confiance\",\"pricing\":\"Accès et gratuité\",\"operation\":\"Fonctionnement\",\"before_sit\":\"Avant la garde\",\"during_sit\":\"Pendant la garde\",\"trust_safety\":\"Confiance & sécurité\",\"emergency_sitter\":\"Gardien d'urgence\",\"small_missions\":\"Entraide\",\"my_account\":\"Mon compte\"}}}"), true, true);
var slug = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
var FAQ = () => {
	const { t } = useTranslation();
	const { data: entries = [], isLoading } = useQuery({
		queryKey: ["faq-entries"],
		queryFn: async () => {
			const { data, error } = await supabase.from("faq_entries").select("*").eq("published", true).order("sort_order", { ascending: true });
			if (error) throw error;
			return data || [];
		}
	});
	const categories = [...new Set(entries.map((e) => e.category))];
	const slugToEntryId = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const e of entries) m.set(slug(e.question), e.id);
		return m;
	}, [entries]);
	const location = useLocation$1();
	const [openItems, setOpenItems] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (!entries.length) return;
		const raw = decodeURIComponent((location.hash || "").replace(/^#/, "")).trim();
		if (!raw) return;
		const targetEntryId = slugToEntryId.get(raw);
		if (targetEntryId) {
			const entry = entries.find((e) => e.id === targetEntryId);
			if (entry) setOpenItems((prev) => ({
				...prev,
				[entry.category]: entry.id
			}));
		}
		const t = window.setTimeout(() => {
			const el = document.getElementById(raw);
			if (el) el.scrollIntoView({
				behavior: "smooth",
				block: "start"
			});
		}, 80);
		return () => window.clearTimeout(t);
	}, [
		entries,
		location.hash,
		slugToEntryId
	]);
	const categoryLabels = {
		general: t("faq.categories.general"),
		owner: t("faq.categories.owner"),
		sitter: t("faq.categories.sitter"),
		security: t("faq.categories.security"),
		pricing: t("faq.categories.pricing"),
		"Fonctionnement": t("faq.categories.operation"),
		"Tarifs": t("faq.categories.pricing"),
		"Avant la garde": t("faq.categories.before_sit"),
		"Pendant la garde": t("faq.categories.during_sit"),
		"Confiance et sécurité": t("faq.categories.trust_safety"),
		"Gardien d'urgence": t("faq.categories.emergency_sitter"),
		"Entraide": t("faq.categories.small_missions"),
		"Mon compte": t("faq.categories.my_account")
	};
	const markdownToFaqHtml = (md) => {
		if (!md) return "";
		let html = md.trim();
		html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "<a href=\"$2\">$1</a>");
		html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
		html = html.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
		html = html.replace(/((?:^[-*] .+(?:\n|$))+)/gm, (block) => {
			return `<ul>${block.trim().split(/\n/).map((l) => l.replace(/^[-*]\s+/, "").trim()).filter(Boolean).map((t) => `<li>${t}</li>`).join("")}</ul>`;
		});
		html = html.split(/\n{2,}/).map((p) => p.startsWith("<ul>") ? p : `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
		return html;
	};
	const faqJsonLd = {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: entries.map((e) => ({
			"@type": "Question",
			name: e.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: markdownToFaqHtml(e.answer)
			}
		}))
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: t("faq.meta_title"),
			description: t("faq.meta_description"),
			path: "/faq"
		}),
		entries.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify(faqJsonLd) }
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-background",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: t("faq.title") }] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
					className: "bg-primary/5 border-b border-border",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-3xl mx-auto px-4 py-8 sm:py-16 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "hidden md:inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-6",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "h-7 w-7 text-primary" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-heading text-3xl sm:text-4xl font-bold text-foreground mb-3",
								children: t("faq.title")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground text-lg max-w-xl mx-auto",
								children: t("faq.lede")
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					id: "main-content",
					className: "max-w-3xl mx-auto px-4 py-10 sm:py-14",
					children: [
						isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: [
								1,
								2,
								3
							].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-16 rounded-lg bg-muted animate-pulse" }, i))
						}) : entries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-center text-muted-foreground py-12",
							children: t("faq.empty")
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-10",
							children: categories.map((cat) => {
								const catEntries = entries.filter((e) => e.category === cat);
								const catLabel = categoryLabels[cat] || cat;
								const catSlug = slug(catLabel);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									id: catSlug,
									className: "scroll-mt-24",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-heading text-xl font-semibold text-foreground mb-4",
										children: catLabel
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
										type: "single",
										collapsible: true,
										className: "space-y-2",
										value: openItems[cat] ?? "",
										onValueChange: (v) => setOpenItems((prev) => ({
											...prev,
											[cat]: v
										})),
										children: catEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
											value: entry.id,
											id: slug(entry.question),
											className: "border border-border rounded-lg px-5 scroll-mt-24 data-[state=open]:bg-accent/30",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
												className: "text-left font-medium text-foreground hover:no-underline py-4",
												children: entry.question
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
												className: "leading-relaxed pb-5",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownBody, {
													components: {
														p: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "mb-3 text-sm text-muted-foreground leading-relaxed last:mb-0",
															children
														}),
														strong: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
															className: "font-semibold text-foreground",
															children
														}),
														a: ({ href, children }) => {
															const isExternal = href?.startsWith("http");
															return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
																href,
																className: "text-primary underline hover:text-primary/80 transition-colors",
																...isExternal ? {
																	target: "_blank",
																	rel: "noopener noreferrer"
																} : {},
																children
															});
														},
														ul: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
															className: "list-disc pl-4 mb-3 space-y-1 text-sm text-muted-foreground",
															children
														}),
														li: ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
															className: "leading-relaxed",
															children
														})
													},
													children: entry.answer
												})
											})]
										}, entry.id))
									})]
								}, cat);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-10 rounded-xl border border-primary/20 bg-primary/5 p-6 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-heading font-semibold text-foreground mb-1",
									children: t("faq.pricing_cta_title")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground mb-4",
									children: t("faq.pricing_cta_text")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/tarifs",
									className: "inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors",
									children: t("faq.pricing_cta_link")
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-14 text-center border-t border-border pt-10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mb-4",
								children: t("faq.not_found_question")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/contact",
								className: "inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors",
								children: t("faq.contact_us")
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
			]
		})
	] });
};
//#endregion
export { FAQ as default };
