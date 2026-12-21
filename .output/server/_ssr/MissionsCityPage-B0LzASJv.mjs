import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { n as initialIsMobile } from "./sink-OAbZut0p.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { r as Navigate, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
import { t as buildOgImageUrl } from "./ogImage-CQ_9zFpp.mjs";
import { r as haversineDistance } from "./geocode--nw7k58q.mjs";
import { n as NeedCard, o as sortHelpers, t as HelperCard } from "./EntraideCards-BpgWJ5e_.mjs";
import { n as MISSIONS_CITIES, t as EntraideProofs } from "./missionsCityContent-RYC0ssMF.mjs";
import { n as visibleToPublic } from "./missionSensitivity-DFgm-foJ.mjs";
import { a as isEntraideCityIndexable, t as ENTRAIDE_ACTIVITY_VIEW } from "./entraideCityIndexability-9jEFfU0n.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MissionsCityPage-B0LzASJv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SEO-E : douze personnes au plus dans le HTML servi (Lyon en servait 80),
* la suite s'affiche au clic sur « Voir plus », côté client.
*/
var CITY_HELPERS_PAGE_SIZE = 12;
/**
* Lot SEO-E : règle partagée avec le sitemap et llms.txt. Vue d'activité
* illisible (migration 0101 pas encore appliquée) : la page reste indexable,
* comme avant le lot.
*/
var fetchCityIndexable = async (citySlug) => {
	const { data, error } = await supabase.from(ENTRAIDE_ACTIVITY_VIEW).select("latitude, longitude, created_on");
	if (error || !Array.isArray(data)) return true;
	return isEntraideCityIndexable(citySlug, data);
};
var EntraideMap = lazyWithRetry(() => import("./EntraideMap-TFsOkCeE.mjs"), "EntraideMap");
var isInsideRadius = (center, radiusKm, latitude, longitude) => latitude !== null && longitude !== null && haversineDistance(center.lat, center.lng, latitude, longitude) <= radiusKm;
var fetchAvailableProfiles = async () => {
	const rows = [];
	const pageSize = 1e3;
	for (let from = 0;; from += pageSize) {
		const { data } = await supabase.from("public_profiles").select("id, latitude_approx, longitude_approx").eq("available_for_help", true).not("latitude_approx", "is", null).not("longitude_approx", "is", null).range(from, from + pageSize - 1);
		const page = data || [];
		rows.push(...page);
		if (page.length < pageSize) break;
	}
	return rows;
};
var cityAvailabilityLabel = (count, cityName) => count >= 5 ? `${count} personnes disponibles autour de ${cityName}` : "La carte se remplit avec les coups de main du coin.";
var MissionsCityPage = ({ citySlug }) => {
	const c = MISSIONS_CITIES[citySlug];
	const [needs, setNeeds] = (0, import_react.useState)([]);
	const [helpers, setHelpers] = (0, import_react.useState)([]);
	const [availableCount, setAvailableCount] = (0, import_react.useState)(0);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [indexable, setIndexable] = (0, import_react.useState)(true);
	const [helpersShown, setHelpersShown] = (0, import_react.useState)(12);
	const [view, setView] = (0, import_react.useState)("needs");
	const [mapOpen, setMapOpen] = (0, import_react.useState)(() => !initialIsMobile());
	(0, import_react.useEffect)(() => {
		if (!c) return;
		let active = true;
		const load = async () => {
			const [cityIndexable, profiles, needsResult, helpersResult, countsResult] = await Promise.all([
				fetchCityIndexable(c.slug).catch(() => true),
				fetchAvailableProfiles(),
				supabase.from("public_small_missions").select("id, slug, title, description, city, date_needed, end_date, latitude, longitude, photos, sit_mode").eq("status", "open").eq("mission_type", "besoin").order("created_at", { ascending: false }),
				supabase.from("public_helpers").select("id, first_name, avatar_url, city, latitude_approx, longitude_approx, helps_with, competences, last_active_on"),
				supabase.from("public_mission_response_counts").select("mission_id, response_count")
			]);
			if (!active) return;
			const counts = new Map((countsResult.data || []).map((row) => [row.mission_id, row.response_count || 0]));
			const today = /* @__PURE__ */ new Date();
			today.setHours(0, 0, 0, 0);
			const localNeeds = (needsResult.data || []).filter((row) => {
				const date = row.end_date || row.date_needed;
				return (!date || new Date(date) >= today) && visibleToPublic(row, false) && isInsideRadius(c.coordinates, c.radiusKm, row.latitude, row.longitude);
			}).map((row) => ({
				...row,
				response_count: counts.get(row.id) || 0
			}));
			localNeeds.sort((a, b) => {
				return haversineDistance(c.coordinates.lat, c.coordinates.lng, Number(a.latitude), Number(a.longitude)) - haversineDistance(c.coordinates.lat, c.coordinates.lng, Number(b.latitude), Number(b.longitude));
			});
			const localHelpers = (helpersResult.data || []).flatMap((row) => row.id && row.first_name ? [{
				...row,
				id: row.id,
				first_name: row.first_name
			}] : []).filter((row) => isInsideRadius(c.coordinates, c.radiusKm, row.latitude_approx, row.longitude_approx));
			const sortedLocalHelpers = sortHelpers(localHelpers, (h) => haversineDistance(c.coordinates.lat, c.coordinates.lng, Number(h.latitude_approx), Number(h.longitude_approx)));
			setAvailableCount(profiles.filter((profile) => isInsideRadius(c.coordinates, c.radiusKm, profile.latitude_approx, profile.longitude_approx)).length);
			setNeeds(localNeeds);
			setHelpers(sortedLocalHelpers);
			setIndexable(cityIndexable);
			setLoading(false);
		};
		load();
		return () => {
			active = false;
		};
	}, [c]);
	const origin = (0, import_react.useMemo)(() => c ? [c.coordinates.lat, c.coordinates.lng] : null, [c]);
	if (!c) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/petites-missions",
		replace: true
	});
	const path = `/petites-missions/${c.slug}`;
	const distanceFromCity = (latitude, longitude) => latitude !== null && longitude !== null ? haversineDistance(c.coordinates.lat, c.coordinates.lng, latitude, longitude) : null;
	const helpersList = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-5 grid gap-4 md:grid-cols-2",
		children: helpers.slice(0, helpersShown).map((helper) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelperCard, {
			helper,
			distance: distanceFromCity(helper.latitude_approx, helper.longitude_approx),
			showDistance: true
		}, helper.id))
	}), helpers.length > helpersShown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		type: "button",
		variant: "outline",
		className: "mt-5",
		onClick: () => setHelpersShown((n) => n + 12),
		children: "Voir plus"
	})] });
	const faqSchema = {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: c.faq.map((item) => ({
			"@type": "Question",
			name: item.q,
			acceptedAnswer: {
				"@type": "Answer",
				text: item.a
			}
		}))
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: c.metaTitle,
		description: c.metaDescription,
		path,
		image: buildOgImageUrl({
			title: `Entraide à ${c.cityName}`,
			subtitle: "Coups de main entre gens du coin",
			kind: "mission"
		}),
		jsonLd: [faqSchema],
		noindex: !indexable,
		ready: !loading
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background font-body",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
				label: "Entraide",
				href: "/petites-missions"
			}, { label: c.cityName }] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "border-b border-border bg-background",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `mx-auto grid max-w-6xl gap-8 px-4 py-[52px] sm:px-6 lg:px-8 ${c.heroImage ? "md:grid-cols-[1fr_0.72fr] md:items-center" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-semibold text-primary",
									children: ["Entraide à ", c.cityName]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "mt-2 max-w-4xl font-heading text-3xl font-bold leading-tight text-foreground sm:text-5xl",
									children: c.h1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg",
									children: c.intro
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 flex flex-col gap-3 sm:flex-row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/inscription?redirect=/petites-missions/creer",
											children: "J'ai besoin d'un coup de main"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										variant: "outline",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/inscription?redirect=/petites-missions?vue=autour",
											children: "Je veux bien aider"
										})
									})]
								})
							] }), c.heroImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: c.heroImage,
								alt: c.heroAlt || "",
								width: 720,
								height: 480,
								className: "aspect-[3/2] w-full rounded-lg object-cover"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto max-w-6xl space-y-[52px] px-4 py-[52px] sm:px-6 lg:px-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								"aria-labelledby": "city-map-title",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-semibold text-primary",
										children: ["Autour de ", c.cityName]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "city-map-title",
										className: "mt-1 font-heading text-2xl font-semibold text-foreground",
										children: cityAvailabilityLabel(availableCount, c.cityName)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-5 flex flex-wrap items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "inline-grid grid-cols-2 rounded-lg border border-border bg-muted p-1",
											role: "tablist",
											"aria-label": "Choisir une vue",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												variant: view === "needs" ? "default" : "ghost",
												size: "sm",
												role: "tab",
												"aria-selected": view === "needs",
												onClick: () => setView("needs"),
												children: "Besoins"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												variant: view === "helpers" ? "default" : "ghost",
												size: "sm",
												role: "tab",
												"aria-selected": view === "helpers",
												onClick: () => setView("helpers"),
												children: "Autour de vous"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "inline-grid grid-cols-2 rounded-lg border border-border bg-muted p-1",
											role: "group",
											"aria-label": "Affichage des résultats",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												variant: !mapOpen ? "default" : "ghost",
												size: "sm",
												onClick: () => setMapOpen(false),
												children: "Liste"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												variant: mapOpen ? "default" : "ghost",
												size: "sm",
												onClick: () => setMapOpen(true),
												children: "Carte"
											})]
										})]
									}),
									mapOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-5",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
											fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[360px] animate-pulse rounded-lg bg-muted sm:h-[520px]" }),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideMap, {
												needs,
												helpers,
												focus: origin,
												tab: view
											})
										})
									}),
									!loading && !mapOpen && (view === "needs" ? needs.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-5 grid gap-4 md:grid-cols-2",
										children: needs.map((need) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedCard, {
											need,
											distance: distanceFromCity(need.latitude, need.longitude),
											showDistance: true
										}, need.id))
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-5 rounded-lg border border-border p-5 text-sm text-muted-foreground",
										children: "Le prochain besoin apparaîtra ici. Vous pouvez décrire le vôtre dès maintenant."
									}) : helpers.length > 0 ? helpersList : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-5 rounded-lg border border-border p-5 text-sm text-muted-foreground",
										children: "Les premières personnes qui décrivent leurs coups de main apparaîtront ici."
									}))
								]
							}),
							mapOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								"aria-labelledby": "city-needs-title",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									id: "city-needs-title",
									className: "font-heading text-2xl font-semibold text-foreground",
									children: ["Besoins ouverts près de ", c.cityName]
								}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 grid gap-4 md:grid-cols-2",
									"aria-busy": "true",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-lg bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-lg bg-muted" })]
								}) : needs.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-5 grid gap-4 md:grid-cols-2",
									children: needs.map((need) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedCard, {
										need,
										distance: distanceFromCity(need.latitude, need.longitude),
										showDistance: true
									}, need.id))
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-5 rounded-lg border border-border p-5 text-sm text-muted-foreground",
									children: "Le prochain besoin apparaîtra ici. Vous pouvez décrire le vôtre dès maintenant."
								})]
							}),
							mapOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								"aria-labelledby": "city-helpers-title",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									id: "city-helpers-title",
									className: "font-heading text-2xl font-semibold text-foreground",
									children: "Autour de vous"
								}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 grid gap-4 md:grid-cols-2",
									"aria-busy": "true",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-lg bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-lg bg-muted" })]
								}) : helpers.length > 0 ? helpersList : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-5 rounded-lg border border-border p-5 text-sm text-muted-foreground",
									children: "Les premières personnes qui décrivent leurs coups de main apparaîtront ici."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideProofs, {
								origin,
								title: `Ça s'est passé près de ${c.cityName}`
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "border-y border-border bg-muted/30",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto max-w-3xl space-y-[52px] px-4 py-[52px] sm:px-6",
							children: c.sections.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-2xl font-semibold leading-snug text-foreground",
								children: section.heading
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg",
								children: section.body
							})] }, section.heading))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mx-auto max-w-3xl px-4 py-[52px] sm:px-6",
						"aria-labelledby": "city-faq-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "city-faq-title",
							className: "font-heading text-2xl font-semibold text-foreground",
							children: ["Questions fréquentes, ", c.cityName]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
							type: "single",
							collapsible: true,
							className: "mt-5 space-y-3",
							children: c.faq.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
								value: `faq-${index}`,
								className: "rounded-lg border border-border bg-card px-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
									className: "text-left font-semibold",
									children: item.q
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
									className: "leading-relaxed text-muted-foreground",
									children: item.a
								})]
							}, item.q))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
		]
	})] });
};
//#endregion
export { CITY_HELPERS_PAGE_SIZE, cityAvailabilityLabel, MissionsCityPage as default };
