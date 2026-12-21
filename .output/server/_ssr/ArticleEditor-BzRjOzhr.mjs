import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, s as useParams$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as ImagePlus } from "../_libs/lucide-react88.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { n as nextPublishedState, t as ARTICLE_CATEGORIES } from "./articleCategories-Dmp3yqUz.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { r as slugify } from "./normalize-CXBXcD-i.mjs";
import { l as uploadFailureMetadata, n as compressArticleCoverFile } from "./compressImage-BmVg-5mv.mjs";
import { n as findUnknownPlaceholders, t as KNOWN_PLACEHOLDERS } from "./contentPlaceholders-CMeAO4IH.mjs";
import "../_i18n-ns_upload-Ub4lVG8p.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArticleEditor-BzRjOzhr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SITE_HOSTS = /* @__PURE__ */ new Set(["guardiens.fr", "www.guardiens.fr"]);
/** Ramène une adresse du site à son chemin ; rend null pour une adresse extérieure. */
function toSitePath(input) {
	const v = (input ?? "").trim();
	if (!v) return null;
	if (/^https?:\/\//i.test(v)) try {
		const u = new URL(v);
		if (!SITE_HOSTS.has(u.hostname.toLowerCase())) return null;
		return `${u.pathname}${u.search}${u.hash}` || "/";
	} catch {
		return null;
	}
	if (!v.startsWith("/") || v.startsWith("//")) return null;
	return v;
}
/** Lit la colonne telle qu'en base, ancien format compris. */
function readArticleLinks(raw) {
	if (!Array.isArray(raw)) return [];
	const out = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const r = item;
		const text = typeof r.text === "string" ? r.text : typeof r.anchor === "string" ? r.anchor : "";
		let url = typeof r.url === "string" ? r.url : "";
		if (!url && typeof r.slug === "string" && r.slug.trim()) url = `/actualites/${r.slug.trim()}`;
		out.push({
			text,
			url
		});
	}
	return out;
}
/** Une ligne saisie à corriger, ou null quand elle est prête (ligne vide comprise). */
function articleLinkProblem(link) {
	const text = link.text.trim();
	const url = link.url.trim();
	if (!text && !url) return null;
	if (!text) return "Ajoutez le texte du lien.";
	if (!url) return "Ajoutez l'adresse de la page.";
	if (!toSitePath(url)) return "Indiquez une page de guardiens.fr, par exemple /actualites/mon-article.";
	return null;
}
/** Liens prêts à enregistrer : lignes complètes, chemins du site, sans doublon. */
function cleanArticleLinks(links) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const link of links) {
		if (articleLinkProblem(link)) continue;
		const text = link.text.trim();
		const path = toSitePath(link.url);
		if (!text || !path || seen.has(path)) continue;
		seen.add(path);
		out.push({
			text,
			url: path
		});
		if (out.length >= 20) break;
	}
	return out;
}
var ArticleEditor = () => {
	const navigate = useNavigate$1();
	const { t } = useTranslation();
	const { id } = useParams$1();
	const isNew = id === "new";
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [aiPrompt, setAiPrompt] = (0, import_react.useState)("");
	const [aiOpen, setAiOpen] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		title: "",
		slug: "",
		category: "conseil_gardien",
		cover_image_url: "",
		excerpt: "",
		content: "",
		author_name: "L'équipe Guardiens",
		related_breed: "",
		related_city: "",
		meta_title: "",
		meta_description: "",
		hero_image_alt: "",
		internal_links: [],
		published: false,
		published_at: null
	});
	(0, import_react.useEffect)(() => {
		if (!isNew && id) supabase.from("articles").select("*").eq("id", id).single().then(({ data }) => {
			if (data) setForm({
				title: data.title || "",
				slug: data.slug || "",
				category: data.category || "conseil_gardien",
				cover_image_url: data.cover_image_url || "",
				excerpt: data.excerpt || "",
				content: data.content || "",
				author_name: data.author_name || "L'équipe Guardiens",
				related_breed: data.related_breed || "",
				related_city: data.related_city || "",
				meta_title: data.meta_title || "",
				meta_description: data.meta_description || "",
				hero_image_alt: data.hero_image_alt || "",
				internal_links: readArticleLinks(data.internal_links),
				published: data.published || false,
				published_at: data.published_at
			});
		});
	}, [id, isNew]);
	const unknownPlaceholderKeys = (0, import_react.useMemo)(() => findUnknownPlaceholders(form.content), [form.content]);
	const updateField = (field, value) => {
		setForm((prev) => {
			const updated = {
				...prev,
				[field]: value
			};
			if (field === "title" && (isNew || prev.slug === slugify(prev.title))) updated.slug = slugify(value);
			return updated;
		});
	};
	const handleSave = async (action) => {
		if (!form.title.trim()) {
			toast.error("Le titre est obligatoire");
			return;
		}
		if (!form.slug.trim()) {
			toast.error("Le slug est obligatoire");
			return;
		}
		const slugQuery = supabase.from("articles").select("id").eq("slug", form.slug);
		if (!isNew && id) slugQuery.neq("id", id);
		const { data: dupes } = await slugQuery;
		if (dupes && dupes.length > 0) {
			toast.error("Ce slug existe déjà, choisissez un slug unique");
			return;
		}
		if (form.cover_image_url && !/^https:\/\//i.test(form.cover_image_url)) {
			toast.error("L'adresse de la photo doit commencer par https://");
			return;
		}
		const linkIssue = form.internal_links.map(articleLinkProblem).find(Boolean);
		if (linkIssue) {
			toast.error("Liens vers d'autres pages : " + linkIssue);
			return;
		}
		setSaving(true);
		const shouldPublish = nextPublishedState(action, form.published);
		const record = {
			title: form.title,
			slug: form.slug,
			category: form.category,
			cover_image_url: form.cover_image_url || null,
			excerpt: form.excerpt,
			content: form.content,
			author_name: form.author_name,
			related_breed: form.related_breed || null,
			related_city: form.related_city || null,
			meta_title: form.meta_title || null,
			meta_description: form.meta_description || null,
			hero_image_alt: form.hero_image_alt.trim() || null,
			internal_links: cleanArticleLinks(form.internal_links),
			published: shouldPublish,
			published_at: shouldPublish && !form.published_at ? (/* @__PURE__ */ new Date()).toISOString() : form.published_at
		};
		let error;
		if (isNew) ({error} = await supabase.from("articles").insert(record));
		else ({error} = await supabase.from("articles").update(record).eq("id", id));
		setSaving(false);
		if (error) toast.error("Erreur : " + error.message);
		else {
			toast.success(shouldPublish ? "Article publié !" : "Article sauvegardé");
			navigate("/admin/articles");
		}
	};
	const generateWithAI = async () => {
		if (!aiPrompt.trim()) return;
		setGenerating(true);
		try {
			const { data, error } = await supabase.functions.invoke("generate-article", { body: { description: aiPrompt } });
			if (error) throw error;
			if (data?.content) {
				updateField("content", data.content);
				if (data.title && !form.title) updateField("title", data.title);
				if (data.excerpt && !form.excerpt) updateField("excerpt", data.excerpt);
				toast.success("Article généré ! Vous pouvez le modifier avant de publier.");
			}
		} catch (e) {
			toast.error("Erreur IA : " + (e.message || "Réessayez"));
		}
		setGenerating(false);
		setAiOpen(false);
	};
	const handleImageUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (!(file.type.startsWith("image/") || /\.(heic|heif)$/i.test(file.name))) {
			trackEvent("article_cover_upload_failed", { metadata: {
				ext: file.name.split(".").pop()?.toLowerCase() || "unknown",
				size_kb: Math.round(file.size / 1024)
			} });
			toast.error(t("upload.photo_failed"));
			return;
		}
		const { data: authData } = await supabase.auth.getUser();
		const uid = authData?.user?.id;
		if (!uid) {
			toast.error("Session expirée");
			return;
		}
		let stage = "compress";
		try {
			const compressed = await compressArticleCoverFile(file);
			stage = "upload";
			const ext = compressed.name.split(".").pop() || "webp";
			const path = `${uid}/articles/${Date.now()}.${ext}`;
			const { error } = await supabase.storage.from("property-photos").upload(path, compressed);
			if (error) throw error;
			const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
			updateField("cover_image_url", urlData.publicUrl);
			toast.success("Image uploadée");
		} catch (err) {
			trackEvent("article_cover_upload_failed", { metadata: uploadFailureMetadata(file, stage, err) });
			toast.error(t("upload.photo_failed"));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-3xl mx-auto space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "icon",
					onClick: () => navigate("/admin/articles"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-5 w-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl font-bold",
					children: isNew ? "Nouvel article" : "Modifier l'article"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 bg-card rounded-xl p-6 border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Titre" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: form.title,
						onChange: (e) => updateField("title", e.target.value),
						placeholder: "Mon article…"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Slug (URL)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: form.slug,
						onChange: (e) => updateField("slug", e.target.value),
						placeholder: "mon-article"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid sm:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Catégorie" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: form.category,
							onValueChange: (v) => updateField("category", v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.entries(ARTICLE_CATEGORIES).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: k,
								children: v
							}, k)) })]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Auteur" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: form.author_name,
							onChange: (e) => updateField("author_name", e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Image de couverture" }),
						form.cover_image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: form.cover_image_url,
								alt: "",
								className: "w-full h-48 object-cover rounded-lg"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute bottom-2 right-2 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "secondary",
									size: "sm",
									className: "bg-background/90 backdrop-blur-sm",
									onClick: () => document.getElementById("cover-upload")?.click(),
									children: "Changer l'image"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "destructive",
									size: "sm",
									className: "bg-background/90 backdrop-blur-sm",
									onClick: () => updateField("cover_image_url", ""),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })
								})]
							})]
						}),
						!form.cover_image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							className: "w-full h-32 border-dashed flex flex-col gap-1",
							onClick: () => document.getElementById("cover-upload")?.click(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "h-6 w-6 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm text-muted-foreground",
								children: "Ajouter une image de couverture"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "cover-upload",
							type: "file",
							accept: "image/*",
							className: "hidden",
							onChange: handleImageUpload
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "cover-image-url",
								children: "Adresse de la photo"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "cover-image-url",
								value: form.cover_image_url,
								onChange: (e) => updateField("cover_image_url", e.target.value.trim()),
								placeholder: "https://… (ou ajoutez un fichier ci-dessus)",
								inputMode: "url"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "hero-image-alt",
									children: "Description de la photo"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "hero-image-alt",
									value: form.hero_image_alt,
									onChange: (e) => updateField("hero_image_alt", e.target.value),
									placeholder: "Ce que montre la photo, en une phrase",
									maxLength: 200
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: "Lue par Google et par les lecteurs d'écran."
								})
							]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: ["Résumé ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground text-xs",
							children: "(max 200 caractères)"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: form.excerpt,
							onChange: (e) => updateField("excerpt", e.target.value),
							maxLength: 200,
							placeholder: "Résumé affiché dans les listes et sur les réseaux",
							rows: 2
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground mt-1",
							children: [form.excerpt.length, "/200"]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: ["Contenu ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground text-xs",
								children: "(Markdown)"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
								open: aiOpen,
								onOpenChange: setAiOpen,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "outline",
										size: "sm",
										"data-confirm": "generate-ai",
										onClick: (e) => {
											if (form.content.trim() && !window.confirm("Le contenu actuel sera remplacé par le texte généré. Confirmez-vous la génération ?")) e.preventDefault();
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 mr-2" }), " Générer avec l'IA"]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Générer un article avec l'IA" }) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										value: aiPrompt,
										onChange: (e) => setAiPrompt(e.target.value),
										placeholder: "Ex : Guide complet pour garder un Berger Australien, avec conseils pratiques pour les gardiens",
										rows: 4
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: generateWithAI,
										disabled: generating || !aiPrompt.trim(),
										children: generating ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), " Génération…"] }) : "Générer"
									})
								] })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: form.content,
							onChange: (e) => updateField("content", e.target.value),
							placeholder: "Écrivez votre article en Markdown…",
							rows: 16,
							className: "font-mono text-sm"
						}),
						unknownPlaceholderKeys.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 rounded-lg border border-warning-border bg-warning-soft p-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium text-foreground mb-1",
									children: "Variables de contenu inconnues"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground mb-1",
									children: "Ces clés ne correspondent à aucune variable connue. Elles seront retirées du texte publié, ce qui peut amputer une phrase de son chiffre :"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc pl-5 text-foreground",
									children: unknownPlaceholderKeys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-xs bg-muted px-1 py-0.5 rounded",
										children: `{{${k}}}`
									}) }, k))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-2",
									children: "La liste des clés valides est dans docs/variables-contenu.md."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "mt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
								className: "text-xs text-muted-foreground cursor-pointer",
								children: [
									"Variables dynamiques disponibles (",
									KNOWN_PLACEHOLDERS.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 grid sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground",
								children: KNOWN_PLACEHOLDERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "bg-muted px-1 py-0.5 rounded text-foreground",
										children: `{{${p.key}}}`
									}),
									" : ",
									p.label,
									p.scope !== "global" ? ` (portée ${p.scope})` : ""
								] }, p.key))
							})]
						})
					] }),
					form.category === "guide_race" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Race liée" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: form.related_breed,
						onChange: (e) => updateField("related_breed", e.target.value),
						placeholder: "Ex : Berger Australien"
					})] }),
					form.category === "guide_lieu" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Ville liée" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: form.related_city,
						onChange: (e) => updateField("related_city", e.target.value),
						placeholder: "Ex : Lyon"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-labelledby": "internal-links-title",
						className: "space-y-2 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "internal-links-title",
								className: "text-sm font-medium",
								children: "Liens vers d'autres pages du site"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [2, " liens au moins. Adresse qui commence par /, par exemple /actualites/rediger-bonne-annonce-house-sitting."]
							}),
							form.internal_links.map((link, i) => {
								const problem = articleLinkProblem(link);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-border p-3 space-y-2",
									"data-testid": "internal-link-row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: `link-text-${i}`,
											className: "text-xs",
											children: "Texte du lien"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: `link-text-${i}`,
											value: link.text,
											onChange: (e) => updateField("internal_links", form.internal_links.map((l, j) => j === i ? {
												...l,
												text: e.target.value
											} : l))
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: `link-url-${i}`,
											className: "text-xs",
											children: "Adresse"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: `link-url-${i}`,
											value: link.url,
											inputMode: "url",
											onChange: (e) => updateField("internal_links", form.internal_links.map((l, j) => j === i ? {
												...l,
												url: e.target.value
											} : l))
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `text-xs ${problem ? "text-destructive" : "text-muted-foreground"}`,
											role: problem ? "alert" : void 0,
											children: problem ?? " "
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											variant: "ghost",
											size: "sm",
											onClick: () => updateField("internal_links", form.internal_links.filter((_, j) => j !== i)),
											children: "Retirer"
										})]
									})]
								}, i);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: () => updateField("internal_links", [...form.internal_links, {
									text: "",
									url: ""
								}]),
								children: "Ajouter un lien"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "pt-2",
						open: true,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "text-sm font-medium cursor-pointer",
							children: "SEO"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 pt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: ["Meta title ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground text-xs",
									children: "(max 60 car.)"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: form.meta_title,
									onChange: (e) => updateField("meta_title", e.target.value),
									placeholder: "Auto-généré depuis le titre si vide"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: `text-xs ${form.meta_title.length > 60 ? "text-destructive font-medium" : "text-muted-foreground"}`,
										children: [form.meta_title.length, "/60"]
									}), form.meta_title.length > 60 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-destructive",
										children: "Trop long, Google tronquera à 60 caractères"
									})]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: ["Meta description ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground text-xs",
									children: [
										"(max ",
										155,
										" car.)"
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: form.meta_description,
									onChange: (e) => updateField("meta_description", e.target.value),
									placeholder: "Auto-généré depuis le résumé si vide",
									rows: 2
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: `text-xs ${form.meta_description.length > 155 ? "text-destructive font-medium" : "text-muted-foreground"}`,
										children: [
											form.meta_description.length,
											"/",
											155
										]
									}), form.meta_description.length > 155 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-destructive",
										children: [
											"Trop long, Google tronquera à ",
											155,
											" caractères"
										]
									})]
								})
							] })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-3 pt-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm text-muted-foreground",
							children: ["Statut : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: form.published ? "Publié" : "Brouillon"
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-3 justify-end",
				children: [
					form.published && !isNew && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
						trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							disabled: saving,
							children: "Dépublier"
						}),
						title: "Dépublier cet article ?",
						description: "L'article quitte le site public et repasse en brouillon.",
						confirmLabel: "Dépublier",
						destructive: true,
						onConfirm: () => handleSave("unpublish")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => handleSave("draft"),
						disabled: saving,
						children: [saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }) : null, form.published ? "Enregistrer" : "Sauvegarder brouillon"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => handleSave("publish"),
						disabled: saving,
						children: [saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }) : null, "Publier"]
					})
				]
			})
		]
	});
};
//#endregion
export { ArticleEditor as default };
