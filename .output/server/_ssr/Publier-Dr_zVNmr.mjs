import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, m as useAuth, u as patchMyProfileCache } from "./AuthContext-DiC29hUm.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { n as spot_jeux_480_default, r as spot_verger_480_default, t as spot_bricolage_480_default } from "./spot-jeux-480-CprnszpP.mjs";
import { i as publishChoices, n as PUBLISH_COPY, t as AVAILABILITY_COPY } from "./publishChoices-rOj7GWBS.mjs";
import { t as spot_chat_480_default } from "./spot-chat-480-PMxTg8Rh.mjs";
import { t as useOutingsEnabled } from "./useOutingsEnabled-DEeBun9T.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Publier-Dr_zVNmr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ART = {
	garde: spot_chat_480_default,
	coup_de_main: spot_bricolage_480_default,
	sortie: spot_jeux_480_default,
	chantier: spot_verger_480_default
};
/**
* Lot PUB-R2 : interrupteur « Je suis disponible » en tête de /publier côté
* gardien. sitter_profiles.is_available décide qui entre dans l'invitation
* groupée des gardiens les plus proches et dans le filtre « disponibles » de la
* recherche. Rien n'est affiché tant que la valeur n'est pas lue.
*/
function AvailabilityToggle({ userId }) {
	const [on, setOn] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancel = false;
		fetchMySitterProfile(userId, { fresh: true }).then(({ data }) => {
			if (!cancel) setOn(!!data?.is_available);
		});
		return () => {
			cancel = true;
		};
	}, [userId]);
	if (on === null) return null;
	const toggle = async (next) => {
		setBusy(true);
		const { error } = await supabase.from("sitter_profiles").update({ is_available: next }).eq("user_id", userId);
		setBusy(false);
		if (error) {
			toast.error(AVAILABILITY_COPY.error);
			return;
		}
		setOn(next);
		patchMyProfileCache(userId, { is_available: next }, "my-sitter-profile");
		trackEvent("sitter_availability_toggled", {
			source: "publier",
			metadata: {
				on: next,
				source: "publier"
			}
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "publish-availability",
		className: `flex items-center gap-3.5 rounded-2xl border-2 p-4 ${on ? "border-primary bg-primary/10" : "border-border bg-card"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex min-w-0 flex-1 flex-col gap-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-semibold uppercase tracking-[0.08em] text-primary",
					children: AVAILABILITY_COPY.eyebrow
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "publish-availability-switch",
					className: "text-[19px] font-semibold leading-snug",
					children: AVAILABILITY_COPY.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[15px] leading-relaxed text-muted-foreground",
					"aria-live": "polite",
					children: on ? AVAILABILITY_COPY.on : AVAILABILITY_COPY.off
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
			id: "publish-availability-switch",
			checked: on,
			disabled: busy,
			onCheckedChange: toggle,
			className: "shrink-0"
		})]
	});
}
/**
* Lot SORT9 : le bouton « Publier » mène ici, dans les deux espaces.
* Une carte par type de publication, la première est celle de l'espace.
*/
var Publier = () => {
	const { user, activeRole } = useAuth();
	const outings = useOutingsEnabled();
	const space = (user?.role === "both" ? activeRole : user?.role) === "owner" ? "owner" : "sitter";
	const sitterOnly = user?.role === "sitter";
	const choices = publishChoices(space, outings.enabled, sitterOnly);
	(0, import_react.useEffect)(() => {
		trackEvent("publish_chooser_viewed", { metadata: { space } });
	}, [space]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-4xl flex-col gap-5 px-5 pb-10 pt-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: PUBLISH_COPY.title,
				description: PUBLISH_COPY.intro,
				path: "/publier",
				noindex: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-[30px] font-bold leading-tight",
					children: PUBLISH_COPY.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-base leading-relaxed text-muted-foreground",
					children: choices.length === 4 ? PUBLISH_COPY.intro : PUBLISH_COPY.introThree
				})]
			}),
			space === "sitter" && user?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvailabilityToggle, { userId: user.id }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm font-semibold uppercase tracking-[0.06em] text-muted-foreground",
				children: AVAILABILITY_COPY.others
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-3 md:grid-cols-2 lg:grid-cols-4",
				"data-testid": "publish-choices",
				children: choices.map((c, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: c.to,
					onClick: () => trackEvent("publish_chooser_clicked", { metadata: {
						kind: c.kind,
						space,
						rank: index + 1
					} }),
					className: `flex h-full items-center gap-3.5 rounded-2xl border-[1.5px] p-4 no-underline text-foreground md:flex-col md:items-start md:p-5 ${index === 0 && space === "owner" ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/60"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: ART[c.kind],
							alt: "",
							width: 76,
							height: 76,
							className: "h-[76px] w-[76px] shrink-0 object-contain md:h-24 md:w-24"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex min-w-0 flex-1 flex-col gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold uppercase tracking-[0.08em] text-pastel-honey-ink",
									children: c.eyebrow
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[19px] font-semibold leading-snug",
									children: c.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm leading-relaxed text-muted-foreground",
									children: c.text
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							"aria-hidden": "true",
							className: "h-5 w-5 shrink-0 text-primary md:hidden"
						})
					]
				}) }, c.kind))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-sm leading-relaxed text-muted-foreground",
				children: PUBLISH_COPY.footer
			})
		]
	});
};
//#endregion
export { Publier as default };
