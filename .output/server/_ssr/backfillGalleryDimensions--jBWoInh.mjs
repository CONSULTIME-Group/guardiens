import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as Car } from "../_libs/lucide-react27.mjs";
import { t as Footprints } from "../_libs/lucide-react68.mjs";
import { t as OptionCards } from "./OptionCards-CiA8vwpw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/backfillGalleryDimensions--jBWoInh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SC4 (10/11/2026, arène claude/arene/2026-11-10-score-completion) :
* « Voiture nécessaire » se demande au propriétaire une fois par logement,
* après la mise en ligne de son annonce (le parcours de publication ne
* s'alourdit pas). La réponse s'écrit dans properties.car_required avec
* l'heure de la réponse (car_required_answered_at), qui distingue un « non »
* d'un interrupteur jamais touché. Le calcul d'affinité ne change pas : le
* critère véhicule s'applique à true seulement.
*/
var CAR_OPTIONS = [{
	value: "yes",
	label: "Une voiture est nécessaire sur place"
}, {
	value: "no",
	label: "Tout est accessible à pied, à vélo ou en transports"
}];
var CAR_CARDS = [{
	...CAR_OPTIONS[0],
	icon: Car
}, {
	...CAR_OPTIONS[1],
	icon: Footprints
}];
/**
* La question vient tant que le logement n'a ni réponse datée ni « oui » déjà
* posé. Tant que la colonne car_required_answered_at manque (migration 0132
* non appliquée), la question ne vient jamais.
*/
function shouldAskOwnerCar(property, sitStatus) {
	if (!property || sitStatus !== "published") return false;
	if (property.car_required === true) return false;
	if (!("car_required_answered_at" in property)) return false;
	return !property.car_required_answered_at;
}
var OwnerCarQuestion = ({ propertyId, sitId, onAnswered }) => {
	const [done, setDone] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		className: "text-sm text-muted-foreground mb-3",
		children: "Merci, c'est noté pour vos gardiens."
	});
	const answer = async (v) => {
		if (!v) return;
		setFailed(false);
		const carRequired = v === "yes";
		const answeredAt = (/* @__PURE__ */ new Date()).toISOString();
		const { data, error } = await supabase.from("properties").update({
			car_required: carRequired,
			car_required_answered_at: answeredAt
		}).eq("id", propertyId).select("id");
		if (error || !data || data.length === 0) {
			setFailed(true);
			return;
		}
		trackEvent("owner_car_question_answered", { metadata: {
			sit_id: sitId,
			car_required: carRequired
		} });
		setDone(true);
		onAnswered?.(carRequired, answeredAt);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-4 rounded-[18px] bg-pastel-sky p-4 space-y-3",
		"aria-labelledby": "owner-car-q",
		"data-testid": "owner-car-question",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				id: "owner-car-q",
				className: "flex items-center gap-2.5 text-base font-semibold leading-snug text-pastel-sky-ink",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": true,
					className: "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Car, { className: "h-[18px] w-[18px]" })
				}), "Pour la garde chez vous, une voiture est-elle nécessaire ?"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionCards, {
				ariaLabelledBy: "owner-car-q",
				options: CAR_CARDS,
				value: "",
				onChange: answer
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Les gardiens véhiculés passent devant quand la voiture compte. Votre réponse rejoint votre logement."
			}),
			failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: "Enregistrement impossible pour le moment. Réessayez."
			})
		]
	});
};
/**
* Revalidation automatique de l'indexation SEO des annonces.
*
* Mesure (côté navigateur) les dimensions réelles des photos `owner_gallery`
* dont `width`/`height` sont encore `NULL` et les persiste en base.
* Une fois remplies, le filtre `isIndexable` (≥800×600) sur les pages
* publiques `/annonces/:id` se réévalue automatiquement au prochain rendu.
*
* Déclenché silencieusement quand l'owner consulte sa galerie ou sa fiche
* annonce, pas d'impact UX, pas de toast, pas de re-render bloquant.
*/
var measureFromUrl = (url) => new Promise((resolve) => {
	try {
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => {
			const w = img.naturalWidth || img.width || 0;
			const h = img.naturalHeight || img.height || 0;
			resolve(w && h ? {
				width: w,
				height: h
			} : null);
		};
		img.onerror = () => resolve(null);
		img.src = url;
	} catch {
		resolve(null);
	}
});
/**
* Backfill silencieux des dimensions manquantes pour un owner.
* @returns nombre de lignes effectivement mises à jour.
*/
async function backfillOwnerGalleryDimensions(ownerId) {
	if (!ownerId) return 0;
	const { data, error } = await supabase.from("owner_gallery").select("id, photo_url, width, height").eq("user_id", ownerId).or("width.is.null,height.is.null").limit(50);
	if (error || !data || data.length === 0) return 0;
	let updated = 0;
	for (const row of data) {
		const dims = await measureFromUrl(row.photo_url);
		if (!dims) continue;
		const { error: updErr } = await supabase.from("owner_gallery").update({
			width: dims.width,
			height: dims.height
		}).eq("id", row.id);
		if (!updErr) updated += 1;
	}
	return updated;
}
//#endregion
export { shouldAskOwnerCar as i, OwnerCarQuestion as n, backfillOwnerGalleryDimensions as r, CAR_CARDS as t };
