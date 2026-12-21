import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { l as seasonalCockpitArt } from "./seasonDressing-B0pn6uBm.mjs";
import { o as petSpeciesLabel } from "./petLabels-DCdS3d38.mjs";
import { t as formatDateRangeFr } from "./formatDateRangeFr-kDhMjuBO.mjs";
import { t as useImpressionOnce } from "./useImpressionOnce-Dm6_IMPQ.mjs";
import { t as formatCityLabel } from "./cityLabel-Bs-LKAqI.mjs";
import { t as getOptimizedImageUrl } from "./imageOptim-C27gM3Ui.mjs";
import { t as AffinityRing } from "./AffinityRing-7-I2rchn.mjs";
import { n as sitter_match_empty_default, t as DashEyebrow } from "./DashEyebrow-I0oVC8D8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SitterMatchSection-BFF9tujO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Raisons du moteur lues par le gardien (lot D3). Le moteur les écrit pour le
* propriétaire (« comme vous le souhaitez ») ; côté gardien elles deviennent
* « comme demandé ». Affichage seulement, moteur inchangé.
*/
function sitterSideReason(label) {
	return label.replace(/^Gardien expérimenté(?=,|$)/, "Expérimenté").replace(/, comme vous le (souhaitez|demandez)\s*$/, ", comme demandé");
}
function canShowAffinityPercent(result) {
	return (result?.total ?? 0) >= 4;
}
/** Ligne affichée à un propriétaire sans annonce publiée. */
var AFFINITY_AFTER_PUBLISH_LINE = "L'affinité se calcule dès votre annonce publiée.";
var speciesLabel = (species) => {
	if (!species || species.length === 0) return null;
	if (species.length === 1) return petSpeciesLabel(species[0]);
	return `${species.length} animaux`;
};
/**
* Lot D3 (09/11/2026) : titre de la garde mise en avant sur ordinateur, même
* phrase que le récit du téléphone (« Une maison attend son gardien à … »),
* le titre de l'annonce passe en sous-titre. Sans commune : le titre seul.
*/
var starCity = (sit) => {
	const raw = (sit.city || "").trim() || (sit.place_city || "").trim();
	return raw ? formatCityLabel(raw) : "";
};
var starHeadline = (sit) => {
	const city = starCity(sit);
	return city ? `Une maison attend son gardien à ${city}.` : "Une maison attend son gardien.";
};
/** Lot D3 : bouton au prénom du propriétaire, comme le récit (« Découvrir chez Laurence »). */
var starCtaLabel = (ownerFirstName) => {
	const name = (ownerFirstName ?? "").trim();
	return name ? `Découvrir chez ${name.charAt(0).toUpperCase()}${name.slice(1)}` : "Découvrir cette garde";
};
/** Lien de sortie vers le catalogue, compte réel, jamais codé en dur. */
var catalogExitLabel = (totalPublished) => totalPublished > 1 ? `Voir les ${totalPublished} gardes disponibles` : totalPublished === 1 ? "Voir la garde disponible" : "Voir toutes les annonces";
var SectionHeader = ({ eyebrow, title, subtitle, as: Heading = "h2" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
	className: "mb-[22px]",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-[8px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "inline-block bg-secondary",
				style: {
					width: "20px",
					height: "2px"
				}
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-secondary uppercase",
				style: {
					fontSize: "11px",
					fontWeight: 700,
					letterSpacing: "0.16em"
				},
				children: eyebrow
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
			className: "font-heading text-foreground mt-[8px]",
			style: {
				fontSize: "20px",
				fontWeight: 600,
				lineHeight: 1.25
			},
			children: title
		}),
		subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-sans text-muted-foreground mt-[8px]",
			style: {
				fontSize: "13px",
				lineHeight: 1.4
			},
			children: subtitle
		})
	]
});
var CARD_STYLE = { borderRadius: "22px" };
var CARD_CLASS = "overflow-hidden bg-card border border-border shadow-[0_12px_32px_-18px_hsl(var(--foreground)/0.25)]";
var StarSkeleton = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: `${CARD_CLASS} animate-pulse`,
	style: CARD_STYLE,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-full photo-placeholder-green h-[200px] md:h-[280px]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start p-[22px] md:px-[34px] md:py-[32px] gap-[22px]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-full bg-muted shrink-0",
			style: {
				width: 76,
				height: 76
			}
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 space-y-[14px]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-5 bg-muted rounded w-4/5" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 bg-muted rounded w-2/3" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-11 bg-muted rounded-full w-48" })
			]
		})]
	})]
});
var EmptyState = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "text-center bg-card",
	style: {
		border: "1px dashed hsl(var(--border))",
		borderRadius: "16px",
		padding: "34px 22px"
	},
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-hidden": "true",
			className: "mx-auto overflow-hidden",
			style: {
				width: 140,
				height: 140,
				borderRadius: 14
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: seasonalCockpitArt("sitterWaiting", sitter_match_empty_default),
				alt: "",
				width: 140,
				height: 140,
				loading: "lazy",
				decoding: "async",
				className: "w-full h-full object-cover"
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-foreground mt-[14px]",
			style: {
				fontSize: "20px",
				fontWeight: 600
			},
			children: "Votre prochaine rencontre se prépare."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-sans text-muted-foreground mx-auto mt-[14px]",
			style: {
				fontSize: "13px",
				maxWidth: "42ch",
				lineHeight: 1.5
			},
			children: "Les annonces qui correspondent à votre profil s'afficheront ici dès qu'un propriétaire du coin publiera son besoin."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-[22px]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/recherche",
				className: "inline-flex items-center justify-center rounded-full border border-border bg-card font-semibold text-foreground hover:bg-muted/40 transition-colors",
				style: {
					minHeight: "44px",
					padding: "10px 18px",
					fontSize: "14px"
				},
				children: "Voir toutes les annonces"
			})
		})
	]
});
var StarCard = ({ sit, inAlertZone, onCtaClick }) => {
	const place = [sit.owner_first_name ? `Chez ${sit.owner_first_name}` : null, starCity(sit) || null].filter(Boolean).join(" · ");
	const dates = formatDateRangeFr(sit.start_date, sit.end_date);
	const meta = [
		speciesLabel(sit.pet_species),
		dates,
		inAlertZone ? "dans votre zone d'alerte" : null
	].filter(Boolean).join(" · ");
	const reasons = (sit.affinity?.matched ?? []).slice(0, 3).map(sitterSideReason);
	const showPercent = !!sit.affinity && canShowAffinityPercent(sit.affinity);
	const total = sit.affinity?.total ?? 0;
	const photoUrl = sit.pet_photo_url ?? sit.cover_photo_url;
	const cover = photoUrl ? getOptimizedImageUrl(photoUrl, 900, 78) : null;
	const headline = starHeadline(sit);
	const ctaLabel = starCtaLabel(sit.owner_first_name);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `${CARD_CLASS} md:flex md:flex-row`,
		style: CARD_STYLE,
		"data-testid": "sitter-star-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full photo-placeholder-green h-[200px] md:h-auto md:min-h-[260px] md:w-[280px] md:shrink-0",
			children: [cover && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: cover,
				alt: sit.title ?? "Annonce",
				className: "w-full h-full object-cover",
				loading: "eager",
				fetchPriority: "high",
				decoding: "async",
				width: 900,
				height: 280,
				onError: (e) => {
					e.currentTarget.style.display = "none";
				}
			}), place && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute left-[14px] bottom-[14px] rounded-full text-foreground text-[12px] font-bold px-[12px] py-[6px]",
				style: { backgroundColor: "hsl(var(--hero-paper))" },
				children: place
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col md:flex-row md:items-start gap-[22px] p-[22px] md:px-[28px] md:py-[26px] md:min-w-0 md:flex-1",
			children: [showPercent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "shrink-0",
				"data-testid": "sitter-star-ring",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityRing, {
					score: sit.affinity.score,
					result: sit.affinity,
					size: 76
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashEyebrow, { children: "Une garde faite pour vous" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-foreground mt-[8px] text-[23px] md:text-[24px] font-semibold leading-tight",
						children: headline
					}),
					sit.title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/85 mt-[8px] text-[14px] leading-snug line-clamp-2",
						"data-testid": "sitter-star-title",
						children: sit.title
					}),
					meta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mt-[8px] text-[14px] leading-snug",
						children: meta
					}),
					reasons.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex flex-wrap gap-[8px] mt-[14px]",
						children: reasons.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "rounded-full border border-border text-foreground text-[12.5px] font-semibold px-[12px] py-[4px]",
							style: { backgroundColor: "hsl(var(--hero-paper))" },
							children: r
						}, r))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-[22px] flex flex-col sm:flex-row sm:items-center gap-[14px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/sits/${sit.id}`,
							onClick: onCtaClick,
							className: "shrink-0 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors min-h-[48px] px-[22px] text-[14px]",
							children: ctaLabel
						}), showPercent && total > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-muted-foreground text-[12.5px] leading-snug",
							children: [
								"Affinité calculée sur ",
								total,
								" critère",
								total > 1 ? "s" : "",
								" comparé",
								total > 1 ? "s" : "",
								" entre vos deux profils."
							]
						})]
					})
				]
			})]
		})]
	});
};
var SitRow = ({ sit }) => {
	const dates = formatDateRangeFr(sit.start_date, sit.end_date);
	const distance = sit.distance_km == null ? null : `${Math.round(sit.distance_km)} km`;
	const meta = [
		sit.city ? formatCityLabel(sit.city) : null,
		dates,
		distance
	].filter(Boolean).join(" · ");
	const showPercent = !!sit.affinity && canShowAffinityPercent(sit.affinity);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: `/sits/${sit.id}`,
		className: "flex items-center gap-[14px] py-[14px] group",
		children: [
			showPercent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "shrink-0 rounded-full bg-primary/10 text-primary px-[10px] py-[3px] text-[12px] font-semibold tabular-nums",
				children: [Math.round(sit.affinity.score), " %"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-foreground text-[14.5px] font-semibold truncate",
					children: sit.title ?? "Une garde à découvrir"
				}), meta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground text-[12.5px] mt-[2px] truncate",
					children: meta
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "shrink-0 text-primary text-[13px] font-semibold group-hover:underline underline-offset-4",
				children: "Voir"
			})
		]
	}) });
};
var SitRows = ({ eyebrow, sits }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	"data-testid": "sitter-sit-rows",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashEyebrow, { children: eyebrow }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "mt-[14px] divide-y divide-border border-y border-border",
		children: sits.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitRow, { sit: s }, s.id))
	})]
});
var SitterMatchSection = ({ topSits, fallbackSits, rankingSource, isLoading, totalPublished = 0, layout = "star" }) => {
	const sectionRef = (0, import_react.useRef)(null);
	const primary = topSits[0] ?? fallbackSits[0] ?? null;
	const impressionKey = primary ? `sitter_star:${primary.id}` : null;
	const scoreForTrack = primary?.affinity?.score ?? null;
	useImpressionOnce(sectionRef, impressionKey, () => {
		trackEvent("dashboard_star_seen", {
			source: "sitter_dashboard",
			metadata: {
				surface: "sitter_dashboard",
				variant: "match",
				ranking_source: rankingSource,
				score: scoreForTrack
			}
		});
	});
	const onCtaClick = () => void trackEvent("dashboard_star_cta_clicked", {
		source: "sitter_dashboard",
		metadata: {
			surface: "sitter_dashboard",
			variant: "match",
			ranking_source: rankingSource,
			score: scoreForTrack,
			sit_id: primary?.id ?? null
		}
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		"data-dashboard-star": "sitter",
		"aria-label": "Une garde faite pour vous",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarSkeleton, {})
	});
	const shownIds = new Set([primary?.id].filter(Boolean));
	const rest = [...topSits, ...fallbackSits].filter((sit) => !shownIds.has(sit.id)).filter((sit, index, rows) => rows.findIndex((row) => row.id === sit.id) === index).slice(0, 2);
	const showEmpty = !primary && rest.length === 0;
	const exit = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-[14px]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/search",
			className: "text-primary text-[13px] font-semibold hover:underline underline-offset-4",
			children: catalogExitLabel(totalPublished)
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		"data-dashboard-star": "sitter",
		"aria-label": "Une garde faite pour vous",
		className: "min-w-0",
		children: showEmpty ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {}) : layout === "rows" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitRows, {
			eyebrow: "Des gardes pour vous",
			sits: [primary, ...rest].filter(Boolean)
		}), exit] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			primary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarCard, {
				sit: primary,
				inAlertZone: rankingSource === "alert",
				onCtaClick
			}),
			rest.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-[34px]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitRows, {
					eyebrow: "Aussi pour vous",
					sits: rest
				})
			}),
			exit
		] })
	});
};
//#endregion
export { canShowAffinityPercent as i, SectionHeader as n, SitterMatchSection as r, AFFINITY_AFTER_PUBLISH_LINE as t };
