import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as slugify } from "./normalize-CXBXcD-i.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as LookMaybeFold } from "./LookMaybeFold-DVFgf43M.mjs";
import { a as extractDifficultyLevel, c as visibleBreeds, n as LEVEL_BADGE_CLASS, o as groupBreedsBySpecies, r as SPECIES_ORDER, s as searchBreeds, t as BreedCardImage } from "./breedsListingModel-DSjBxcXQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BreedsListing-Zr6pXKFs.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"breeds_listing\":{\"meta_title\":\"Races d'animaux : guides de garde à domicile | Guardiens\",\"meta_description\":\"Garder un chien, un chat, un cheval ou des poules selon sa race : tempérament, besoins, santé et conseils pratiques pour gardiens et propriétaires.\",\"h1\":\"Guides de garde par race\",\"subtitle\":\"Tempérament, alimentation, santé, conseils pratiques : une fiche par race pour bien préparer chaque garde, côté gardien comme côté propriétaire.\",\"species\":{\"dog\":\"Chiens\",\"cat\":\"Chats\",\"bird\":\"Oiseaux\",\"rodent\":\"Rongeurs\",\"farm_animal\":\"Animaux de ferme\",\"horse\":\"Équidés\",\"nac\":\"NAC\"},\"search_label\":\"Rechercher une fiche de race\",\"search_placeholder\":\"Rechercher une race (ex. labrador, maine coon)\",\"filter_all\":\"Toutes\",\"no_results\":\"Aucune fiche ne correspond à votre recherche.\",\"guides_note\":\"Une fiche de race dit qui vous confiez, un guide de ville dit où le promener.\",\"guides_cta\":\"Explorer les guides de villes\"}}"), true, true);
var CANONICAL = "https://guardiens.fr/races";
var breedSlug = (b) => `${b.species.toLowerCase()}-${slugify(b.breed)}`;
var EMPTY_BREEDS = [];
var BreedsListing = () => {
	const lookPhone = useIsMobile() && isLookOn();
	const { t } = useTranslation();
	const { data: breeds = EMPTY_BREEDS } = useQuery({
		queryKey: ["breeds-listing"],
		queryFn: async () => {
			const { data } = await supabase.from("breed_profiles").select("species, breed, image_url, image_alt, difficulty_level").order("species").order("breed");
			return data || [];
		}
	});
	const [query, setQuery] = (0, import_react.useState)("");
	const [speciesFilter, setSpeciesFilter] = (0, import_react.useState)("all");
	const listed = (0, import_react.useMemo)(() => visibleBreeds(breeds), [breeds]);
	const searched = (0, import_react.useMemo)(() => searchBreeds(listed, query), [listed, query]);
	const sections = (0, import_react.useMemo)(() => {
		const grouped = groupBreedsBySpecies(searched);
		return speciesFilter === "all" ? grouped : grouped.filter((s) => s.species === speciesFilter);
	}, [searched, speciesFilter]);
	const countBySpecies = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const b of listed) map.set(b.species, (map.get(b.species) ?? 0) + 1);
		return map;
	}, [listed]);
	const presentSpecies = (0, import_react.useMemo)(() => [...SPECIES_ORDER, ...[...countBySpecies.keys()].filter((s) => !SPECIES_ORDER.includes(s)).sort()].filter((s) => countBySpecies.has(s)), [countBySpecies]);
	const TITLE = t("breeds_listing.meta_title");
	const DESCRIPTION = t("breeds_listing.meta_description");
	const itemListElement = listed.map((b, i) => ({
		"@type": "ListItem",
		position: i + 1,
		url: `https://guardiens.fr/races/${breedSlug(b)}`,
		name: b.breed
	}));
	const breadcrumbJsonLd = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: "Accueil",
			item: "https://guardiens.fr/"
		}, {
			"@type": "ListItem",
			position: 2,
			name: "Fiches de race",
			item: CANONICAL
		}]
	};
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: TITLE,
		description: DESCRIPTION,
		url: CANONICAL,
		inLanguage: "fr",
		mainEntity: {
			"@type": "ItemList",
			name: "Fiches de race d'animaux",
			numberOfItems: itemListElement.length,
			itemListOrder: "https://schema.org/ItemListOrderAscending",
			itemListElement
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: TITLE,
		description: DESCRIPTION,
		path: "/races",
		canonical: CANONICAL,
		jsonLd: [jsonLd, breadcrumbJsonLd],
		ready: breeds.length > 0
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 max-w-5xl mx-auto px-4 py-8 md:py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-6 md:mb-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl md:text-4xl font-bold text-foreground mb-3",
					children: t("breeds_listing.h1")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground text-lg max-w-2xl",
					children: t("breeds_listing.subtitle")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 md:mb-10 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "breed-search",
						className: "sr-only",
						children: t("breeds_listing.search_label")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "breed-search",
						type: "search",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: t("breeds_listing.search_placeholder"),
						className: "w-full max-w-md rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": speciesFilter === "all",
							onClick: () => setSpeciesFilter("all"),
							className: speciesFilter === "all" ? "rounded-full bg-primary text-primary-foreground px-3 py-1 text-sm font-medium" : "rounded-full border border-border bg-card px-3 py-1 text-sm text-foreground hover:border-primary/60 transition",
							children: [
								t("breeds_listing.filter_all"),
								" (",
								listed.length,
								")"
							]
						}), presentSpecies.map((species) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": speciesFilter === species,
							onClick: () => setSpeciesFilter(species),
							className: speciesFilter === species ? "rounded-full bg-primary text-primary-foreground px-3 py-1 text-sm font-medium" : "rounded-full border border-border bg-card px-3 py-1 text-sm text-foreground hover:border-primary/60 transition",
							children: [
								t(`breeds_listing.species.${species}`, { defaultValue: species }),
								" (",
								countBySpecies.get(species),
								")"
							]
						}, species))]
					})
				]
			}),
			sections.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground py-8",
				children: t("breeds_listing.no_results")
			}),
			sections.map(({ species, breeds: list }, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
				on: lookPhone && speciesFilter === "all" && !query.trim(),
				id: `espece-${species}`,
				title: t(`breeds_listing.species.${species}`, { defaultValue: species }),
				sub: list.length === 1 ? "1 fiche" : `${list.length} fiches`,
				last: index === sections.length - 1,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mb-8 md:mb-12",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-heading text-2xl font-semibold text-foreground mb-4",
						children: [
							t(`breeds_listing.species.${species}`, { defaultValue: species }),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-base font-normal text-muted-foreground",
								children: [
									"(",
									list.length,
									")"
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4",
						children: list.map((b) => {
							const level = extractDifficultyLevel(b.difficulty_level);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: `/races/${breedSlug(b)}`,
								className: "group block rounded-xl border border-border bg-card overflow-hidden hover:border-primary/60 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreedCardImage, {
									entry: b,
									speciesLabel: t(`breeds_listing.species.${species}`, { defaultValue: species })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "capitalize text-foreground font-medium leading-snug group-hover:text-primary transition-colors",
										children: b.breed
									}), level && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${LEVEL_BADGE_CLASS[level]}`,
										children: level
									})]
								})]
							}, breedSlug(b));
						})
					})]
				})
			}, species)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mt-4 pt-6 border-t border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-muted-foreground",
					children: [
						t("breeds_listing.guides_note"),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/guides",
							className: "text-primary font-medium hover:underline",
							children: t("breeds_listing.guides_cta")
						})
					]
				})
			})
		]
	})] });
};
//#endregion
export { BreedsListing as default };
