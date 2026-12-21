import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lookDashboard-DwDZERc9.js
var import_jsx_runtime = require_jsx_runtime();
var COPY = {
	owner: {
		title: "Vos réponses alimentent un score d'affinité",
		body: "Rythme de vie, langues, intérêts, ambiance du foyer, profil idéal recherché, animaux : ces champs calculent automatiquement un pourcentage d'affinité visible des deux côtés (vous et le gardien). Plus votre profil est complet, plus le score est fiable et plus les bons gardiens vous repèrent."
	},
	sitter: {
		title: "Vos réponses alimentent un score d'affinité",
		body: "Rythme de vie, langues, intérêts, animaux gardés, compétences spéciales, disponibilité pendant la garde : ces champs calculent automatiquement un pourcentage d'affinité visible des deux côtés (vous et le propriétaire). Plus votre profil est complet, plus le score est fiable et plus les propriétaires compatibles vous contactent."
	}
};
var MatchingExplainer = ({ role, variant = "card", className = "" }) => {
	const copy = COPY[role];
	if (variant === "inline") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: `text-xs text-muted-foreground leading-relaxed ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "font-medium text-foreground",
				children: [copy.title, "."]
			}),
			" ",
			copy.body
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-1.5 ${className}`,
		role: "note",
		"aria-label": "Explication du score d'affinité",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm font-semibold text-foreground",
			children: copy.title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground leading-relaxed",
			children: copy.body
		})]
	});
};
var TODO_ART = {
	helps: "coup",
	postal: "bonjour"
};
/** Lot LIS3b : une ligne de contexte pour chaque tâche, comme les autres lignes. */
var TODO_SUB = {
	helps: "Dites en une ligne ce que vous aimez faire pour les autres",
	postal: "Pour voir les gardes et les gardiens près de chez vous"
};
/** Tâches du récit, sans les messages (onglet de la barre du bas). */
function todoRows(todos) {
	return todos.filter((t) => t.key !== "messages").map((t) => ({
		key: t.key,
		label: t.label,
		sub: TODO_SUB[t.key],
		to: t.to,
		count: t.count,
		art: TODO_ART[t.key] ?? "lettre"
	}));
}
/** « 90 personnes prêtes à aider », ou une phrase d'usage quand le compte est inconnu. */
function helpersSub(helpersCount) {
	return helpersCount > 0 ? `${helpersCount} ${helpersCount > 1 ? "personnes prêtes" : "personne prête"} à aider` : "Jardin, courses, trajets : près de chez vous";
}
/** Prénoms des animaux : « Rex et Resa », « Rex, Resa et Filou », trois au plus puis « et N autres ». */
function petNamesLine(names) {
	const clean = names.map((n) => formatFirstName((n || "").trim())).filter(Boolean);
	if (clean.length === 0) return "";
	const shown = clean.slice(0, 3);
	const rest = clean.length - shown.length;
	if (rest > 0) return `${shown.join(", ")} et ${rest} ${rest > 1 ? "autres" : "autre"}`;
	if (shown.length === 1) return shown[0];
	return `${shown.slice(0, -1).join(", ")} et ${shown[shown.length - 1]}`;
}
/** Lot LIS6 : « Vos animaux » ouvre la rubrique Animaux ; « Compléter mon profil » ouvre le sommaire, qui marque la rubrique à compléter. */
var OWNER_ANIMALS_PATH = "/owner-profile?section=animals";
var OWNER_PROFILE_PATH = "/owner-profile";
function ownerLookRows(i) {
	const rows = todoRows(i.todos);
	if (typeof i.completionScore === "number" && i.completionScore < 100) {
		const steps = Math.max(1, i.missingCount);
		rows.push({
			key: "profil",
			label: "Compléter mon profil",
			sub: `Encore ${steps > 1 ? `${steps} étapes` : "une étape"} · ${Math.round(i.completionScore)} %`,
			to: OWNER_PROFILE_PATH,
			art: "bonjour"
		});
	}
	const pets = petNamesLine(i.petNames);
	rows.push(pets ? {
		key: "animaux",
		label: "Vos animaux",
		sub: pets,
		to: OWNER_ANIMALS_PATH,
		art: "chat"
	} : {
		key: "animaux",
		label: "Ajouter vos animaux",
		sub: "Les gardiens aiment savoir qui ils gardent",
		to: OWNER_ANIMALS_PATH,
		art: "chat"
	});
	if (i.nearbySitters > 0) rows.push({
		key: "gardiens",
		label: `${i.nearbySitters} ${i.nearbySitters > 1 ? "gardiens" : "gardien"} à proximité`,
		sub: i.nearbyRadiusKm ? `À moins de ${i.nearbyRadiusKm} km` : "Près de chez vous",
		to: "/search?role=sitter",
		art: "depart"
	});
	if (!i.hasActiveMission) rows.push({
		key: "coup-de-main",
		label: "Demander un coup de main",
		sub: helpersSub(i.helpersCount),
		to: "/petites-missions/creer",
		art: "coup"
	});
	return rows;
}
function sitterLookRows(i) {
	const rows = todoRows(i.todos);
	rows.push({
		key: "candidatures",
		label: "Mes candidatures",
		sub: i.pendingApps > 0 ? `${i.pendingApps} en attente de réponse` : "Vos candidatures et vos gardes à venir",
		to: i.applicationsPath,
		art: "lettre"
	});
	if (i.openCount > 0) rows.push({
		key: "gardes",
		label: `${i.openCount} ${i.openCount > 1 ? "gardes ouvertes" : "garde ouverte"}`,
		sub: i.nearestKm != null ? `La plus proche à ${Math.max(1, Math.round(i.nearestKm))} km` : "Partout en France",
		to: "/search",
		art: "gardes"
	});
	rows.push({
		key: "aide",
		label: "Proposer mon aide",
		sub: i.nearbyMissions > 0 ? `${i.nearbyMissions} ${i.nearbyMissions > 1 ? "demandes" : "demande"} près de chez vous` : "Jardin, courses, trajets : près de chez vous",
		to: "/petites-missions",
		art: "coup"
	});
	if (i.outingsOpen) rows.push({
		key: "sorties",
		label: "Sorties près de chez vous",
		sub: "Jeux, balades, repas partagés",
		to: "/sorties",
		art: "ensemble"
	});
	return rows;
}
//#endregion
export { sitterLookRows as i, ownerLookRows as n, petNamesLine as r, MatchingExplainer as t };
