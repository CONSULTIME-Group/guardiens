import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Card } from "./card-uiWJze1z.mjs";
import { n as AlmaAvatarAnimated, t as ALMA_STAGE_SCALE } from "./AlmaAvatarAnimated-IRP2TIZI.mjs";
import { a as BOND_STAGE_LABEL, d as useAlmaEvolution, n as ALMA_STAGE_DESCRIPTION, o as bondDateLabel, r as ALMA_STAGE_LABEL, t as ALMA_STAGES } from "./useAlmaEvolution-OtxKF4oC.mjs";
import { t as useAlmaBond } from "./useAlmaBond-c7Vs6cVi.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AlmaEvolution-BDmp2Xaf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* <AlmaCarnet />, lot A7 : « Notre carnet » sur /alma pour un membre connecté.
* Les moments datés lus en base, le stade avec sa date, puis le prochain pas
* réel. Rien d'autre : aucun moment sans donnée.
*/
function AlmaCarnet({ bond }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "carnet",
		"aria-labelledby": "alma-carnet-title",
		className: "mb-10 scroll-mt-24",
		"data-testid": "alma-carnet",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]",
				children: "Ce que nous avons vécu"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "alma-carnet-title",
				className: "mt-1 text-xl md:text-2xl font-semibold text-foreground",
				children: "Notre carnet"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				"data-testid": "alma-carnet-stage",
				children: [
					"Notre lien est au stade ",
					BOND_STAGE_LABEL[bond.stage],
					bond.stageSince ? ` depuis le ${bondDateLabel(bond.stageSince)}` : "",
					".",
					bond.memberSince ? ` Je vous accompagne depuis le ${bondDateLabel(bond.memberSince)}.` : ""
				]
			}),
			bond.moments.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-5 space-y-0 border-l border-border pl-5",
				"data-testid": "alma-carnet-moments",
				children: bond.moments.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "relative pb-4",
					"data-moment": m.key,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							className: "absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-wide text-muted-foreground",
							children: bondDateLabel(m.date)
						}),
						m.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: m.href,
							className: "text-sm md:text-base text-foreground underline-offset-2 hover:underline",
							children: m.label
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm md:text-base text-foreground",
							children: m.label
						})
					]
				}, m.key))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-5 text-sm text-foreground/90",
				children: "Le carnet s'ouvre avec votre première conversation avec moi ou votre premier geste vers la communauté."
			}),
			bond.next && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-4 p-4 md:p-5 border-primary/30 bg-primary/5",
				"data-testid": "alma-carnet-next",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wide text-primary mb-1",
						children: "Prochain pas"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm md:text-base text-foreground/90",
						children: bond.next.milestone
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: bond.next.href,
							children: bond.next.label
						})
					})
				]
			})
		]
	});
}
/**
* Page /alma, « Alma grandit avec vous ».
* Montre les 4 stades d'évolution dans l'ordre, met en avant le stade
* actuel et propose le prochain jalon avec le lien vers l'action.
*/
var STAGE_MOOD = {
	nouvelle: "gentle",
	eveillee: "attentive",
	complice: "happy",
	fidele: "playful"
};
var PROGRESSION_BASE_SIZE = 80;
function AlmaEvolution() {
	const { data, isLoading } = useAlmaEvolution();
	const { user } = useAuth();
	const { bond } = useAlmaBond(!!user?.id);
	const location = useLocation$1();
	const currentStage = bond?.stage ?? data?.stage ?? "nouvelle";
	(0, import_react.useEffect)(() => {
		if (location.hash !== "#carnet" || !bond) return;
		document.getElementById("carnet")?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	}, [bond, location.hash]);
	const currentIndex = ALMA_STAGES.indexOf(currentStage);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Alma grandit avec vous · Guardiens" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			name: "robots",
			content: "noindex, nofollow"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-3xl px-4 py-8 md:py-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex flex-col items-center gap-5 mb-10 text-center md:flex-row md:items-start md:text-left md:gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatarAnimated, {
							size: Math.min(220, Math.round(150 * ALMA_STAGE_SCALE[currentStage])),
							mood: STAGE_MOOD[currentStage],
							stage: currentStage,
							showHalo: true
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-wide text-muted-foreground",
							children: "Votre parcours avec Alma"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl md:text-3xl font-semibold text-foreground",
							children: "Alma grandit avec vous"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground mt-1",
							children: "Plus vous prenez soin de votre profil et de la communauté, plus Alma vous accompagne finement."
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					"aria-label": "Progression d'Alma à travers les stades",
					className: "mb-8",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end justify-between gap-2 md:gap-4 rounded-2xl border bg-card p-4 md:p-6 overflow-x-auto",
						children: ALMA_STAGES.map((stage, index) => {
							const isCurrent = stage === currentStage;
							const isPast = index < currentIndex;
							const isFuture = index > currentIndex;
							const size = Math.round(PROGRESSION_BASE_SIZE * ALMA_STAGE_SCALE[stage]);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: cn("flex flex-col items-center gap-2 shrink-0 rounded-xl px-2 md:px-3 py-2 transition", isCurrent && "bg-primary/10 ring-2 ring-primary/40", isFuture && "opacity-45", isPast && "opacity-90"),
								"aria-current": isCurrent ? "step" : void 0,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatarAnimated, {
									size,
									mood: STAGE_MOOD[stage],
									stage,
									showHalo: isCurrent,
									"aria-hidden": true
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: cn("text-xs md:text-sm font-medium text-center", isCurrent ? "text-primary" : "text-muted-foreground"),
									children: ALMA_STAGE_LABEL[stage]
								})]
							}, stage);
						})
					})
				}),
				bond && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaCarnet, { bond }),
				!bond && data?.nextMilestone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "p-4 md:p-5 mb-6 border-primary/30 bg-primary/5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-primary mb-1",
							children: "Prochain jalon"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm md:text-base text-foreground/90",
							children: data.nextMilestone
						}),
						data.nextActionHref && data.nextActionLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							className: "mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: data.nextActionHref,
								children: data.nextActionLabel
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "space-y-3",
					children: ALMA_STAGES.map((stage, index) => {
						const isCurrent = stage === currentStage;
						const isPast = index < currentIndex;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: cn("p-4 md:p-5 flex items-start gap-4 transition", isCurrent && "border-primary/50 bg-primary/5 shadow-sm", isPast && "opacity-80"),
							"aria-current": isCurrent ? "step" : void 0,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold", isCurrent && "bg-primary text-primary-foreground", isPast && "bg-primary/20 text-primary", !isCurrent && !isPast && "bg-muted text-muted-foreground"),
								"aria-hidden": true,
								children: isPast ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) : index + 1
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-base font-semibold text-foreground",
									children: [ALMA_STAGE_LABEL[stage], isCurrent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 inline-flex items-center rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary",
										children: "Vous êtes ici"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground mt-1",
									children: ALMA_STAGE_DESCRIPTION[stage]
								})]
							})]
						}) }, stage);
					})
				}),
				isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 text-xs text-muted-foreground",
					children: "Alma récupère votre progression…"
				})
			]
		})]
	});
}
//#endregion
export { AlmaEvolution as default };
