import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, r as Navigate, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as SECTION_OG_IMAGES, r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { h as useMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { C as outingState, E as placesLine, b as outingPlaceLine, f as feeLabel, g as outingDateLabel, h as outingCategory, o as OUTING_CATEGORIES, s as OUTING_COPY, w as outingTagLabel, y as outingPath } from "./outings-qYWPA0yY.mjs";
import { t as LookMaybeFold } from "./LookMaybeFold-DVFgf43M.mjs";
import { t as capitalizeFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as HUB_ARTICLES } from "./hubArticles-BswAN4tt.mjs";
import { a as HubBody, c as HubSettingsLine, i as HubArticles, l as HubStat, n as HUB_SHELL, o as HubHeader, r as HUB_TABS, s as HubIdeas, t as EntraideSortiesTabs, u as HubWhy } from "./EntraideSortiesTabs-BPf1jKjr.mjs";
import { t as useOutingsEnabled } from "./useOutingsEnabled-DEeBun9T.mjs";
import { s as fetchUpcomingOutings } from "./outingsData-BDuefYUl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Sorties-Cfh5R9_z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Carte d'une sortie dans une liste : gouache de la catégorie, jour, lieu, places. */
var OutingCard = ({ outing }) => {
	const category = outingCategory(outing.category);
	const state = outingState(outing);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "relative flex gap-3.5 rounded-2xl border border-border bg-card p-3.5",
		"data-testid": "outing-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: category.art,
			alt: category.alt,
			width: 84,
			height: 84,
			loading: "lazy",
			className: "h-[84px] w-[84px] shrink-0 object-contain"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-1 flex-col gap-1.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "self-start rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-primary",
					children: outingTagLabel(outing)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-[17px] font-semibold leading-snug",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: outingPath(outing.slug),
						className: "text-foreground no-underline hover:underline after:absolute after:inset-0",
						children: outing.title
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm leading-snug text-muted-foreground",
					children: [
						outingDateLabel(outing.starts_at),
						" · ",
						outingPlaceLine(outing)
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: `text-sm font-semibold ${state === "open" ? "text-primary" : "text-muted-foreground"}`,
					children: [
						placesLine(outing),
						" · ",
						feeLabel(outing.participation_eur)
					]
				})
			]
		})]
	});
};
var EMPTY_OUTINGS = [];
/** Lot SORT1 : onglet Sorties de la rubrique « Entraide & sorties ». */
var Sorties = () => {
	const lookPhone = useIsMobile() && isLookOn();
	const { enabled, loading: gateLoading, preview } = useOutingsEnabled();
	const { user, isAuthenticated } = useAuth();
	const { data: profile } = useMyProfile(user?.id);
	const { data: outingsResult, isPending } = useQuery({
		queryKey: ["upcoming-outings"],
		enabled,
		queryFn: () => fetchUpcomingOutings()
	});
	const outings = outingsResult?.data ?? EMPTY_OUTINGS;
	const loading = enabled && isPending;
	const failed = !!outingsResult?.error;
	const [category, setCategory] = (0, import_react.useState)("all");
	const navigate = useNavigate$1();
	(0, import_react.useEffect)(() => {
		if (!outingsResult || outingsResult.error) return;
		trackEvent("outings_list_viewed", { metadata: { count: outingsResult.data.length } });
	}, [outingsResult]);
	const memberCity = capitalizeFirstName(profile?.city) || null;
	const memberPostal = profile?.postal_code || "";
	const { near, far } = (0, import_react.useMemo)(() => {
		const filtered = category === "all" ? outings : outings.filter((o) => o.category === category);
		if (!memberPostal) return {
			near: filtered,
			far: []
		};
		const dept = memberPostal.slice(0, 2);
		return {
			near: filtered.filter((o) => o.place_kind === "online" || o.postal_code.slice(0, 2) === dept),
			far: filtered.filter((o) => o.place_kind !== "online" && o.postal_code.slice(0, 2) !== dept)
		};
	}, [
		outings,
		category,
		memberPostal
	]);
	const usedCategories = (0, import_react.useMemo)(() => OUTING_CATEGORIES.filter((c) => outings.some((o) => o.category === c.value)), [outings]);
	if (gateLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-2xl p-5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full rounded-2xl" })
	});
	if (!enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/petites-missions",
		replace: true
	});
	const proposeHref = isAuthenticated ? "/sorties/proposer" : `/inscription?redirect=${encodeURIComponent("/sorties/proposer")}`;
	const empty = !loading && !failed && near.length === 0;
	const upcoming = outings.length;
	const pickIdea = (value) => {
		trackEvent("outing_propose_clicked", {
			source: "sorties_idea",
			metadata: { category: value }
		});
		const form = `/sorties/proposer?categorie=${encodeURIComponent(value)}`;
		navigate(isAuthenticated ? form : `/inscription?redirect=${encodeURIComponent(form)}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `${HUB_SHELL} flex flex-col gap-4 pb-24`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Sorties et parties près de chez vous",
				description: "Belote, balade, sport, atelier : des moments à quelques-uns entre membres Guardiens, avec des places comptées. Guardiens est gratuit.",
				path: "/sorties",
				noindex: preview,
				image: SECTION_OG_IMAGES.sorties.url,
				imageAlt: SECTION_OG_IMAGES.sorties.alt
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
						label: "Entraide & sorties",
						href: "/petites-missions"
					}, { label: "Sorties" }] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: HUB_TABS,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideSortiesTabs, { active: "sorties" })
				}),
				preview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "mt-3 rounded-xl bg-accent/40 px-4 py-3 text-sm",
					children: "Aperçu réservé à l'équipe : la rubrique s'ouvre aux membres quand le réglage « sorties » est allumé."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubHeader, {
					title: OUTING_COPY.sortiesTitle,
					phrase: OUTING_COPY.sortiesIntro,
					phraseShort: OUTING_COPY.sortiesIntroShort,
					actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						className: "h-[52px] rounded-2xl text-base sm:h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: proposeHref,
							onClick: () => trackEvent("outing_propose_clicked", { source: "sorties_tab" }),
							children: OUTING_COPY.propose
						})
					}),
					stat: loading || failed || upcoming === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubStat, {
						value: upcoming,
						label: upcoming === 1 ? "sortie à venir" : "sorties à venir",
						href: "#sorties-liste"
					}),
					children: isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubSettingsLine, {
						summary: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Autour de ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: "font-semibold",
							children: memberCity || "chez vous"
						})] }),
						action: "Changer",
						to: "/profile"
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubBody, {
				after: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
					on: lookPhone,
					id: "idees",
					title: "Une idée pour commencer",
					sub: "Belote, balade, vélo, atelier",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubIdeas, {
						id: "sorties-ideas-title",
						ideas: OUTING_CATEGORIES.slice(0, 6).map((c) => ({
							key: c.value,
							label: c.label,
							image: c.art
						})),
						onPick: (idea) => pickIdea(idea.key)
					})
				}),
				list: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "sorties-liste",
							className: "scroll-mt-24 font-heading text-xl font-semibold text-foreground sm:text-2xl",
							children: "Sorties à venir"
						}),
						usedCategories.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							role: "group",
							"aria-label": "Activités",
							children: [{
								value: "all",
								label: "Tout"
							}, ...usedCategories].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": category === c.value,
								onClick: () => setCategory(c.value),
								className: `h-11 rounded-full border px-3.5 text-sm ${category === c.value ? "border-primary bg-primary/10 font-semibold text-primary" : "border-input bg-card font-medium text-foreground"}`,
								children: c.label
							}, c.value))
						}),
						loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col gap-3",
							"aria-busy": "true",
							children: [
								0,
								1,
								2
							].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-[116px] w-full rounded-2xl" }, i))
						}),
						failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "rounded-xl border border-border bg-card px-4 py-3 text-sm",
							children: "Lecture impossible pour le moment. Rechargez la page dans un instant."
						}),
						!loading && !failed && near.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-3 md:grid-cols-2",
							children: near.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutingCard, { outing: o }, o.id))
						}),
						empty && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "flex flex-col items-center gap-3.5 rounded-[20px] bg-accent/30 px-5 py-6 text-center",
							"data-testid": "outings-empty",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: outingCategory("balades").art,
									alt: "",
									width: 180,
									height: 180,
									className: "h-[180px] w-[180px] object-contain"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-2xl font-bold leading-tight",
									children: OUTING_COPY.emptyTitle(memberCity)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base leading-relaxed",
									children: OUTING_COPY.emptyBody
								})
							]
						}),
						!loading && !failed && far.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "flex flex-col gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[17px] font-semibold",
								children: "Un peu plus loin"
							}), far.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutingCard, { outing: o }, o.id))]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LookMaybeFold, {
				on: lookPhone,
				id: "loin",
				title: "Pour aller plus loin",
				sub: `${HUB_ARTICLES.sorties.length} articles`,
				last: true,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubWhy, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubArticles, { articles: HUB_ARTICLES.sorties })]
			})
		]
	});
};
//#endregion
export { Sorties as default };
