import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { r as slugify } from "./normalize-CXBXcD-i.mjs";
import { o as resolveBreedFiche } from "./breedFicheMatch-DQdlS5n6.mjs";
import { t as buildBreedEditorialHref } from "./breedEditorialHref-eBQmMcwZ.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as AlmaAvatar } from "./AlmaAvatar-DqH4FO5F.mjs";
import { t as LookMaybeFold } from "./LookMaybeFold-DVFgf43M.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AlmaTips-CBEF7PAI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var conseils_bibliotheque_default = "/assets/conseils-bibliotheque-DKQ55E25.jpg";
/**
* /conseils, Hub public "Les conseils d'Alma".
*
* Alimenté par la vue `public.alma_public_tips` (filtre strict côté SQL des
* types de contenu diffusables). Les autres types (usage_nudge, social_stat,
* founder_anecdote, animal_humor, city_did_you_know) restent réservés aux
* whispers Alma et ne sont pas exposés ici.
*
* Chrome de la page en vouvoiement (voix d'Alma), dérogation assumée à la
* règle de tutoiement du contenu public.
*/
var CATEGORY_META = {
	care: {
		label: "Soins",
		types: ["pet_care_tip"]
	},
	dog: {
		label: "Chien",
		types: ["dog_behavior_tip"]
	},
	cat: {
		label: "Chat",
		types: ["cat_behavior_tip"]
	},
	home: {
		label: "Maison",
		types: ["home_care_tip"]
	},
	season: {
		label: "Saison",
		types: ["seasonal_advice"]
	},
	breed: {
		label: "Races",
		types: ["breed_did_you_know"]
	},
	aid: {
		label: "Entraide",
		types: ["mutual_aid_tip"]
	}
};
var CATEGORIES = [
	{
		key: "all",
		label: "Tout"
	},
	{
		key: "care",
		label: "Soins"
	},
	{
		key: "dog",
		label: "Chien"
	},
	{
		key: "cat",
		label: "Chat"
	},
	{
		key: "home",
		label: "Maison"
	},
	{
		key: "season",
		label: "Saison"
	},
	{
		key: "breed",
		label: "Races"
	},
	{
		key: "aid",
		label: "Entraide"
	}
];
var TYPE_LABEL = {
	pet_care_tip: "Soins",
	dog_behavior_tip: "Chien",
	cat_behavior_tip: "Chat",
	home_care_tip: "Maison",
	seasonal_advice: "Saison",
	breed_did_you_know: "Races",
	mutual_aid_tip: "Entraide"
};
var DISCLAIMER = "Les conseils d'Alma sont donnés à titre informatif et ne remplacent pas l'avis d'un vétérinaire ou d'un professionnel qualifié. En cas de doute sur la santé ou le comportement de votre animal, consultez un professionnel.";
function isInSeason(start, end, month) {
	if (!start || !end) return false;
	if (start <= end) return month >= start && month <= end;
	return month >= start || month <= end;
}
function pickDaily(items) {
	if (!items.length) return null;
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	let hash = 0;
	for (let i = 0; i < today.length; i++) hash = hash * 31 + today.charCodeAt(i) >>> 0;
	return items[hash % items.length];
}
function extractDomain(url) {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return url;
	}
}
/** Un lien « Source » ne vaut que s'il pointe vers la page précise qui
*  justifie l'affirmation. Une racine de site est affichée en texte simple,
*  sans lien : une page d'accueil n'est pas une source. */
function isHomepageUrl(url) {
	try {
		const path = new URL(url).pathname.replace(/\/+$/, "");
		return path === "" || /^\/(fr|en|accueil|home|index\.html?)$/i.test(path);
	} catch {
		return false;
	}
}
var SourceLink = ({ url }) => {
	const domain = extractDomain(url);
	if (isHomepageUrl(url)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-xs text-muted-foreground",
		children: ["Source : ", domain]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href: url,
		target: "_blank",
		rel: "nofollow noopener",
		className: "inline-flex items-center gap-1 text-xs text-primary hover:underline",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
				className: "h-3 w-3",
				"aria-hidden": "true"
			}),
			"Source : ",
			domain
		]
	});
};
function extractBreed(cf) {
	if (!cf || typeof cf !== "object") return null;
	const anyCf = cf;
	const breed = typeof anyCf.breed === "string" ? anyCf.breed : null;
	const species = typeof anyCf.animal_species === "string" ? anyCf.animal_species : "dog";
	if (!breed) return null;
	return {
		breed,
		species
	};
}
function AlmaTips() {
	const { user } = useAuth();
	const [tips, setTips] = (0, import_react.useState)([]);
	const [breedArticles, setBreedArticles] = (0, import_react.useState)(/* @__PURE__ */ new Map());
	const [breedFiches, setBreedFiches] = (0, import_react.useState)(/* @__PURE__ */ new Map());
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [category, setCategory] = (0, import_react.useState)("all");
	const [query, setQuery] = (0, import_react.useState)("");
	const [visibleCount, setVisibleCount] = (0, import_react.useState)(24);
	const lookPhone = useIsMobile() && isLookOn();
	const [lookCount, setLookCount] = (0, import_react.useState)(6);
	const shownCount = lookPhone ? lookCount : visibleCount;
	const showMore = () => lookPhone ? setLookCount((v) => v + 6) : setVisibleCount((v) => v + 24);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("alma_public_tips").select("id, fact_type, content, source_url, needs_pro_referral, seasonal_start_month, seasonal_end_month, context_filter").limit(500);
			if (cancelled) return;
			const rows = (data || []).filter(Boolean);
			setTips(rows);
			const breeds = /* @__PURE__ */ new Set();
			const breedRefs = /* @__PURE__ */ new Map();
			for (const t of rows) if (t.fact_type === "breed_did_you_know") {
				const b = extractBreed(t.context_filter);
				if (b) {
					breeds.add(b.breed);
					breedRefs.set(`${b.species}|${b.breed}`, b);
				}
			}
			if (breedRefs.size > 0) {
				const speciesList = Array.from(new Set([...breedRefs.values()].map((b) => b.species)));
				const { data: fiches } = await supabase.from("breed_profiles").select("species, breed").in("species", speciesList);
				if (!cancelled && fiches) {
					const map = /* @__PURE__ */ new Map();
					for (const [key, b] of breedRefs) {
						const match = resolveBreedFiche(b.species, b.breed, fiches);
						if (match) map.set(key, buildBreedEditorialHref(b.species, match.breed));
					}
					setBreedFiches(map);
				}
			}
			if (breeds.size > 0) {
				const { data: articles } = await supabase.from("articles").select("slug, title").eq("category", "guide_race").eq("published", true).limit(500);
				if (!cancelled && articles) {
					const map = /* @__PURE__ */ new Map();
					for (const breed of breeds) {
						const needle = slugify(breed);
						const match = articles.find((a) => {
							return String(a.slug || "").toLowerCase().includes(needle);
						});
						if (match) map.set(breed, match.slug);
					}
					setBreedArticles(map);
				}
			}
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	const currentMonth = (/* @__PURE__ */ new Date()).getMonth() + 1;
	const seasonal = (0, import_react.useMemo)(() => tips.filter((t) => t.fact_type === "seasonal_advice" && isInSeason(t.seasonal_start_month, t.seasonal_end_month, currentMonth)), [tips, currentMonth]);
	const dailyPick = (0, import_react.useMemo)(() => {
		const seasonalIds = new Set(seasonal.map((s) => s.id));
		const pool = tips.filter((t) => !seasonalIds.has(t.id));
		return pickDaily(pool.length > 0 ? pool : tips);
	}, [tips, seasonal]);
	const filtered = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return tips.filter((t) => {
			if (category !== "all") {
				if (!CATEGORY_META[category].types.includes(t.fact_type)) return false;
			}
			if (q) {
				const hay = [t.content, TYPE_LABEL[t.fact_type] || ""];
				const breed = extractBreed(t.context_filter)?.breed;
				if (breed) hay.push(breed);
				if (!hay.join("  ").toLowerCase().includes(q)) return false;
			}
			return true;
		});
	}, [
		tips,
		category,
		query
	]);
	(0, import_react.useEffect)(() => {
		setVisibleCount(24);
	}, [category, query]);
	function accentFor(factType) {
		switch (factType) {
			case "pet_care_tip":
			case "dog_behavior_tip":
			case "cat_behavior_tip": return {
				border: "border-l-primary",
				badge: "bg-primary/10 text-primary border-primary/20"
			};
			case "home_care_tip": return {
				border: "border-l-secondary",
				badge: "bg-secondary text-secondary-foreground border-secondary"
			};
			case "seasonal_advice": return {
				border: "border-l-warning",
				badge: "bg-warning/10 text-warning-foreground border-warning/30"
			};
			case "breed_did_you_know": return {
				border: "border-l-accent",
				badge: "bg-accent text-accent-foreground border-accent"
			};
			case "mutual_aid_tip": return {
				border: "border-l-accent",
				badge: "bg-accent text-accent-foreground border-accent"
			};
			default: return {
				border: "border-l-muted",
				badge: "bg-muted text-muted-foreground border-muted"
			};
		}
	}
	const renderTip = (t) => {
		const breed = t.fact_type === "breed_did_you_know" ? extractBreed(t.context_filter) : null;
		const ficheHref = breed ? breedFiches.get(`${breed.species}|${breed.breed}`) : void 0;
		const raceSlug = breed ? breedArticles.get(breed.breed) : void 0;
		const furtherHref = ficheHref ?? (raceSlug ? `/actualites/${raceSlug}` : void 0);
		const accent = accentFor(t.fact_type);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: `h-full border-l-4 ${accent.border}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "p-5 flex flex-col gap-3 h-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							className: `text-[10px] uppercase tracking-wider ${accent.badge}`,
							children: TYPE_LABEL[t.fact_type]
						}), breed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground capitalize",
							children: breed.breed
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground/90 leading-relaxed whitespace-pre-line flex-1",
						children: t.content
					}),
					t.needs_pro_referral && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground italic",
						children: "En cas de doute, consultez un professionnel."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-1.5 pt-1",
						children: [t.source_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SourceLink, { url: t.source_url }), furtherHref && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: furtherHref,
							className: "inline-flex items-center gap-1 text-xs text-primary hover:underline",
							children: ["Pour aller plus loin", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3 w-3" })]
						})]
					})
				]
			})
		}, t.id);
	};
	const collectionJsonLd = {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Les conseils d'Alma",
		description: "Conseils pratiques pour la garde d'animaux, le comportement, la maison et l'entraide entre gens du coin.",
		url: "https://guardiens.fr/conseils",
		isPartOf: {
			"@type": "WebSite",
			name: "Guardiens",
			url: "https://guardiens.fr"
		}
	};
	if (tips.length > 0) {
		const items = tips.slice(0, 100).map((t, idx) => {
			const breed = extractBreed(t.context_filter);
			const work = {
				"@type": "CreativeWork",
				name: breed ? `${TYPE_LABEL[t.fact_type]} : ${breed.breed}` : TYPE_LABEL[t.fact_type],
				text: t.content
			};
			if (t.source_url) {
				work.url = t.source_url;
				work.citation = t.source_url;
			}
			return {
				"@type": "ListItem",
				position: idx + 1,
				item: work
			};
		});
		collectionJsonLd.mainEntity = {
			"@type": "ItemList",
			numberOfItems: items.length,
			itemListElement: items
		};
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Les conseils d'Alma",
			description: "Les conseils d'Alma : soins, comportement chien et chat, maison, saison, races et entraide. Une bibliothèque de repères concis pour bien accueillir les animaux.",
			path: "/conseils",
			canonical: "/conseils"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify(collectionJsonLd) }
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-col",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0 px-[5%] md:px-[8%] py-8 md:py-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Les conseils d'Alma" }] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 mt-4 mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatar, {
							size: 72,
							animateIn: true,
							breathe: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-heading text-3xl md:text-4xl font-bold tracking-tight",
								children: "Les conseils d'Alma"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted-foreground mt-1 max-w-2xl",
								children: [
									"Je suis Alma, votre assistante Guardiens. Je vous aide à mieux connaître les animaux que vous gardez : le caractère de chaque race, ses besoins, ses habitudes. Je vous aide aussi côté logement : préparer une maison avant une garde, repérer les lieux de garde et les sentiers à explorer autour de vous. Parcourez mes conseils ci-dessous, et servez-vous des",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/races",
										className: "text-primary underline underline-offset-2 hover:text-primary/80",
										children: "fiches races"
									}),
									" ",
									"et des",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/guides",
										className: "text-primary underline underline-offset-2 hover:text-primary/80",
										children: "guides de villes"
									}),
									" ",
									": ils sont là pour vous aider à accueillir chaque animal en toute confiance."
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-8 p-4 rounded-lg border border-warning/30 bg-warning/5 text-sm text-foreground/85",
						children: DISCLAIMER
					}),
					seasonal.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
						on: lookPhone,
						id: "saison",
						title: "Conseils de saison",
						sub: seasonal.length === 1 ? "1 conseil" : `${seasonal.length} conseils`,
						last: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "saison",
							className: "mb-10 scroll-mt-24",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: lookPhone ? "sr-only" : "font-heading text-xl md:text-2xl font-semibold mb-4",
									children: "Conseils de saison"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: lookPhone ? "hidden" : "mb-5 overflow-hidden rounded-xl border border-border",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/assets/conseils-saison-VjLLXrz-.jpg",
										alt: "Aquarelle : un jardin arrosé en été, un chien à l'ombre et un chat sur le muret",
										className: "w-full aspect-[16/6] object-cover",
										loading: "lazy",
										width: 1200,
										height: 675
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
									children: seasonal.map(renderTip)
								})
							]
						})
					}),
					dailyPick && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl md:text-2xl font-semibold mb-4",
							children: "Le conseil du jour"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-muted/40 border border-border overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: "/assets/conseils-du-jour-CQImsdn3.jpg",
								alt: "Gouache : un carnet ouvert avec une empreinte de patte, deux tasses sur la table",
								className: "w-full aspect-[16/6] object-cover",
								loading: "lazy",
								width: 1200,
								height: 675
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5 md:p-7",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-4 mb-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatar, {
											size: 40,
											breathe: true
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm md:text-base text-foreground/85 leading-relaxed pt-2",
										children: "Aujourd'hui, je vous glisse ce repère."
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "max-w-3xl",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-base text-foreground leading-relaxed whitespace-pre-line",
										children: dailyPick.content
									}), dailyPick.source_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SourceLink, { url: dailyPick.source_url })
									})]
								})]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "sticky top-0 z-30 -mx-[5%] md:-mx-[8%] px-[5%] md:px-[8%] py-3 bg-background border-b border-border mb-6 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: lookPhone ? "-mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1" : "flex flex-wrap gap-2",
							children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: category === c.key ? "default" : "outline",
								size: "sm",
								className: lookPhone ? "min-h-11 shrink-0" : void 0,
								onClick: () => setCategory(c.key),
								children: c.label
							}, c.key))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative w-full max-w-md",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Rechercher un conseil",
									className: "pl-9"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								"aria-live": "polite",
								children: [
									filtered.length,
									" conseil",
									filtered.length > 1 ? "s" : ""
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: lookPhone ? "hidden" : "mb-6 overflow-hidden rounded-xl border border-border",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: conseils_bibliotheque_default,
							alt: "Gouache : un chien, un chat, un lapin et une poule réunis dans un jardin devant une maison",
							className: "w-full aspect-[16/5] object-cover",
							loading: "lazy",
							width: 1200,
							height: 675
						})
					}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-40 w-full" }, i))
					}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground text-sm",
						children: "Aucun conseil ne correspond à votre recherche pour l'instant."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: filtered.slice(0, shownCount).map(renderTip)
					}), filtered.length > shownCount && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: lookPhone ? "min-h-11 w-full" : void 0,
							onClick: showMore,
							children: "Voir plus de conseils"
						})
					})] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-12 text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/actualites",
							className: "inline-flex items-center gap-2 text-primary hover:underline font-medium",
							children: ["Explorer le hub Guides & Conseils", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
						})
					}),
					user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "mt-10 p-6 md:p-8 rounded-xl border border-border bg-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl md:text-2xl font-semibold mb-2",
								children: "Envie de mettre ces conseils en pratique ?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mb-4 max-w-2xl",
								children: "Décrivez votre maison et vos compagnons : les gardiens près de chez vous pourront candidater, déjà briefés par ces repères."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/sits/create",
										children: "Publier une annonce"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/dashboard",
										children: "Retour à mon tableau de bord"
									})
								})]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "mt-10 p-6 md:p-8 rounded-xl border border-border bg-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl md:text-2xl font-semibold mb-2",
								children: "Confier votre animal ou votre maison en toute confiance"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mb-4 max-w-2xl",
								children: "Guardiens est gratuit. Rejoignez les propriétaires qui trouvent leur gardien parmi les gens du coin."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/inscription?role=owner",
										children: "Créer mon espace propriétaire"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/annonces",
										children: "Voir les gardiens disponibles"
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 text-sm text-muted-foreground",
								children: [
									"Vous voulez garder des animaux ?",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/actualites/comment-devenir-home-sitter-france-guide-debutant",
										className: "text-primary hover:underline font-medium",
										children: "Devenez gardien"
									})
								]
							})
						]
					})
				]
			})
		})
	] });
}
//#endregion
export { AlmaTips as default };
