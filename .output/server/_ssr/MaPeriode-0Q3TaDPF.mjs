import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as remainingSentence, n as PERIOD_NOTED, o as finishUrl, r as PERIOD_OF, s as isDeparturePeriod } from "./owner-departure-logic-ZV-uBsJ1.mjs";
import { a as ReadinessList, i as ProgressBar, n as NearbyList, o as callMaPeriode, r as PeriodChoices } from "./DepartureParts-DwJ_wTvQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MaPeriode-0Q3TaDPF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* /ma-periode/:token?p=noel (lot N4)
* Enregistre la période choisie dans l'email, puis affiche « C'est noté ».
* Avec jeton : sans connexion. Sans jeton : membre connecté.
*/
var RECORDED_LINE = "Votre réponse est enregistrée. Vous la retrouvez sur votre tableau de bord.";
var NotedView = ({ data }) => {
	const period = data.period;
	if (period === "plus_tard") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "noted-later",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[30px] leading-tight text-foreground",
				children: "C'est noté."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-[16px] leading-relaxed text-muted-foreground",
				children: [
					"Prenez votre temps. ",
					RECORDED_LINE,
					" Votre annonce vous attend, avec ce que vous avez déjà renseigné."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				className: "mt-6 h-[48px] rounded-full px-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/dashboard",
					children: "Aller à mon tableau de bord"
				})
			})
		]
	});
	if (!period) return null;
	const r = data.readiness;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "noted-period",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "font-heading text-[30px] leading-tight text-foreground",
				children: [
					"C'est noté : ",
					PERIOD_NOTED[period],
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-[16px] leading-relaxed text-muted-foreground",
				children: [
					"Votre annonce de ",
					PERIOD_OF[period],
					" est prête à ",
					r.percent,
					" %.",
					r.todo.length ? ` ${remainingSentence(r.todo)}` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressBar, { percent: r.percent })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadinessList, { readiness: r }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-6 h-[50px] w-full rounded-full text-[16px] sm:w-auto sm:px-8",
				children: data.upcoming_sit_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/sits/${data.upcoming_sit_id}`,
					"data-testid": "noted-see-sit",
					children: "Voir mon annonce"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: finishUrl(period),
					children: "Terminer mon annonce"
				})
			}),
			data.nearby && data.nearby.count > 0 && data.city ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 rounded-2xl border border-border bg-card p-4",
				"data-testid": "noted-nearby",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[15px] text-foreground",
					children: [
						data.nearby.count,
						" ",
						data.nearby.count === 1 ? "gardien" : "gardiens",
						" à moins de 50 km de ",
						data.city,
						"."
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbyList, { sitters: data.nearby.sitters })]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 rounded-2xl border border-border bg-card p-4",
				"data-testid": "noted-no-city",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] text-foreground",
					children: "Ajoutez votre commune : votre annonce apparaît aux gardiens qui habitent près de chez vous."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/owner-profile",
					className: "mt-2 inline-block text-[15px] font-semibold text-primary underline-offset-4 hover:underline",
					children: "Ajouter ma commune"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-[14px] text-muted-foreground",
				children: RECORDED_LINE
			})
		]
	});
};
var MaPeriode = () => {
	const { token } = useParams$1();
	const [params] = useSearchParams();
	const p = params.get("p");
	const [view, setView] = (0, import_react.useState)({ kind: "loading" });
	const [busy, setBusy] = (0, import_react.useState)(false);
	const started = (0, import_react.useRef)(false);
	const run = async (mode, period) => {
		const res = await callMaPeriode({
			mode,
			token: token || void 0,
			period
		});
		if (res.ok) setView({
			kind: "ready",
			data: res
		});
		else setView({
			kind: "error",
			state: res.state
		});
	};
	(0, import_react.useEffect)(() => {
		if (started.current) return;
		started.current = true;
		run(isDeparturePeriod(p) ? "save" : "peek", isDeparturePeriod(p) ? p : void 0);
	}, []);
	const pick = async (period) => {
		setBusy(true);
		await run("save", period);
		setBusy(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen min-w-0 bg-background px-5 py-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Votre période de départ | Guardiens",
			description: "Dites-nous quand vous partez, on prépare votre annonce avec vous.",
			noindex: true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-[560px]",
			children: [
				view.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Un instant…"
				}),
				view.kind === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"data-testid": "departure-error",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-heading text-[26px] text-foreground",
							children: view.state === "unauthenticated" ? "Connectez-vous pour répondre" : "Ce lien a expiré. Votre annonce vous attend dans votre tableau de bord."
						}),
						view.state === "unauthenticated" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-muted-foreground",
							children: "Vous pouvez répondre depuis votre tableau de bord."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							className: "mt-5 rounded-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login?redirect=/dashboard",
								children: "Se connecter"
							})
						})
					]
				}),
				view.kind === "ready" && (view.data.period ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotedView, { data: view.data }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mb-5 font-heading text-[28px] text-foreground",
					children: "Vous partez quand, cette année ?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodChoices, {
					onPick: pick,
					busy
				})] }))
			]
		})]
	});
};
//#endregion
export { NotedView, RECORDED_LINE, MaPeriode as default };
