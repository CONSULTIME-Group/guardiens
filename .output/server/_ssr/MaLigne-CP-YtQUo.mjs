import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, r as Navigate, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as pinceauProps, r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as AlmaAvatar } from "./AlmaAvatar-DqH4FO5F.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { t as formatCityLabel } from "./cityLabel-Bs-LKAqI.mjs";
import { t as hasMoneyMention } from "./missionContentGuards-BNy0rHHo.mjs";
import { a as AIDE_SOURCE, n as AIDE_CARD_LEAD, r as AIDE_CARD_TITLE, t as AIDE_CARD_EYEBROW } from "./depEntraide-_P37Jl5k.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MaLigne-CP-YtQUo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var HELPS_WITH_EXAMPLES = [
	"Cueillir des fruits au verger",
	"Aider pour un dossier en ligne",
	"Promener un chien le week-end"
];
var HELPS_WITH_MONEY_MESSAGE = "Ici on s'échange des services : proposez plutôt un coup de main.";
var HELPS_WITH_HELP_TEXT = "Elle apparaît avec votre prénom et votre ville sur la page Entraide.";
var HELPS_WITH_CONFIRMATION = "Votre carte est complète. Les gens du coin vous voient maintenant.";
/** Lot LIS6 (14/12/2026, maquette « Phrase d'entraide · après » du canevas v5, « Oui » de Jérémie) : textes de l'écran au téléphone. */
var LOOK_LINE_EYEBROW = "Votre carte d'entraide";
var LOOK_LINE_TITLE = "Ce que vous aimez faire pour les autres";
var LOOK_LINE_LEAD = "Votre carte s'affiche sur la page Entraide. Les membres près de chez vous vous écrivent quand ils ont besoin de vous.";
var LOOK_LINE_PLACEHOLDER = "Par exemple : arroser un jardin, une partie de belote, aider à un déménagement";
var LOOK_LINE_CTA = "Publier ma carte";
/** Écran unique « Ma ligne d'entraide » : une question, un champ, un bouton. */
var HelpsWithLineForm = ({ firstName, initialValue = "", onSave, source, look = false, city, avatarUrl, aide = false }) => {
	const queryClient = useQueryClient();
	const [value, setValue] = (0, import_react.useState)(initialValue);
	const [moneyShown, setMoneyShown] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const fieldRef = (0, import_react.useRef)(null);
	const savingRef = (0, import_react.useRef)(false);
	const ids = {
		title: (0, import_react.useId)(),
		field: (0, import_react.useId)(),
		help: (0, import_react.useId)(),
		count: (0, import_react.useId)(),
		msg: (0, import_react.useId)()
	};
	(0, import_react.useEffect)(() => {
		setValue(initialValue);
	}, [initialValue]);
	const checkMoney = (text) => {
		const bad = hasMoneyMention(text);
		if (bad && !moneyShown) trackEvent("helps_line_money_shown", {
			source,
			metadata: { mode: source }
		});
		setMoneyShown(bad);
		return bad;
	};
	const submit = async (event) => {
		event.preventDefault();
		if (savingRef.current) return;
		const clean = value.trim();
		if (!clean) {
			fieldRef.current?.focus();
			return;
		}
		if (checkMoney(clean)) {
			fieldRef.current?.focus();
			return;
		}
		savingRef.current = true;
		setSaving(true);
		setError(null);
		const result = await onSave(clean);
		savingRef.current = false;
		setSaving(false);
		if (!result.ok) {
			if (result.reason === "money") {
				setMoneyShown(true);
				return;
			}
			setError(result.reason === "rate_limited" ? "Beaucoup d'essais en peu de temps. Réessayez dans quelques minutes." : "L'enregistrement reprend dans un instant. Réessayez.");
			return;
		}
		trackEvent("helps_line_saved", {
			source,
			metadata: {
				mode: source,
				length: clean.length
			}
		});
		queryClient.invalidateQueries({ queryKey: ["nearby-helpers"] });
		queryClient.invalidateQueries({ queryKey: ["helpers-proximity-count"] });
		setSaved(true);
	};
	const describedBy = [
		ids.help,
		ids.count,
		moneyShown ? ids.msg : null
	].filter(Boolean).join(" ");
	if (look) {
		const name = formatFirstName(firstName);
		const place = city ? formatCityLabel(city) : "";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-[36rem] flex-col gap-5 px-5 pb-48 pt-3",
			"data-testid": "helps-line-look",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/petites-missions",
					className: "-ml-2 flex min-h-[48px] w-fit items-center gap-1 px-2 text-[17px] font-semibold text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
						className: "h-6 w-6",
						"aria-hidden": "true"
					}), "Entraide"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex flex-col gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]",
							children: aide ? AIDE_CARD_EYEBROW : LOOK_LINE_EYEBROW
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							id: ids.title,
							className: "m-0 font-heading text-[28px] font-semibold leading-tight text-foreground",
							children: aide ? AIDE_CARD_TITLE : LOOK_LINE_TITLE
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 text-[17px] leading-relaxed text-muted-foreground",
							children: aide ? AIDE_CARD_LEAD : LOOK_LINE_LEAD
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3 rounded-2xl border border-border bg-card p-4",
					"data-testid": "helps-line-preview",
					"aria-hidden": "true",
					children: [avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: avatarImageUrl(avatarUrl, 96),
						alt: "",
						className: "h-12 w-12 shrink-0 rounded-full object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-12 w-12 shrink-0 rounded-full bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 flex-col gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[16px] font-semibold text-foreground",
							children: [name, place].filter(Boolean).join(" · ")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("text-[17px] leading-snug", value.trim() ? "text-foreground" : "italic text-muted-foreground"),
							children: value.trim() || "Votre phrase s'affiche ici."
						})]
					})]
				}),
				saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-live": "polite",
					className: "flex flex-col gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 font-heading text-[20px] italic leading-snug text-foreground",
							children: HELPS_WITH_CONFIRMATION
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/petites-missions",
							className: "flex min-h-[48px] items-center text-[17px] font-semibold text-primary underline underline-offset-4",
							children: "Voir la page Entraide"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setSaved(false);
								window.setTimeout(() => fieldRef.current?.focus(), 0);
							},
							className: "flex min-h-[48px] w-fit items-center text-[17px] font-semibold text-primary underline underline-offset-4",
							children: "Modifier ma phrase"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					noValidate: true,
					className: "flex flex-col gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							ref: fieldRef,
							id: ids.field,
							"aria-labelledby": ids.title,
							value,
							maxLength: 200,
							rows: 3,
							placeholder: LOOK_LINE_PLACEHOLDER,
							"aria-describedby": describedBy,
							"aria-invalid": moneyShown || void 0,
							onChange: (event) => {
								setValue(event.target.value);
								if (moneyShown) checkMoney(event.target.value);
							},
							onBlur: (event) => {
								if (event.target.value.trim()) checkMoney(event.target.value);
							},
							className: "block w-full resize-none rounded-[12px] border border-border bg-card px-4 py-3 text-[17px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							id: ids.count,
							className: "sr-only",
							children: [value.length, " sur 200 signes"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							id: ids.help,
							className: "sr-only",
							children: HELPS_WITH_HELP_TEXT
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: ids.msg,
							"aria-live": "polite",
							className: cn("text-[16px] text-secondary", moneyShown ? "m-0" : "sr-only"),
							children: moneyShown ? HELPS_WITH_MONEY_MESSAGE : ""
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: HELPS_WITH_EXAMPLES.map((example) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `Écrire l'exemple : ${example}`,
								onClick: () => {
									setValue(example);
									setMoneyShown(false);
									trackEvent("helps_line_example_clicked", {
										source,
										metadata: { example }
									});
								},
								className: "inline-flex min-h-[48px] items-center rounded-full border border-border bg-card px-4 text-[16px] font-medium text-foreground",
								children: example
							}, example))
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "m-0 text-[16px] text-secondary",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "fixed inset-x-0 bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] z-40 border-t border-border bg-background/95 px-5 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: saving,
								"aria-busy": saving,
								...pinceauProps(LOOK_LINE_CTA),
								className: "mx-auto flex min-h-[52px] w-full max-w-[36rem] items-center justify-center rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground disabled:opacity-70",
								children: saving ? "Enregistrement en cours..." : LOOK_LINE_CTA
							})
						})
					]
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-[36rem] flex-col gap-[52px] px-5 py-10 sm:py-16",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[2px] text-secondary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "block h-px w-5 bg-secondary"
				}), "Entraide"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				id: ids.title,
				className: "mt-3 font-heading text-[1.75rem] font-semibold leading-tight text-foreground sm:text-4xl",
				children: aide ? AIDE_CARD_TITLE : "Ce que vous aimez faire, en une phrase"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 font-body text-base text-muted-foreground",
				children: aide ? AIDE_CARD_LEAD : formatFirstName(firstName) ? `Bonjour ${formatFirstName(firstName)}. Se rendre utile, c'est aussi se faire du bien : une phrase suffit pour commencer.` : "Se rendre utile, c'est aussi se faire du bien : une phrase suffit pour commencer."
			})
		] }), saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-live": "polite",
			className: "flex flex-col gap-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-[14px] rounded-2xl border border-dashed border-border bg-card p-[18px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-border",
					style: { background: "radial-gradient(circle at 35% 30%, hsl(var(--card)) 0%, hsl(var(--primary) / 0.12) 100%)" },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatar, {
						size: 32,
						mood: "gentle",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-heading text-lg italic leading-snug text-foreground",
					children: HELPS_WITH_CONFIRMATION
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-x-6 gap-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/petites-missions",
					className: "inline-flex min-h-[44px] items-center font-medium text-primary underline-offset-4 hover:underline",
					children: "Voir la page Entraide"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setSaved(false);
						window.setTimeout(() => fieldRef.current?.focus(), 0);
					},
					className: "inline-flex min-h-[44px] items-center font-medium text-primary underline-offset-4 hover:underline",
					children: "Modifier ma phrase"
				})]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			noValidate: true,
			className: "flex flex-col gap-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						ref: fieldRef,
						id: ids.field,
						"aria-labelledby": ids.title,
						value,
						maxLength: 200,
						rows: 3,
						"aria-describedby": describedBy,
						"aria-invalid": moneyShown || void 0,
						onChange: (event) => {
							setValue(event.target.value);
							if (moneyShown) checkMoney(event.target.value);
						},
						onBlur: (event) => {
							if (event.target.value.trim()) checkMoney(event.target.value);
						},
						className: "mt-2 block w-full resize-none rounded-[12px] border border-border bg-accent px-4 py-3 font-body text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex items-start justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: ids.help,
							className: "text-sm text-muted-foreground",
							children: HELPS_WITH_HELP_TEXT
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							id: ids.count,
							className: "shrink-0 text-xs text-muted-foreground",
							children: [value.length, "/200"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						id: ids.msg,
						"aria-live": "polite",
						className: cn("text-sm text-secondary", moneyShown ? "mt-2" : "sr-only"),
						children: moneyShown ? HELPS_WITH_MONEY_MESSAGE : ""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: HELPS_WITH_EXAMPLES.map((example) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": `Écrire l'exemple : ${example}`,
							onClick: () => {
								setValue(example);
								setMoneyShown(false);
								trackEvent("helps_line_example_clicked", {
									source,
									metadata: { example }
								});
								fieldRef.current?.focus();
							},
							className: "inline-flex min-h-[44px] items-center rounded-full bg-primary/10 px-4 text-sm font-medium text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none",
							children: example
						}, example))
					})
				] }),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-sm text-secondary",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: saving,
						"aria-busy": saving,
						className: "inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-primary px-6 font-body text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-70 motion-reduce:transition-none sm:w-auto sm:self-start",
						children: saving ? "Enregistrement en cours..." : "Je l'enregistre"
					}), !aide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-body text-sm text-muted-foreground",
						children: "Votre carte sera visible sur la page Entraide, et vous recevrez les besoins près de chez vous."
					})]
				})
			]
		})]
	});
};
var callMaLigne = async (body) => {
	const { data, error } = await supabase.functions.invoke("ma-ligne", { body });
	if (error) {
		const ctx = error.context;
		try {
			return ctx ? await ctx.json() : {
				ok: false,
				reason: "error"
			};
		} catch {
			return {
				ok: false,
				reason: "error"
			};
		}
	}
	return data;
};
/** /ma-ligne/:token (sans connexion) et /ma-ligne (membre connecté). */
var MaLigne = () => {
	const { token } = useParams$1();
	const { user, loading: authLoading } = useAuth();
	const location = useLocation$1();
	const [load, setLoad] = (0, import_react.useState)({ status: "loading" });
	const source = token ? "token" : "session";
	const aide = new URLSearchParams(location.search).get("source") === AIDE_SOURCE;
	(0, import_react.useEffect)(() => {
		if (aide) trackEvent("aide_card_opened", { source });
	}, [aide, source]);
	const look = useIsMobile() && isLookOn();
	const [me, setMe] = (0, import_react.useState)({
		city: null,
		avatar: null
	});
	(0, import_react.useEffect)(() => {
		if (!look || !user) return;
		let active = true;
		supabase.from("profiles").select("city, avatar_url").eq("id", user.id).maybeSingle().then(({ data }) => {
			if (active && data) setMe({
				city: data.city ?? null,
				avatar: data.avatar_url ?? null
			});
		});
		return () => {
			active = false;
		};
	}, [look, user]);
	(0, import_react.useEffect)(() => {
		if (!token && (authLoading || !user)) return;
		let active = true;
		callMaLigne({
			mode: "peek",
			token: token ?? void 0
		}).then((res) => {
			if (!active) return;
			if (res?.ok) {
				setLoad({
					status: "ready",
					firstName: formatFirstName(res.first_name ?? ""),
					helpsWith: res.helps_with ?? ""
				});
				trackEvent("helps_line_page_viewed", {
					source,
					metadata: { mode: source }
				});
			} else {
				setLoad({ status: res?.state === "expired" ? "expired" : "invalid" });
				if (token) trackEvent("helps_line_token_expired", {
					source,
					metadata: { state: res?.state ?? res?.reason ?? "unknown" }
				});
			}
		});
		return () => {
			active = false;
		};
	}, [
		token,
		user,
		authLoading,
		source
	]);
	if (!token && !authLoading && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`,
		replace: true
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen min-w-0 bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Ma carte d'entraide | Guardiens",
				description: "Une phrase sur ce que vous aimez faire pour les gens du coin.",
				noindex: true
			}),
			load.status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-[36rem] px-5 py-16",
				"aria-busy": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-24 rounded bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-4 h-10 w-full rounded bg-muted" })]
			}),
			(load.status === "expired" || load.status === "invalid") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-[36rem] flex-col gap-[52px] px-5 py-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[2px] text-secondary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "block h-px w-5 bg-secondary"
							}), "Entraide"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 font-heading text-[1.75rem] font-semibold leading-tight text-foreground sm:text-4xl",
							children: load.status === "expired" ? "Ce lien a fait son temps." : "Ce lien mène ailleurs."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-base text-muted-foreground",
							children: "Connectez-vous pour compléter votre carte : elle vous attend sur votre tableau de bord."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login?redirect=%2Fma-ligne",
						className: "inline-flex min-h-[48px] items-center justify-center self-start rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90",
						children: "Me connecter"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/dashboard",
						className: "inline-flex min-h-[44px] items-center self-start font-medium text-primary underline-offset-4 hover:underline",
						children: "Aller au tableau de bord"
					})
				]
			}),
			load.status === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpsWithLineForm, {
				firstName: load.firstName,
				initialValue: load.helpsWith,
				source,
				look,
				city: me.city,
				avatarUrl: me.avatar || user?.avatarUrl,
				aide,
				onSave: async (text) => {
					const res = await callMaLigne({
						mode: "save",
						token: token ?? void 0,
						text
					});
					return {
						ok: Boolean(res?.ok),
						reason: res?.reason ?? res?.state
					};
				}
			})
		]
	});
};
//#endregion
export { MaLigne as default };
