import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { A as walkPath, N as walkTags, T as shareWalkPath, h as fetchCityWalks } from "./walks-BlicACT3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GuideWalksBlock-D2OW2kKm.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot CLE5b2a (09/12/2026, maquette « Balades dans les guides », GO de
* Jérémie) : « Les balades proposées par nos membres » dans le guide d'une
* ville, après les lieux. Balades publiées à 15 km du centre du guide
* (get_city_walks). Sans balade : l'invitation « La première balade de X peut
* venir de vous », dans le guide seulement.
*/
/**
* Lecture partagée des balades d'un guide : la page l'attend avant de dire à
* Prerender qu'elle est prête (walksPending), pour que le bloc soit dans la
* copie servie aux robots.
*/
function useCityWalks(guideSlug, limit) {
	return useQuery({
		queryKey: [
			"city-walks",
			guideSlug,
			limit
		],
		enabled: !!guideSlug,
		staleTime: 3e5,
		refetchOnWindowFocus: false,
		queryFn: () => fetchCityWalks(guideSlug, limit)
	});
}
/** Vrai tant que les balades d'un guide connu ne sont ni lues ni en échec. */
function walksPending(guideSlug, query) {
	return !!guideSlug && query.isPending;
}
function WalkCard({ w }) {
	const tags = walkTags(w);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: walkPath(w.guide_slug, w.slug),
		className: "flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50",
		"data-testid": "guide-walk-card",
		children: [w.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: w.photo,
			alt: `Balade ${w.name}`,
			loading: "lazy",
			className: "h-36 w-full object-cover"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-36 items-center justify-center bg-[#F6EFE6] px-4 text-center text-sm text-[#8A5D3B]",
			children: ["Départ : ", w.start_label]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col gap-1 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-heading text-base font-semibold text-foreground",
					children: w.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm text-muted-foreground",
					children: [w.city, ...tags.slice(0, 3)].join(" · ")
				}),
				(w.from_sit || w.thanks > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-auto pt-1 text-xs font-semibold text-[#8A5D3B]",
					children: [w.from_sit ? "Testée pendant une garde" : null, w.thanks > 0 ? `${w.thanks} merci${w.thanks > 1 ? "s" : ""}` : null].filter(Boolean).join(" · ")
				})
			]
		})]
	}) });
}
/** hideInvite (lot CLE6) : l'invitation du coin calme porte déjà « Partager une balade ». */
function GuideWalksBlock({ guideSlug, city, hideInvite = false }) {
	const { data, isLoading } = useCityWalks(guideSlug, 6);
	if (isLoading) return null;
	const walks = data?.walks ?? [];
	const share = shareWalkPath({ guide: guideSlug });
	const onShare = () => {
		try {
			trackEvent("walk_share_opened", { metadata: {
				source: "guide",
				guide: guideSlug
			} });
		} catch {}
	};
	if (walks.length === 0) {
		if (hideInvite) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-14 rounded-2xl border border-dashed border-[#CDBFAE] bg-[#FBF7F1] p-6",
			"data-testid": "guide-walks-invite",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-heading text-xl font-semibold text-foreground",
					children: [
						"La première balade de ",
						city,
						" peut venir de vous"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-[15px] leading-relaxed text-foreground",
					children: "Un parcours que vous faites avec votre chien, ou celui d'une garde dans le coin : il rejoint ce guide après relecture."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					className: "mt-4 min-h-11",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: share,
						onClick: onShare,
						children: "Partager une balade"
					})
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-14 border-t border-border pt-10",
		"data-testid": "guide-walks",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-xl font-semibold text-foreground",
				children: "Les balades proposées par nos membres"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: [
					"Des parcours testés avec un chien, autour de ",
					city,
					", relus par l'équipe."
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				className: "min-h-11",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: share,
					onClick: onShare,
					children: "Partager la vôtre"
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
			children: walks.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalkCard, { w }, `${w.guide_slug}-${w.slug}`))
		})]
	});
}
/**
* Lot CLE5b2b (09/12/2026) : les balades d'un guide sur la page
* /house-sitting de la commune et sous un article relié à une ville.
* Trois balades au plus (15 km du centre du guide, get_city_walks) ; rien
* tant qu'aucune balade n'est publiée (l'invitation reste propre au guide).
*/
function NearbyWalksBlock({ guideSlug, city, source }) {
	const { data } = useCityWalks(guideSlug, 3);
	const walks = data?.walks ?? [];
	if (walks.length === 0) return null;
	const total = data?.total ?? walks.length;
	const onGuide = () => {
		try {
			trackEvent("walk_block_clicked", { metadata: {
				source,
				guide: guideSlug
			} });
		} catch {}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10 border-t border-border pt-8",
		"data-testid": "nearby-walks",
		"data-source": source,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-heading text-xl font-semibold text-foreground",
				children: ["Balades avec un chien autour de ", city]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: "Proposées par nos membres, relues par l'équipe."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: walks.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalkCard, { w }, `${w.guide_slug}-${w.slug}`))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/guides/${guideSlug}`,
				onClick: onGuide,
				className: "mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline",
				"data-testid": "nearby-walks-guide",
				children: total > walks.length ? `Les ${total} balades du guide de ${city}` : `Le guide de ${city} avec son chien`
			})
		]
	});
}
//#endregion
export { walksPending as a, useCityWalks as i, NearbyWalksBlock as n, WalkCard as r, GuideWalksBlock as t };
