import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as Trans } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { B as useArrivalT, D as mailboxFor, V as useArrivalViewed, c as Eyebrow, l as Gouache } from "./ArrivalUI-CzfNv9UU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/RegisterArrivalParts-BswwhX0F.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot 1, parcours d'arrivée v2 : étapes C1 (choix) et C3 (email envoyé)
* de l'inscription, affichées seulement drapeau arrival_v2 allumé.
*/
var gouacheAnnonce = new URL("../../assets/aquarelles/univers-gardes-320.webp", import.meta.url).href;
var gouacheGarde = new URL("../../assets/aquarelles/final-arrivee-240.webp", import.meta.url).href;
var gouacheJeux = new URL("../../assets/missions/spot-jeux-160.webp", import.meta.url).href;
var mailbox = new URL("../../assets/aquarelles/arrivee-email-360.webp", import.meta.url).href;
function ArrivalC1({ owner, sitter, onToggle, onContinue, loginHref }) {
	const t = useArrivalT();
	useArrivalViewed("C1");
	const cards = [{
		role: "owner",
		checked: owner,
		title: t("arrival.c1.owner_title"),
		text: t("arrival.c1.owner_text"),
		img: gouacheAnnonce
	}, {
		role: "sitter",
		checked: sitter,
		title: t("arrival.c1.sitter_title"),
		text: t("arrival.c1.sitter_text"),
		img: gouacheGarde
	}];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		"data-testid": "arrival-c1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-sm text-muted-foreground",
				children: t("arrival.c1.header")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-3xl font-semibold",
				children: t("arrival.c1.title")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "group",
				"aria-labelledby": "arrival-c1-guard",
				"aria-describedby": "arrival-c1-guard-hint",
				className: "space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: "arrival-c1-guard",
					className: "arrival-eyebrow",
					children: t("arrival.c1.guard_eyebrow")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: "arrival-c1-guard-hint",
					className: "mt-1 text-[15px] leading-snug text-foreground/80",
					children: t("arrival.c1.guard_hint")
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2.5",
					children: cards.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: `arrival-c1-${c.role}`,
						"data-checked": c.checked ? "true" : "false",
						className: "arrival-card arrival-check-card flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: `arrival-c1-${c.role}`,
								type: "checkbox",
								checked: c.checked,
								onChange: () => onToggle(c.role),
								"aria-labelledby": `arrival-c1-${c.role}-title`,
								"aria-describedby": `arrival-c1-${c.role}-text`,
								className: "arrival-checkbox mx-1 h-6 w-6 shrink-0"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									id: `arrival-c1-${c.role}-title`,
									className: "block text-[17px] font-semibold",
									children: c.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									id: `arrival-c1-${c.role}-text`,
									className: "block text-sm leading-snug text-muted-foreground",
									children: c.text
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: c.img,
								alt: "",
								"aria-hidden": "true",
								width: 56,
								height: 56,
								className: "illustration-blend h-14 w-14 shrink-0 object-contain"
							})
						]
					}, c.role))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				"data-testid": "arrival-c1-included",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "arrival-eyebrow arrival-eyebrow-green",
					children: t("arrival.c1.all_eyebrow")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "arrival-included flex items-center gap-3 px-3 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							role: "img",
							"aria-label": t("arrival.c1.included_badge"),
							className: "arrival-included-badge flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								"aria-hidden": "true",
								width: "18",
								height: "18",
								viewBox: "0 0 24 24",
								fill: "none",
								stroke: "#FFFFFF",
								strokeWidth: "3",
								strokeLinecap: "round",
								strokeLinejoin: "round",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 12.5l4.5 4.5L19 7.5" })
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-[17px] font-semibold",
								children: t("arrival.c1.included_title")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "arrival-included-text block text-sm leading-snug",
								children: t("arrival.c1.included_text")
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: gouacheJeux,
							alt: "",
							"aria-hidden": "true",
							width: 56,
							height: 56,
							className: "illustration-blend h-14 w-14 shrink-0 object-contain"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-primary",
				onClick: onContinue,
				children: t("arrival.continue")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-center text-sm text-muted-foreground",
				children: [
					t("arrival.c1.have_account"),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: loginHref,
						className: "arrival-link",
						children: t("arrival.c1.sign_in")
					})
				]
			})
		]
	});
}
/**
* `recap` : une clé arrival.* (traduite ici, une fois les textes du parcours
* chargés avec ce module) ou un libellé déjà traduit. Recette du 01/11/2026 :
* traduite par la page d'inscription, la clé s'affichait brute.
*/
function ArrivalC2Header({ recap, onModify }) {
	const t = useArrivalT();
	const recapLabel = recap.startsWith("arrival.") ? t(recap) : recap;
	useArrivalViewed("C2");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 md:space-y-4",
		"data-testid": "arrival-c2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-sm text-muted-foreground",
				children: t("arrival.c2.header")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block",
					"data-testid": "arrival-c2-eyebrow",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.c2.eyebrow") })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-2xl md:text-3xl font-semibold",
					children: t("arrival.c2.title")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between rounded-xl bg-card px-4 py-1 md:py-3",
				"data-testid": "arrival-c2-recap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: recapLabel
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onModify,
					className: "arrival-link text-sm",
					children: t("arrival.c2.modify")
				})]
			})
		]
	});
}
function ArrivalC3({ email, onResend, resendDisabled, cooldown, onFixEmail }) {
	const t = useArrivalT();
	useArrivalViewed("C3");
	const box = mailboxFor(email);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		"data-testid": "arrival-c3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-sm text-muted-foreground",
				children: t("arrival.c3.header")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gouache, {
				src: mailbox,
				size: 180
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.c3.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-3xl font-semibold",
						children: t("arrival.c3.title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80 break-words",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
							i18nKey: "arrival.c3.text",
							values: { email }
						})
					})
				]
			}),
			box && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: box.url,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "arrival-primary inline-flex items-center justify-center",
				onClick: () => {
					trackEvent("signup_mailbox_opened", {
						source: "/inscription",
						metadata: { provider: box.provider }
					});
				},
				children: box.label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-3 text-sm",
				children: [t("arrival.c3.tip1"), t("arrival.c3.tip2")].map((tip, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-card font-semibold",
						children: i + 1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tip })]
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-link text-sm",
					onClick: onResend,
					disabled: resendDisabled,
					children: cooldown > 0 ? t("arrival.c3.resend_wait", { s: cooldown }) : t("arrival.c3.resend")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-link text-sm",
					onClick: onFixEmail,
					children: t("arrival.c3.fix_email")
				})]
			})
		]
	});
}
//#endregion
export { ArrivalC1, ArrivalC2Header, ArrivalC3 };
