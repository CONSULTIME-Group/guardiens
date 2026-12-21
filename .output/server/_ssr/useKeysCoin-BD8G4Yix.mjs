import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { i as useKeysEnabled } from "./useKeysGrades-Bz7u7-47.mjs";
import { a as coinFigures, c as seasonCircles, d as seasonTitle, f as seasonWhisper, i as coinDateLine, n as PROPOSE_OUTING_HREF, o as coinSentence, p as shareWalkHref, r as SEASON_HOW, s as coinShown, t as COIN_COLUMNS } from "./keysCoin-siIOJva-.mjs";
import { i as ownerPublishHref } from "./almaVisitorSearch-CKx91u0X.mjs";
import { u as stampImage } from "./keysMenagerie-BsFXwPyA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useKeysCoin-BD8G4Yix.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot CLE6 (09/12/2026, maquette « Le coin et la saison » validée par Jérémie,
* refonte « carnet » du même soir) : bloc « Le coin de {ville} ».
*
* Page de carnet au bord droit déchiré, timbre aquarelle de la région penché,
* cachet « {VILLE} · À 15 KM », chiffres en grand, une ligne de dates.
* Visible de tous et servi aux robots dès 3 gestes en 90 jours ; en dessous,
* l'invitation « Le coin de {ville} attend son premier geste » (guide seul).
* Saison (cercles encrés, phrase, boutons) derrière le drapeau « Les clés ».
*/
var TORN_EDGE = "polygon(0 0, 95.4% 0.0%, 96.5% 2.9%, 96.1% 5.6%, 94.6% 9.0%, 94.5% 12.7%, 94.6% 16.3%, 95.8% 19.1%, 94.8% 23.6%, 96.4% 26.7%, 96.2% 31.5%, 97.5% 35.0%, 97.1% 37.7%, 94.9% 40.9%, 95.4% 43.7%, 95.0% 48.2%, 96.4% 52.2%, 96.2% 55.6%, 94.6% 58.3%, 96.6% 61.3%, 95.4% 64.8%, 95.9% 68.8%, 96.9% 72.1%, 95.2% 76.3%, 96.1% 80.2%, 96.7% 84.9%, 97.5% 88.1%, 95.7% 90.9%, 94.9% 95.3%, 94.5% 99.1%, 96.5% 100%, 0 100%)";
var INK = "#2C6D50";
var BROWN = "#8A5D3B";
/** Feuille de carnet : papier chaud, bord droit déchiré, ombre portée douce. */
function CarnetPage({ children, className = "", labelledBy, testId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		style: { filter: "drop-shadow(0 8px 14px rgba(90, 60, 30, 0.14))" },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			"aria-labelledby": labelledBy,
			"data-testid": testId,
			className: `bg-[#FBF6EC] ${className}`,
			style: { clipPath: TORN_EDGE },
			children
		})
	});
}
/** Cachet postal circulaire posé sur le timbre. */
function Postmark({ ring, center, size, color = INK, className = "" }) {
	const pathId = `cachet-${(0, import_react.useId)().replace(/[^a-zA-Z0-9_-]/g, "")}`;
	const text = `${ring} · ${ring} · `;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		"aria-hidden": "true",
		viewBox: "0 0 120 120",
		width: size,
		height: size,
		className,
		style: { opacity: .85 },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				id: pathId,
				d: "M60 60 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "60",
				cy: "60",
				r: "48",
				fill: "none",
				stroke: color,
				strokeWidth: "2.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "60",
				cy: "60",
				r: "30",
				fill: "none",
				stroke: color,
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				fontFamily: "Outfit, sans-serif",
				fontSize: "10",
				fontWeight: "700",
				letterSpacing: "1",
				fill: color,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textPath", {
					href: `#${pathId}`,
					children: text
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "60",
				y: "64",
				textAnchor: "middle",
				fontFamily: "Outfit, sans-serif",
				fontSize: center.length > 8 ? 9 : 11,
				fontWeight: "700",
				fill: color,
				children: center
			})
		]
	});
}
/** Timbre de la région, penché, avec son cachet. */
function StampWithPostmark({ region, ring, center, size = 92, color }) {
	const img = stampImage(region);
	const box = Math.round(size * 1.13);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative shrink-0",
		style: {
			width: box,
			height: box
		},
		"aria-hidden": "true",
		children: [img && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: img,
			alt: "",
			width: 400,
			height: 400,
			loading: "lazy",
			className: "absolute left-0 object-contain",
			style: {
				top: Math.round(size * .04),
				width: size,
				height: size,
				transform: "rotate(-5deg)"
			}
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Postmark, {
			ring,
			center,
			size: Math.round(size * .93),
			color,
			className: "absolute"
		})]
	});
}
var ROTATIONS = [
	-8,
	5,
	-3,
	7,
	-6,
	4,
	-2,
	6,
	-5,
	3,
	-7,
	2
];
/** Cercles de la saison : encrés quand un geste a compté. */
/** Lot CLE10b : cercle vide lisible sur le papier crème comme sur le beige du défi (#8F7D66). */
var EMPTY_CIRCLE = "#8F7D66";
function SeasonCircles({ target, done, size = 26 }) {
	const c = seasonCircles(target, done);
	if (!c) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "font-heading text-2xl font-semibold text-foreground",
		"data-testid": "coin-season-count",
		children: [
			Math.min(done, target),
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-base font-normal text-muted-foreground",
				children: ["sur ", target]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "img",
		"aria-label": `${c.filled} geste${c.filled > 1 ? "s" : ""} sur ${c.total}`,
		className: "flex flex-wrap gap-1.5",
		"data-testid": "coin-season-circles",
		children: Array.from({ length: c.total }, (_, i) => i < c.filled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"data-filled": "true",
			className: "inline-flex items-center justify-center rounded-full",
			style: {
				width: size,
				height: size,
				background: INK,
				border: "3px double #FBF6EC",
				outline: `1.5px solid ${INK}`,
				transform: `rotate(${ROTATIONS[i % ROTATIONS.length]}deg)`
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-1.5 w-1.5 rounded-full bg-[#FBF6EC]" })
		}, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "rounded-full",
			style: {
				width: size,
				height: size,
				border: `2px dashed ${i === c.filled ? INK : EMPTY_CIRCLE}`
			}
		}, i))
	});
}
function Figures({ stats, size }) {
	const num = size === "lg" ? "text-[36px]" : "text-[34px]";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap items-baseline gap-x-3.5 gap-y-1",
		"data-testid": "coin-figures",
		children: coinFigures(stats).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "m-0 flex items-baseline gap-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
				className: `font-heading ${num} font-semibold leading-none text-foreground`,
				children: f.n
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm text-foreground",
				children: f.label
			})]
		}, f.key))
	});
}
var primaryBtn = "inline-flex min-h-11 items-center rounded-full bg-primary px-[18px] text-[14.5px] font-semibold text-primary-foreground no-underline shadow-[0_6px_14px_rgba(44,109,80,0.24)] hover:bg-primary/90";
var textLink = "inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80";
function GuideActions({ guideSlug, source }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-x-3.5 gap-y-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: shareWalkHref(guideSlug),
			className: primaryBtn,
			onClick: () => trackEvent("coin_block_clicked", { metadata: {
				source,
				action: "balade",
				guide: guideSlug
			} }),
			children: "Partager une balade"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: PROPOSE_OUTING_HREF,
			className: textLink,
			onClick: () => trackEvent("coin_block_clicked", { metadata: {
				source,
				action: "sortie",
				guide: guideSlug
			} }),
			children: "ou proposer une sortie"
		})]
	});
}
/** Invitation d'un coin calme (moins de 3 gestes en 90 jours), guide seul. */
function CoinInvitation({ guideSlug, city, region }) {
	const img = region ? stampImage(region) : null;
	const titleId = `coin-invite-${guideSlug}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CarnetPage, {
		labelledBy: titleId,
		testId: "coin-invitation",
		className: "flex flex-col gap-3.5 py-6 pl-5 pr-10 md:pl-7 md:pr-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end gap-3.5",
				children: [img && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: img,
					alt: "",
					width: 400,
					height: 400,
					loading: "lazy",
					className: "h-24 w-24 shrink-0 object-contain",
					style: { transform: "rotate(4deg)" }
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-1.5 font-heading text-[15px] italic text-muted-foreground",
					children: "Un timbre encore vierge."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: titleId,
				className: "m-0 font-heading text-[28px] font-semibold leading-tight text-foreground",
				children: [
					"Le coin de ",
					city,
					" attend son premier geste"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "m-0 text-[15px] leading-relaxed text-foreground",
				children: "Une balade avec votre chien, une soirée jeux : le premier geste donne le ton."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideActions, {
				guideSlug,
				source: "guide_invitation"
			})
		]
	});
}
/**
* Bloc du coin. variant guide : guide de ville (invitation sous le seuil) ;
* variant city : page /house-sitting/{ville} (rien sous le seuil, bouton de
* publication d'annonce).
*/
function CoinCarnet({ stats, guideSlug, city, region, variant }) {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	if (!coinShown(stats)) return variant === "guide" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinInvitation, {
		guideSlug,
		city,
		region: stats?.region ?? region ?? null
	}) : null;
	const s = stats;
	const titleId = `coin-${variant}-${s.guide_slug}`;
	const ring = `${s.city.toUpperCase()} · À 15 KM`;
	const season = enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		"data-testid": "coin-season",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "m-0 text-[15px] font-semibold text-foreground",
				children: seasonTitle(s)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonCircles, {
				target: s.season_target,
				done: s.season_done,
				size: variant === "city" ? 22 : 26
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "m-0 text-[13px] leading-snug text-muted-foreground",
				children: SEASON_HOW
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "m-0 font-heading text-base italic leading-snug text-[#3D3A33]",
				children: seasonWhisper(s)
			}),
			variant === "guide" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideActions, {
				guideSlug: s.guide_slug,
				source: "guide"
			})
		]
	}) : null;
	const cityAction = variant === "city" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: ownerPublishHref(!user, "ville"),
		className: `${primaryBtn} self-start`,
		onClick: () => trackEvent("coin_block_clicked", { metadata: {
			source: "city_page",
			action: "annonce",
			guide: s.guide_slug
		} }),
		children: ["Publier une annonce à ", s.city]
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CarnetPage, {
		labelledBy: titleId,
		testId: `coin-carnet-${variant}`,
		className: variant === "city" ? "flex flex-col gap-5 py-6 pl-5 pr-10 md:flex-row md:items-center md:gap-8 md:pl-7 md:pr-16" : "flex flex-col gap-4 py-[22px] pl-5 pr-9 md:pl-7 md:pr-16",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: variant === "city" ? "flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center md:gap-6" : "contents",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StampWithPostmark, {
					region: s.region,
					ring,
					center: "3 MOIS",
					size: variant === "city" ? 112 : 92
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: titleId,
					className: "m-0 font-heading text-[30px] font-semibold leading-[1.05] text-foreground",
					children: ["Le coin de ", s.city]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Figures, {
						stats: s,
						size: variant === "city" ? "lg" : "md"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "m-0 text-[12.5px] text-muted-foreground",
						children: [
							"Sur Guardiens, ",
							coinDateLine(s.window_from, s.window_to),
							", à moins de 15 km"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sr-only",
						children: coinSentence(s)
					})
				]
			})]
		}), (season || cityAction) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: variant === "city" ? "flex shrink-0 flex-col gap-3 border-t-[1.5px] border-dashed border-[#D9C7B0] pt-4 md:w-[250px] md:border-l-[1.5px] md:border-t-0 md:pl-6 md:pt-0" : "flex flex-col gap-3 border-t-[1.5px] border-dashed border-[#D9C7B0] pt-4",
			children: [season, cityAction]
		})]
	});
}
var SEASON_INK_BROWN = BROWN;
/**
* Lot CLE6 : lectures du coin.
* - useCoinStats : chiffres publics d'un guide (public_coin_stats). La page
*   attend cette lecture avant de dire à Prerender qu'elle est prête
*   (coinPending), pour que le bloc soit dans la copie servie aux robots.
* - useMyCoin : coin du membre connecté (keys_my_coin), drapeau « Les clés ».
*/
var db = supabase;
async function fetchCoinStats(guideSlug) {
	const { data, error } = await db.from("public_coin_stats").select(COIN_COLUMNS).eq("guide_slug", guideSlug).maybeSingle();
	if (error || !data) return null;
	return data;
}
function useCoinStats(guideSlug) {
	return useQuery({
		queryKey: ["coin-stats", guideSlug],
		enabled: !!guideSlug,
		staleTime: 6e5,
		refetchOnWindowFocus: false,
		queryFn: () => fetchCoinStats(guideSlug)
	});
}
/** Vrai tant que le coin d'un guide connu n'est ni lu ni en échec. */
function coinPending(guideSlug, query) {
	return !!guideSlug && query.isPending;
}
function useMyCoin() {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	const query = useQuery({
		queryKey: ["keys-my-coin", user?.id],
		enabled: enabled && !!user?.id,
		staleTime: 6e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.rpc("keys_my_coin");
			if (error || !data || typeof data !== "object") return null;
			return data;
		}
	});
	return enabled ? query.data ?? null : null;
}
/** Timbres de saison du membre connecté (keys_member_season_stamps, sa ligne seulement). */
function useMySeasonStamps() {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	const query = useQuery({
		queryKey: ["keys-season-stamps", user?.id],
		enabled: enabled && !!user?.id,
		staleTime: 6e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.from("keys_member_season_stamps").select("season_start,city,region,guide_slug").eq("user_id", user?.id).order("season_start", { ascending: false });
			if (error || !Array.isArray(data)) return [];
			return data;
		}
	});
	return enabled ? query.data ?? [] : [];
}
//#endregion
export { coinPending as a, useMySeasonStamps as c, StampWithPostmark as i, SEASON_INK_BROWN as n, useCoinStats as o, SeasonCircles as r, useMyCoin as s, CoinCarnet as t };
