import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { h as useMyProfile, u as patchMyProfileCache } from "./AuthContext-DiC29hUm.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { n as normalizeCityTyping, t as normalizeCityName } from "./normalizeCity-BNU5Z2GP.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { l as fetchMySitsFull } from "./dashboardShared-Bv48JA4P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MissingSitCityBanner-BxKnYkkB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot L1 : encart « commune manquante » pour toute annonce publiée sans
* commune (ni sur l'annonce, ni sur le profil). Champ commune en ligne qui
* écrit sits.city et profiles.city. Générique, jamais codé pour une annonce.
*
* Mode liste (tableau de bord) : lit la copie partagée fetchMySitsFull,
* aucune lecture supplémentaire. Mode fiche : reçoit l'annonce en props.
*/
var missingCityTitle = (n) => n > 1 ? `Ajoutez la commune de votre logement : ${n} gardiens ont déjà postulé` : n === 1 ? "Ajoutez la commune de votre logement : 1 gardien a déjà postulé" : "Ajoutez la commune de votre logement";
var sitNeedsCity = (sit, ownerCity, statuses = ["published"]) => !!sit && statuses.includes(String(sit.status)) && !(sit.city || "").trim() && !(ownerCity || "").trim();
function Row({ sit, applicationsCount, userId, onSaved, showTitle }) {
	const [value, setValue] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const { toast } = useToast();
	const save = async () => {
		const city = normalizeCityName(value);
		if (city.length < 2) return;
		setSaving(true);
		const { error } = await supabase.from("sits").update({ city }).eq("id", sit.id).eq("user_id", userId);
		if (!error) {
			await supabase.from("profiles").update({ city }).eq("id", userId);
			patchMyProfileCache(userId, { city });
		}
		setSaving(false);
		if (error) {
			toast({
				variant: "destructive",
				title: "Commune non enregistrée",
				description: "Réessayez dans un instant."
			});
			return;
		}
		toast({
			title: "Commune ajoutée",
			description: `Votre annonce indique désormais ${city}.`
		});
		onSaved(city);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-warning/40 bg-warning/10 p-4",
		"data-testid": "missing-sit-city",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium text-foreground",
				children: missingCityTitle(applicationsCount)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground mt-1",
				children: [showTitle && sit.title ? `Annonce « ${sit.title} ». ` : "", "Les gardiens voient seulement votre code postal et cherchent où se trouve la garde."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-col sm:flex-row gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					save();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: `sit-city-${sit.id}`,
						className: "sr-only",
						children: "Commune de votre logement"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: `sit-city-${sit.id}`,
						value,
						onChange: (e) => setValue(normalizeCityTyping(e.target.value)),
						onBlur: (e) => setValue(normalizeCityName(e.target.value)),
						placeholder: "Commune de votre logement",
						maxLength: 100,
						autoComplete: "address-level2",
						className: "h-11 text-base sm:max-w-xs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: saving || normalizeCityName(value).length < 2,
						children: saving ? "Enregistrement..." : "Enregistrer la commune"
					})
				]
			})
		]
	});
}
/** Mode fiche : une annonce donnée. */
function MissingSitCityInline({ sit, ownerCity, applicationsCount, userId, onSaved }) {
	const [savedCity, setSavedCity] = (0, import_react.useState)(null);
	if (!userId || savedCity || !sitNeedsCity(sit, ownerCity, ["published", "draft"])) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
		sit,
		applicationsCount,
		userId,
		showTitle: false,
		onSaved: (c) => {
			setSavedCity(c);
			onSaved?.(c);
		}
	});
}
/** Mode liste : toutes les annonces publiées sans commune du membre. */
function MissingSitCityBanner({ userId }) {
	const qc = useQueryClient();
	const { data: me, isSuccess: meLoaded } = useMyProfile(userId);
	const ownerCity = me?.city;
	const [done, setDone] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const { data } = useQuery({
		queryKey: ["missing-sit-city", userId],
		enabled: !!userId && meLoaded && !(ownerCity || "").trim(),
		queryFn: () => fetchMySitsFull(userId),
		staleTime: 6e4
	});
	if (!userId) return null;
	const rows = (data ?? []).filter((s) => sitNeedsCity(s, ownerCity) && !done.has(s.id));
	if (rows.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children: rows.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
			sit: s,
			userId,
			showTitle: rows.length > 1,
			applicationsCount: Array.isArray(s.applications) ? s.applications.length : 0,
			onSaved: () => {
				setDone((prev) => new Set(prev).add(s.id));
				qc.invalidateQueries({ queryKey: ["my-sits-full", userId] });
			}
		}, s.id))
	});
}
//#endregion
export { MissingSitCityInline as n, MissingSitCityBanner as t };
