import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as Trans } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { B as useArrivalT, L as trackArrival, N as resolveProximity, P as safeNext, R as upcomingPeriods, V as useArrivalViewed, c as Eyebrow, f as PERIOD_LABEL, j as publishViaFromNext, l as Gouache, s as ArrivalShell, x as arrivalCreateUrl } from "./ArrivalUI-CzfNv9UU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArriveeDepart-YZNPQrl6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* P2, Quand partez-vous ? (lot 1). Choix d'une période, puis annonce express.
*/
var depart = new URL("../../assets/illustrations/howto-step-3-depart-224.webp", import.meta.url).href;
var ArriveeDepart = () => {
	const t = useArrivalT();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const next = safeNext(params.get("next"), "/sits/create?source=signup");
	const spaceHref = next.startsWith("/sits/create") ? "/dashboard" : next;
	const [name, setName] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [nearby, setNearby] = (0, import_react.useState)(null);
	const [choice, setChoice] = (0, import_react.useState)("");
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const periods = upcomingPeriods(today);
	useArrivalViewed("P2", !!user);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const { data } = await fetchMyProfile(user.id, { fresh: true });
			const p = data ?? {};
			if (cancelled) return;
			setName(p.first_name || user.firstName || "");
			setCity(p.city || "");
			if (p.latitude != null && p.longitude != null) {
				const res = await resolveProximity(async (r) => {
					const { data: n } = await supabase.rpc("count_eligible_sitters", {
						p_lat: p.latitude,
						p_lng: p.longitude,
						p_radius_km: r
					});
					return typeof n === "number" ? n : 0;
				});
				if (!cancelled) setNearby(res);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [user]);
	const go = (value) => {
		trackEvent("arrival_owner_period_selected", {
			source: "/arrivee/depart",
			metadata: { periode: value }
		});
		trackArrival("completed", "P2");
		navigate(arrivalCreateUrl(value === "custom" ? null : value, publishViaFromNext(next)));
	};
	const options = [...periods.map((p) => ({
		value: p,
		label: PERIOD_LABEL[p]
	})), {
		value: "custom",
		label: t("arrival.p2.custom")
	}];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.p2.header"),
		stepBar: "departure",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gouache, {
				src: depart,
				size: 150
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.p2.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: name ? t("arrival.p2.title", { name }) : t("arrival.p2.title_noname")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t("arrival.p2.text")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "radiogroup",
				"aria-label": t("arrival.p2.eyebrow"),
				className: "space-y-2",
				children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "radio",
					"aria-checked": choice === o.value,
					className: "arrival-card w-full px-4 py-3 text-left font-medium",
					onClick: () => setChoice(o.value),
					children: o.label
				}, o.value))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-link block text-sm",
				onClick: () => go("plus_tard"),
				children: t("arrival.p2.later")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-primary",
				disabled: !choice,
				onClick: () => go(choice),
				children: t("arrival.p2.cta")
			}),
			nearby && city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-card p-4 text-sm",
				"data-testid": "arrival-nearby",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
					i18nKey: "arrival.p2.nearby",
					values: {
						count: nearby.count,
						radius: nearby.radius,
						city
					},
					components: { 1: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {}) }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: spaceHref,
					className: "arrival-link text-sm",
					children: t("arrival.p2.dashboard")
				})
			})
		]
	});
};
//#endregion
export { ArriveeDepart as default };
