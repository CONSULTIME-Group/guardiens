import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { n as ownerAbsentDays, t as ownerAbsenceLabel } from "./ownerAbsence-D4niwPfs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/OwnerAbsenceBadge-Weln74yF.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot P2 : badge « Propriétaire absent depuis X jours » (last_seen_at de plus
* de 14 jours). Rien n'est rendu quand le propriétaire est présent.
*/
var OwnerAbsenceBadge = ({ lastSeenAt, now, className, who = "owner" }) => {
	const days = ownerAbsentDays(lastSeenAt, now);
	if (days === null) return null;
	const label = who === "author" ? ownerAbsenceLabel(days).replace(/^Propriétaire/, "Auteur") : ownerAbsenceLabel(days);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		"data-testid": "owner-absence-badge",
		title: `Dernière visite le ${new Date(lastSeenAt).toLocaleDateString("fr-FR")}`,
		className: cn("inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-[11px] font-medium text-foreground", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
			className: "h-3 w-3",
			"aria-hidden": "true"
		}), label]
	});
};
/**
* Lecture de la dernière visite du propriétaire d'une annonce, pour les
* surfaces de diffusion (une requête, mise en cache 5 minutes).
*/
function useSitOwnerLastSeen(sitId) {
	return useQuery({
		queryKey: ["admin-sit-owner-last-seen", sitId],
		enabled: !!sitId,
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await supabase.from("sits").select("user_id, owner:profiles!sits_user_id_fkey(last_seen_at)").eq("id", sitId).maybeSingle();
			if (error) throw error;
			return (data?.owner)?.last_seen_at ?? null;
		}
	});
}
/** Indication pour les surfaces de diffusion, lue à partir de l'annonce. */
var SitOwnerAbsenceNotice = ({ sitId }) => {
	const { data } = useSitOwnerLastSeen(sitId);
	if (ownerAbsentDays(data) === null) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "owner-absence-notice",
		className: "rounded-lg border border-warning/40 bg-warning/5 px-3 py-2 text-xs text-foreground space-y-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerAbsenceBadge, { lastSeenAt: data }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground",
			children: "Diffusez quand le propriétaire est présent : les candidatures reçues attendent sa réponse."
		})]
	});
};
//#endregion
export { SitOwnerAbsenceNotice as n, OwnerAbsenceBadge as t };
