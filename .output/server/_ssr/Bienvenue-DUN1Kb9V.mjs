import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as fetchMyProfile, m as useAuth, u as patchMyProfileCache } from "./AuthContext-DiC29hUm.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { B as useArrivalT, H as welcomeUsesOrder, L as trackArrival, P as safeNext, S as arrivalIntentFor, V as useArrivalViewed, c as Eyebrow, p as SaveError, y as afterWelcome } from "./ArrivalUI-CzfNv9UU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Bienvenue-DUN1Kb9V.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* C4, Bienvenue (parcours d'arrivée v2). Montré une seule fois :
* profiles.arrival_welcome_seen_at est écrit au clic sur le bouton.
*
* v4 du 01/11/2026 (maquette Claude Design « Bienvenue et annonce en ligne ») :
* confirmation avec le prénom, lettre des fondateurs, aquarelle d'accueil,
* trois univers (gardes, entraide, associations et projets participatifs) avec
* le point de départ de la personne en tête, ligne « Ensuite » selon l'intention,
* bouton collé en bas de l'écran sur téléphone, lettre et aquarelle côte à côte
* sur ordinateur.
*/
var accueil880 = new URL("../../assets/aquarelles/accueil-rencontre-880.webp", import.meta.url).href;
var accueil440 = new URL("../../assets/aquarelles/accueil-rencontre-440.webp", import.meta.url).href;
var universGardes = new URL("../../assets/aquarelles/univers-gardes-320.webp", import.meta.url).href;
var universEntraide = new URL("../../assets/aquarelles/univers-entraide-320.webp", import.meta.url).href;
var universEnsemble = new URL("../../assets/aquarelles/univers-ensemble-320.webp", import.meta.url).href;
var jeremie = new URL("../../assets/auteur-jeremie.jpg", import.meta.url).href;
var elisa = new URL("../../assets/auteur-elisa.jpg", import.meta.url).href;
var USE_IMG = {
	gardes: universGardes,
	entraide: universEntraide,
	projets: universEnsemble
};
var SIGNUP_INTENT_KEY = "guardiens_signup_intent";
var Bienvenue = () => {
	const t = useArrivalT();
	const { user, refreshProfile } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const next = safeNext(params.get("next"));
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [firstName, setFirstName] = (0, import_react.useState)("");
	useHideBottomNav(true);
	let entraideIntent = false;
	try {
		entraideIntent = localStorage.getItem(SIGNUP_INTENT_KEY) === "entraide";
	} catch {}
	const entraideFirst = entraideIntent || /^\/(projets|petites-missions)/.test(next);
	const intent = user ? arrivalIntentFor(user.role, entraideIntent) : null;
	const [alreadySeen, setAlreadySeen] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		fetchMyProfile(user.id, { fresh: true }).then(({ data }) => {
			if (cancelled) return;
			const p = data;
			setFirstName((p?.first_name ?? "").trim());
			setAlreadySeen(!!p?.arrival_welcome_seen_at);
		}).catch(() => {
			if (!cancelled) setAlreadySeen(false);
		});
		return () => {
			cancelled = true;
		};
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (alreadySeen) navigate(next, { replace: true });
	}, [
		alreadySeen,
		next,
		navigate
	]);
	useArrivalViewed("C4", !!user && alreadySeen === false);
	const go = async () => {
		if (!user) return;
		setSaving(true);
		setFailed(false);
		const patch = {
			arrival_welcome_seen_at: (/* @__PURE__ */ new Date()).toISOString(),
			arrival_intent: intent
		};
		const { error } = await supabase.from("profiles").update(patch).eq("id", user.id);
		if (error) {
			setSaving(false);
			setFailed(true);
			return;
		}
		patchMyProfileCache(user.id, patch);
		trackArrival("completed", "C4");
		try {
			localStorage.removeItem(SIGNUP_INTENT_KEY);
		} catch {}
		Promise.resolve(refreshProfile?.()).catch(() => {});
		navigate(afterWelcome(intent, next), { replace: true });
	};
	if (!user || alreadySeen !== false) return null;
	const uses = welcomeUsesOrder(entraideFirst);
	const nextLine = intent === "entraide" ? t("arrival.c4.next_entraide") : intent === "sitter" ? t("arrival.c4.next_sitter") : t("arrival.c4.next_owner");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "arrival-root min-h-screen min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			name: "robots",
			content: "noindex, nofollow"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-md px-[22px] pb-32 pt-[22px] lg:grid lg:max-w-[1120px] lg:grid-cols-[minmax(0,620px)_420px] lg:items-start lg:justify-between lg:gap-[60px] lg:pb-[52px] lg:pt-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						role: "status",
						className: "arrival-welcome-confirm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							width: "15",
							height: "15",
							viewBox: "0 0 24 24",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "2.4",
							strokeLinecap: "round",
							strokeLinejoin: "round",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20 6 9 17l-5-5" })
						}), firstName ? t("arrival.c4.confirmed_name", { name: firstName }) : t("arrival.c4.confirmed")]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: accueil440,
						srcSet: `${accueil440} 440w, ${accueil880} 880w`,
						sizes: "168px",
						alt: t("arrival.c4.hero_alt"),
						width: 440,
						height: 583,
						className: "mx-auto mt-[14px] block h-[200px] w-auto lg:hidden"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-[14px] flex items-center gap-[22px] lg:mt-[34px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex -space-x-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: jeremie,
								alt: "Jérémie",
								width: 64,
								height: 64,
								className: "h-16 w-16 rounded-full object-cover ring-[3px] ring-[var(--arrival-bg)]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: elisa,
								alt: "Elisa",
								width: 64,
								height: 64,
								className: "h-16 w-16 rounded-full object-cover ring-[3px] ring-[var(--arrival-bg)]"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden lg:inline-flex",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.c4.eyebrow") })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-[14px] lg:hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.c4.eyebrow") })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 text-[34px] font-semibold leading-[1.1] tracking-[-0.01em] lg:text-5xl",
						children: t("arrival.c4.title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "arrival-title mt-[14px] text-lg italic leading-relaxed lg:text-xl",
						children: t("arrival.c4.lead")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-[14px] leading-relaxed text-foreground/80 lg:text-[17px]",
						children: t("arrival.c4.text")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-[14px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "arrival-title text-2xl italic text-[var(--arrival-green)] lg:text-[28px]",
							children: t("arrival.c4.signature")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 text-[13px] text-muted-foreground",
							children: t("arrival.c4.signature_role")
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-labelledby": "c4-uses",
						className: "mt-[52px] lg:mt-[34px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "c4-uses",
							className: "text-sm font-semibold text-muted-foreground",
							style: { fontFamily: "inherit" },
							children: t("arrival.c4.uses_title")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 lg:grid lg:grid-cols-3 lg:gap-[22px]",
							children: uses.map((u, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-[14px] border-b border-border py-[14px] last:border-b-0 lg:flex-col lg:items-start lg:gap-2 lg:border-b-0 lg:py-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: USE_IMG[u],
									alt: "",
									"aria-hidden": "true",
									width: 112,
									height: 96,
									className: "h-24 w-28 shrink-0 object-contain lg:h-[120px] lg:w-[150px] lg:object-left-bottom"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "flex flex-wrap items-center gap-2 text-[17px] font-semibold lg:text-base",
										children: [t(`arrival.c4.${u}_title`), i === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "arrival-start-tag",
											children: t("arrival.c4.start_tag")
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-[15px] leading-snug text-muted-foreground lg:text-sm",
										children: t(`arrival.c4.${u}_text`)
									})]
								})]
							}, u))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-[34px] flex items-start gap-2 text-[15px] leading-normal text-foreground/80 lg:hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							width: "18",
							height: "18",
							viewBox: "0 0 24 24",
							fill: "none",
							stroke: "var(--arrival-green)",
							strokeWidth: "2",
							strokeLinecap: "round",
							strokeLinejoin: "round",
							"aria-hidden": "true",
							className: "mt-0.5 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 12h14" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m13 6 6 6-6 6" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: nextLine })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "arrival-welcome-cta lg:mt-[34px] lg:flex lg:items-center lg:gap-[22px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "arrival-primary lg:w-auto lg:px-[34px]",
							onClick: go,
							disabled: saving,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center justify-center gap-2",
								children: [t("arrival.c4.cta"), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
									width: "18",
									height: "18",
									viewBox: "0 0 24 24",
									fill: "none",
									stroke: "currentColor",
									strokeWidth: "2.2",
									strokeLinecap: "round",
									strokeLinejoin: "round",
									"aria-hidden": "true",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 12h14" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m13 6 6 6-6 6" })]
								})]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "hidden max-w-[260px] text-sm leading-snug text-foreground/80 lg:block",
							children: nextLine
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: accueil880,
				srcSet: `${accueil440} 440w, ${accueil880} 880w`,
				sizes: "420px",
				alt: "",
				"aria-hidden": "true",
				width: 880,
				height: 1167,
				className: "mt-[70px] hidden h-auto w-[420px] lg:block"
			})]
		})]
	});
};
//#endregion
export { SIGNUP_INTENT_KEY, Bienvenue as default };
