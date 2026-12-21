import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Award } from "../_libs/lucide-react9.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MissionBadgesReceived-CkuvRzPl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BADGE_META = {
	coup_de_main_en_or: {
		label: "Coup de main en or",
		description: "Travail impeccable, sérieux",
		icon: Star,
		iconColor: "text-warning",
		bgColor: "bg-warning-soft",
		borderColor: "border-warning-border"
	},
	super_voisin: {
		label: "Personne en or",
		description: "Sympa, ponctuel, agréable",
		icon: Heart,
		iconColor: "text-success",
		bgColor: "bg-success-soft",
		borderColor: "border-success-border"
	},
	on_remet_ca: {
		label: "On remet ça",
		description: "On veut retravailler ensemble",
		icon: RotateCcw,
		iconColor: "text-info",
		bgColor: "bg-info-soft",
		borderColor: "border-info-border"
	}
};
var MissionBadgesReceived = ({ profileId, ownerNote, className = "", variant = "default", showObtainedMonth = false, rows }) => {
	const provided = rows !== void 0;
	const { data, isLoading } = useQuery({
		queryKey: ["profile_mission_badges", profileId],
		queryFn: async () => {
			const { data, error } = await supabase.from("profile_mission_badges").select("badge_key, earned_count, last_earned_at").eq("user_id", profileId);
			if (error) throw error;
			return data ?? [];
		},
		enabled: !!profileId && !provided,
		staleTime: 6e4
	});
	const badges = (0, import_react.useMemo)(() => ((provided ? rows : data) ?? []).filter((r) => BADGE_META[r.badge_key]), [
		data,
		provided,
		rows
	]);
	(0, import_react.useEffect)(() => {
		if (variant === "default" && badges.length > 0) trackEvent("profile_mission_badges_seen", { metadata: {
			profile_id: profileId,
			badges_count: badges.length
		} });
	}, [
		badges.length,
		profileId,
		variant
	]);
	if (isLoading && !provided || badges.length === 0) return null;
	if (variant === "compact") {
		const total = badges.reduce((n, b) => n + (b.earned_count ?? 0), 0);
		const label = `${total} écusson${total > 1 ? "s" : ""} d'entraide`;
		const meta = BADGE_META[[...badges].sort((a, b) => (b.earned_count ?? 0) - (a.earned_count ?? 0))[0].badge_key];
		const Icon = meta.icon;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: `inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.bgColor} ${meta.borderColor} ${className}`,
			title: `${label} · dernier reçu ${meta.label}`,
			"aria-label": label,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
				className: `h-3 w-3 ${meta.iconColor}`,
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "tabular-nums",
				children: total
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "mission-badges-received-heading",
		className: `rounded-2xl border border-border/60 bg-card p-4 sm:p-5 ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 mb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, {
					className: "h-4 w-4 text-primary",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "mission-badges-received-heading",
					className: "text-sm font-semibold text-foreground",
					children: "Écussons reçus en entraide"
				})]
			}),
			ownerNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mb-3",
				children: ownerNote
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-wrap gap-3",
				children: badges.map((b) => {
					const meta = BADGE_META[b.badge_key];
					const Icon = meta.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-col items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `flex min-h-11 items-center gap-2 rounded-full border px-3 py-1.5 ${meta.bgColor} ${meta.borderColor}`,
							title: meta.description,
							"aria-label": `${meta.label}, ${meta.description}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: `h-3.5 w-3.5 ${meta.iconColor}`,
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-medium text-foreground",
									children: meta.label
								}),
								b.earned_count > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-semibold text-muted-foreground tabular-nums",
									children: ["×", b.earned_count]
								})
							]
						}), showObtainedMonth && b.last_earned_at && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-muted-foreground capitalize",
							children: format(new Date(b.last_earned_at), "MMMM yyyy", { locale: fr })
						})]
					}, b.badge_key);
				})
			})
		]
	});
};
//#endregion
export { MissionBadgesReceived as t };
