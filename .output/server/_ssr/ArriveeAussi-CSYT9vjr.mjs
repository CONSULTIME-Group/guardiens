import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { B as useArrivalT, L as trackArrival, V as useArrivalViewed, b as alsoNextSteps, c as Eyebrow, p as SaveError, s as ArrivalShell } from "./ArrivalUI-CzfNv9UU.mjs";
import { n as sanitizeRedirect } from "./safeRedirect-CR_d6YQ8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArriveeAussi-CSYT9vjr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* P4, Et vous, aussi ? (lot 1). Deux cartes indépendantes.
* « Garder » passe owner à both par change_user_role (chemin existant des
* réglages), « Coup de main » pose available_for_help puis ouvre l'éditeur
* de savoir-faire du profil.
*/
var gouacheGarde = new URL("../../assets/aquarelles/final-arrivee-240.webp", import.meta.url).href;
var gouacheEntraide = new URL("../../assets/aquarelles/univers-entraide-320.webp", import.meta.url).href;
var ArriveeAussi = () => {
	const t = useArrivalT();
	const { user, refreshProfile } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const sitId = params.get("sit");
	const redirect = sanitizeRedirect(params.get("redirect"));
	const sitPath = sitId ? `/sits/${sitId}` : redirect || "/dashboard";
	const sitRef = sitId ?? null;
	const [garder, setGarder] = (0, import_react.useState)(false);
	const [aide, setAide] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	useArrivalViewed("P4", !!user);
	(0, import_react.useEffect)(() => {
		if (user?.role === "both") setGarder(false);
	}, [user?.role]);
	const go = async () => {
		if (!user || !garder && !aide) return;
		setSaving(true);
		setFailed(false);
		if (garder && user.role === "owner") {
			const { error } = await supabase.rpc("change_user_role", {
				p_user_id: user.id,
				p_new_role: "both"
			});
			if (error) {
				setSaving(false);
				setFailed(true);
				return;
			}
		}
		if (aide) {
			const { error } = await supabase.from("profiles").update({ available_for_help: true }).eq("id", user.id);
			if (error) {
				setSaving(false);
				setFailed(true);
				return;
			}
		}
		trackEvent("arrival_owner_also_selected", {
			source: "/arrivee/aussi",
			metadata: {
				garder,
				coup_de_main: aide
			}
		});
		trackArrival("completed", "P4");
		await Promise.resolve(refreshProfile?.()).catch(() => {});
		navigate(alsoNextSteps({
			garder,
			coupDeMain: aide,
			sit: sitRef
		}));
	};
	if (!user) return null;
	const name = user.firstName;
	const cards = [{
		on: garder,
		set: setGarder,
		img: gouacheGarde,
		title: t("arrival.p4.garder_title"),
		text: t("arrival.p4.garder_text"),
		hidden: user.role === "both"
	}, {
		on: aide,
		set: setAide,
		img: gouacheEntraide,
		title: t("arrival.p4.aide_title"),
		text: t("arrival.p4.aide_text"),
		hidden: false
	}];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.p4.header"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.p4.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: name ? t("arrival.p4.title", { name }) : t("arrival.p4.title_noname")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t("arrival.p4.text")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: cards.filter((c) => !c.hidden).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"aria-pressed": c.on,
					onClick: () => c.set(!c.on),
					className: "arrival-card flex w-full items-center gap-4 p-4 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: c.img,
						alt: "",
						"aria-hidden": "true",
						className: "illustration-blend h-16 w-16 shrink-0 object-contain"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-semibold",
						children: c.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm text-muted-foreground",
						children: c.text
					})] })]
				}, c.title))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-primary",
				disabled: !garder && !aide || saving,
				onClick: go,
				children: t("arrival.continue")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: sitPath,
					className: "arrival-link text-sm",
					children: t("arrival.p4.later")
				})
			})
		]
	});
};
//#endregion
export { ArriveeAussi as default };
