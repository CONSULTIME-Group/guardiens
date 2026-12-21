import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { o as pinceauProps, r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { i as SEASON_MEMBER_CARD, l as seasonalCockpitArt, n as SEASON_COCKPIT_ART, s as currentDressing, t as SEASON_ART } from "./seasonDressing-B0pn6uBm.mjs";
import { n as HeroSnowdrift, o as SnowLayer } from "./HeroSnow-C6A4b8sn.mjs";
import { n as sitter_match_empty_default, t as DashEyebrow } from "./DashEyebrow-I0oVC8D8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SitterCockpit-DunHcG0K.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var owner_cockpit_home_default = "/assets/owner-cockpit-home-CF0ZxGLX.webp";
/**
* Accueil propriétaire (lot D1, maquette validée le 27/09/2026).
*
* Carte papier (--hero-paper), rayon 20. Gouache owner-cockpit-home à
* droite sur 150 px (lot D3, 210 px avant) et toute la hauteur (mobile : en haut, pleine largeur,
* 150 px), object-cover, JAMAIS atténuée : ni opacité réduite, ni voile.
* À gauche : eyebrow, H1 « Bonjour, {prénom}. » ou « Bonsoir, {prénom}. »,
* lien « Mon profil public », ligne de contexte, rangée « À faire ».
* Lot SAIS2 : pendant la saison, la gouache est celle de la saison (seasonalCockpitArt).
*/
var capitalize$1 = (name) => name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : "";
/** Salutation selon l'heure : « Bonsoir » à partir de 18 h, sinon « Bonjour ». */
var greetingForHour = (h) => h >= 18 || h < 5 ? "Bonsoir" : "Bonjour";
var OwnerCockpit = ({ userId, firstName, line, todos = [], hour, subtitle, greeting, movement }) => {
	const displayName = firstName ? capitalize$1(firstName) : "";
	const hello = greeting ?? greetingForHour(hour ?? (/* @__PURE__ */ new Date()).getHours());
	const title = displayName ? `${hello}, ${displayName}.` : `${hello}.`;
	const contextLine = line ?? subtitle ?? null;
	const shown = todos.slice(0, 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-label": "Espace propriétaire, accueil",
		className: "pt-4 sm:pt-6",
		"data-testid": "owner-cockpit",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative overflow-hidden flex flex-col-reverse md:flex-row",
			style: {
				backgroundColor: "hsl(var(--hero-paper))",
				borderRadius: "20px"
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1 p-[22px] md:px-[28px] md:py-[24px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashEyebrow, { children: "Espace propriétaire" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-foreground mt-[14px] text-[34px] md:text-[38px] font-semibold leading-[1.08]",
						children: title
					}),
					userId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: `/gardiens/${userId}?tab=proprio`,
						className: "inline-block mt-[8px] text-muted-foreground text-[13px] underline underline-offset-4 hover:text-foreground",
						children: "Mon profil public"
					}),
					contextLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-[14px] text-foreground/85 text-[15px] leading-relaxed",
						"data-testid": "owner-cockpit-line",
						children: contextLine
					}),
					movement,
					shown.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-[22px]",
						"data-testid": "owner-cockpit-todos",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground uppercase text-[11px] font-bold tracking-[0.16em]",
							children: "À faire"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-[8px] flex flex-wrap gap-[8px]",
							children: shown.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: t.to,
								className: "inline-flex items-center gap-[8px] rounded-full border border-border bg-card px-[14px] min-h-[40px] text-[13px] font-semibold text-foreground hover:bg-muted/40 transition-colors",
								children: [t.label, typeof t.count === "number" && t.count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-primary text-primary-foreground px-[7px] py-[1px] text-[11px] font-bold tabular-nums",
									children: t.count
								})]
							}) }, t.key))
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "shrink-0 w-full h-[150px] md:w-[150px] md:h-auto md:self-stretch",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: seasonalCockpitArt("owner", owner_cockpit_home_default),
					alt: "",
					width: 150,
					height: 260,
					loading: "eager",
					fetchPriority: "high",
					decoding: "async",
					"data-testid": "owner-cockpit-gouache",
					className: "w-full h-full object-cover"
				})
			})]
		})
	});
};
/**
* Lot SAIS2 (13/12/2026, maquette Claude Design « v3 », « Go » de Jérémie) :
* carte « Cet hiver » de l'espace membre, sous l'accueil des deux tableaux de
* bord. Elle porte la saison là où le membre arrive et pousse l'action de son
* rôle : les gardes ouvertes pour un gardien, la publication pour un
* propriétaire. Au téléphone, où l'accueil est le récit (lot L7, sans gouache),
* la carte s'ouvre sur la gouache d'hiver ; à l'ordinateur la gouache est déjà
* dans la carte d'accueil, la carte montre les skis. Thème clair seulement.
* Ne rend rien hors saison.
*/
function SeasonMemberCard({ role, desktop = false, className = "" }) {
	const [dressing] = (0, import_react.useState)(() => currentDressing());
	if (!dressing) return null;
	if (isLookOn() && !desktop) return null;
	const copy = SEASON_MEMBER_CARD[dressing];
	const card = copy[role];
	const gouache = SEASON_COCKPIT_ART[dressing][role === "owner" ? "owner" : "sitterAvailable"];
	const skis = SEASON_ART[dressing].skis;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"data-testid": "season-member-card",
		"data-season-card": role,
		"aria-label": copy.eyebrow,
		"data-look-card": "givre",
		className: `overflow-hidden rounded-[20px] border border-[hsl(204_18%_87%)] bg-[hsl(204_30%_96%)] dark:hidden ${className}`,
		children: [!desktop && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative h-[132px] overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: gouache,
					alt: "",
					"aria-hidden": "true",
					width: 480,
					height: 480,
					loading: "lazy",
					decoding: "async",
					"data-testid": "season-member-gouache",
					className: "block h-full w-full object-cover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SnowLayer, {
					count: 12,
					seed: role === "owner" ? 11 : 5,
					fall: "150px",
					testId: "season-member-snow"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSnowdrift, {
					season: dressing,
					className: "h-[46px]"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-[14px] p-[20px] md:px-[28px] md:py-[22px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "m-0 font-body text-[12px] font-semibold uppercase tracking-[0.14em] text-[hsl(203_24%_38%)]",
						children: copy.eyebrow
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "m-0 mt-[6px] font-heading text-[20px] font-semibold leading-[1.2] text-foreground md:text-[22px]",
						children: card.title
					}),
					card.text && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "m-0 mt-[6px] font-body text-[15px] leading-snug text-foreground/80",
						children: card.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: card.cta.to,
						onClick: () => void trackEvent("season_card_clicked", { metadata: {
							season: dressing,
							role,
							target: card.cta.to
						} }),
						"data-testid": "season-member-cta",
						...role === "owner" ? pinceauProps(card.cta.label) : {},
						className: role === "owner" ? "mt-[12px] inline-flex min-h-[44px] items-center rounded-full bg-primary px-[20px] font-body text-[15px] font-semibold text-primary-foreground hover:brightness-95" : "mt-[4px] inline-flex min-h-[44px] items-center font-body text-[15px] font-semibold text-primary underline underline-offset-4",
						children: card.cta.label
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: skis.src,
				alt: "",
				"aria-hidden": "true",
				width: skis.width,
				height: skis.height,
				loading: "lazy",
				decoding: "async",
				className: "pointer-events-none h-[104px] w-auto flex-none select-none"
			})]
		})]
	});
}
var sitter_cockpit_morning_default = "/assets/sitter-cockpit-morning-CxtgQ0x1.webp";
/**
* Accueil gardien (lot D2, maquette validée), sur le modèle d'OwnerCockpit.
*
* Carte papier (--hero-paper), rayon 20. Gouache à droite sur 150 px (lot D3, 210 px avant) et
* toute la hauteur (mobile : en haut, pleine largeur, 150 px), object-cover,
* PLEINE : ni masque, ni opacité réduite, ni voile, ni lavis.
* sitter-cockpit-morning si disponible, sitter-match-empty sinon.
* Lot SAIS2 : pendant la saison, les gouaches sont celles de la saison (seasonalCockpitArt).
*/
var capitalize = (name) => name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : "";
/** Réglage de disponibilité existant : section « profil » de /profile. */
var AVAILABILITY_SETTINGS_PATH = "/profile?section=profil";
var SitterCockpit = ({ firstName, isAvailable, greeting, line, todos = [], hour, movement }) => {
	const displayName = firstName ? capitalize(firstName) : "";
	const hello = greeting ?? greetingForHour(hour ?? (/* @__PURE__ */ new Date()).getHours());
	const title = displayName ? `${hello}, ${displayName}.` : `${hello}.`;
	const shown = todos.slice(0, 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-label": "Espace gardien, accueil",
		className: "pt-4 sm:pt-6",
		"data-testid": "sitter-cockpit",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative overflow-hidden flex flex-col-reverse md:flex-row",
			style: {
				backgroundColor: "hsl(var(--hero-paper))",
				borderRadius: "20px"
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1 p-[22px] md:px-[28px] md:py-[24px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashEyebrow, { children: "Espace gardien" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-foreground mt-[14px] text-[34px] md:text-[38px] font-semibold leading-[1.08]",
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-[14px] flex flex-wrap items-center gap-[14px]",
						"data-testid": "sitter-cockpit-availability",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `inline-flex items-center gap-[8px] rounded-full px-[12px] py-[4px] text-[13px] font-semibold ${isAvailable ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`,
							children: [isAvailable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "inline-block h-[8px] w-[8px] rounded-full bg-primary"
							}), isAvailable ? "Disponible" : "Indisponible"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: AVAILABILITY_SETTINGS_PATH,
							className: "text-muted-foreground text-[13px] underline underline-offset-4 hover:text-foreground",
							children: "Modifier"
						})]
					}),
					line && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-[14px] text-foreground/85 text-[15px] leading-relaxed",
						"data-testid": "sitter-cockpit-line",
						children: [line.text, line.link && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: line.link.to,
							className: "font-semibold text-primary hover:underline underline-offset-4",
							children: line.link.label
						})] })]
					}),
					movement,
					shown.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-[22px]",
						"data-testid": "sitter-cockpit-todos",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground uppercase text-[11px] font-bold tracking-[0.16em]",
							children: "À faire"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-[8px] flex flex-wrap gap-[8px]",
							children: shown.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: t.to,
								className: "inline-flex items-center gap-[8px] rounded-full border border-border bg-card px-[14px] min-h-[40px] text-[13px] font-semibold text-foreground hover:bg-muted/40 transition-colors",
								children: [t.label, typeof t.count === "number" && t.count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-primary text-primary-foreground px-[7px] py-[1px] text-[11px] font-bold tabular-nums",
									children: t.count
								})]
							}) }, t.key))
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "shrink-0 w-full h-[150px] md:w-[150px] md:h-auto md:self-stretch",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: isAvailable ? seasonalCockpitArt("sitterAvailable", sitter_cockpit_morning_default) : seasonalCockpitArt("sitterWaiting", sitter_match_empty_default),
					alt: "",
					width: 150,
					height: 260,
					loading: "eager",
					fetchPriority: "high",
					decoding: "async",
					"data-testid": "sitter-cockpit-gouache",
					className: "w-full h-full object-cover"
				})
			})]
		})
	});
};
//#endregion
export { SeasonMemberCard as n, SitterCockpit as r, OwnerCockpit as t };
