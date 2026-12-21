import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as formatDistanceToNowStrict } from "../_libs/date-fns24.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PresenceBadge-ZiVF295E.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Affiche un statut de présence léger (En ligne / Vu il y a X).
* Basé sur profiles.last_seen_at mis à jour côté client toutes les 60s.
* Respecte la pref `show_last_seen` (filtrée côté appelant).
*/
var PresenceBadge = ({ lastSeenAt, variant = "standalone", className = "" }) => {
	if (!lastSeenAt) return null;
	const last = new Date(lastSeenAt).getTime();
	const ageSec = (Date.now() - last) / 1e3;
	if (ageSec < 120) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `inline-flex items-center gap-1 ${variant === "inline" ? "text-[11px]" : "text-xs"} text-emerald-600 dark:text-emerald-400 ${className}`,
		"aria-label": "En ligne",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-[pulse_2s_ease-in-out_infinite]",
			"aria-hidden": "true"
		}), "En ligne"]
	});
	if (ageSec > 604800) return null;
	const rel = formatDistanceToNowStrict(new Date(lastSeenAt), {
		locale: fr,
		addSuffix: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `${variant === "inline" ? "text-[11px]" : "text-xs"} text-muted-foreground ${className}`,
		"aria-label": `Vu il y a ${rel}`,
		children: ["Vu il y a ", rel]
	});
};
//#endregion
export { PresenceBadge as t };
