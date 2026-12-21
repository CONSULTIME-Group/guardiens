import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as spot_chien_160_default, t as spot_chat_160_default } from "./spot-chien-160-CRWTvp9E.mjs";
import { i as spot_poules_160_default, n as spot_bricolage_160_default, r as spot_jardin_160_default, t as spot_bienetre_160_default } from "./spot-bienetre-160-Da7fTQfJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/skillSpots-scuVkRzN.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Signaux publics d'un profil (lot L3) : entraide déclarée, dernière visite,
* réactivité. Logique pure, partagée par la fiche (L5) et les cartes (L4).
* Aucune donnée inventée : une source absente, invalide ou future reste neutre.
*/
/** Catégories d'entraide (profiles.skill_categories) vers gouaches existantes. */
var HELP_CATEGORY_DEFS = {
	animaux: {
		label: "Animaux",
		spot: "spot-chien"
	},
	jardin: {
		label: "Jardin",
		spot: "spot-jardin"
	},
	coups_de_main: {
		label: "Bricolage et coups de main",
		spot: "spot-bricolage"
	},
	competences: {
		label: "Savoirs et langues",
		spot: "spot-bienetre"
	}
};
/**
* Offre d'entraide déclarée. Seul available_for_help === true vaut offre ;
* une compétence seule n'est jamais une intention d'aider.
*/
function declaredHelpOffer(input) {
	if (input.availableForHelp !== true) return {
		offered: false,
		categories: [],
		line: null
	};
	const seen = /* @__PURE__ */ new Set();
	const categories = [];
	for (const raw of input.skillCategories ?? []) {
		const key = String(raw).trim().toLowerCase();
		const def = HELP_CATEGORY_DEFS[key];
		if (def && !seen.has(key)) {
			seen.add(key);
			categories.push({
				key,
				...def
			});
		}
	}
	return {
		offered: true,
		categories,
		line: input.helpsWith?.trim() || null
	};
}
/** L'onglet entraide existe si une offre est déclarée OU s'il y a un historique. */
function hasEntraideFacet(offer, missionCount) {
	return offer.offered || missionCount > 0;
}
/** Texte du bandeau, seulement pour une offre déclarée. */
function entraideOfferBandText(offer, firstName, city) {
	if (!offer.offered) return null;
	if (offer.line) return `${firstName} l'écrit ainsi : « ${offer.line} »`;
	const where = city ? ` autour de ${city}` : "";
	if (offer.categories.length === 0) return `${firstName} propose un coup de main${where}.`;
	return `${firstName} propose un coup de main${where} : ${offer.categories.map((c) => c.label.toLowerCase()).join(", ")}.`;
}
/** Formulation approximative, jamais l'heure exacte. Null, invalide ou futur : null. */
function lastVisitLabel(iso, now = /* @__PURE__ */ new Date()) {
	if (!iso) return null;
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return null;
	if (d.getTime() - now.getTime() > 3e5) return null;
	if (Math.floor((now.getTime() - d.getTime()) / 864e5) <= 7) return "cette semaine";
	if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) return "ce mois-ci";
	return `en ${format(d, "MMMM yyyy", { locale: fr })}`;
}
var RESPONSIVENESS_SCOPE_NOTE = "Délai médian de première réponse sur les 90 derniers jours, calculé à partir de 5 contacts ou sollicitations au moins (messages et candidatures reçus).";
/**
* Badge public de réactivité, affiché sous le nom sur le profil public,
* dans la même famille visuelle que les indicateurs de confiance.
*
* Contrat produit, non négociable :
*  - Aucun pourcentage, aucun délai chiffré, aucune formulation négative.
*  - Le badge apparaît ou n'apparaît pas, il n'est jamais une pénalité.
*  - La vue publique `public_responsiveness` filtre déjà les seuils
*    (5 contacts minimum sur 90 jours, taux de réponse >= 70 pourcent,
*    médiane inférieure à 72 h). Le front n'affiche que le palier reçu.
*
* À ne pas confondre avec l'écusson "Toujours joignable", qui reste un
* écusson subjectif attribué après une garde.
*/
var RESPONSIVENESS_LABELS = {
	under_1h: "Répond généralement en moins d'une heure",
	few_hours: "Répond généralement en quelques heures",
	under_1d: "Répond généralement en moins d'une journée",
	two_three_days: "Répond généralement en 2 à 3 jours"
};
var responsivenessLabel = (tier) => tier && tier in RESPONSIVENESS_LABELS ? RESPONSIVENESS_LABELS[tier] : null;
function useResponsiveness(userId) {
	return useQuery({
		queryKey: ["public_responsiveness", userId],
		enabled: !!userId,
		staleTime: 18e5,
		queryFn: async () => {
			const { data, error } = await supabase.from("public_responsiveness").select("tier").eq("user_id", userId).maybeSingle();
			if (error) throw error;
			return data?.tier ?? null;
		}
	});
}
var ResponsivenessBadge = ({ userId, tier, className = "" }) => {
	const { data } = useResponsiveness(tier === void 0 ? userId : void 0);
	const label = responsivenessLabel(tier === void 0 ? data : tier);
	if (!label) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		title: RESPONSIVENESS_SCOPE_NOTE,
		className: `inline-flex items-center gap-1.5 text-xs font-medium rounded-full px-2.5 py-1 bg-success-soft text-success border border-success-border ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
			className: "w-3 h-3 shrink-0",
			"aria-hidden": "true"
		}), label]
	});
};
var SPOTS = {
	"spot-chat": spot_chat_160_default,
	"spot-chien": spot_chien_160_default,
	"spot-poules": spot_poules_160_default,
	"spot-bienetre": spot_bienetre_160_default,
	"spot-jardin": spot_jardin_160_default,
	"spot-bricolage": spot_bricolage_160_default
};
//#endregion
export { hasEntraideFacet as a, entraideOfferBandText as i, SPOTS as n, lastVisitLabel as o, declaredHelpOffer as r, responsivenessLabel as s, ResponsivenessBadge as t };
