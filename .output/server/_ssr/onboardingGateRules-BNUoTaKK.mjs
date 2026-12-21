import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth, r as fetchMyOwnerProfile } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/onboardingGateRules-BNUoTaKK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Statut de l'étape d'onboarding "affinité" pour l'utilisateur courant.
*
* Regarde les champs cibles côté gardien et côté propriétaire selon le rôle
* du profil. L'étape est requise si au moins un jeu de champs du rôle
* concerné est incomplet. Rôle "both" = les deux jeux doivent être remplis.
*
* Renvoie aussi la date d'inscription (`profileCreatedAt`) pour permettre au
* garde-fou global de restreindre la redirection aux nouveaux inscrits
* (comptes créés après la date de bascule `applies_since` du flag).
*
* Utilisé par le garde-fou global (`OnboardingGate`) et par la page
* `/onboarding/affinity` pour savoir quels blocs afficher.
*/
async function loadStatus(userId, role) {
	const [sitterRes, ownerRes, profileRes] = await Promise.all([
		fetchMySitterProfile(userId),
		fetchMyOwnerProfile(userId),
		fetchMyProfile(userId)
	]);
	const sitter = sitterRes.data;
	const owner = ownerRes.data;
	const profile = profileRes.data;
	const entraide = profile?.arrival_intent === "entraide";
	const sitterComplete = !!sitter && (sitter.animal_types?.length ?? 0) > 0 && !!sitter.work_during_sit && !!sitter.sitter_type;
	const ownerComplete = !!owner && !!owner.presence_expected && (owner.preferred_sitter_types?.length ?? 0) > 0;
	return {
		needsSitter: !entraide && (role === "sitter" || role === "both") && !sitterComplete,
		needsOwner: !entraide && (role === "owner" || role === "both") && !ownerComplete,
		needsPostal: !(profile?.postal_code ?? "").trim(),
		profileCreatedAt: profile?.created_at ?? null
	};
}
function useAffinityOnboardingStatus() {
	const { user } = useAuth();
	const role = user?.role ?? null;
	const [state, setState] = (0, import_react.useState)({
		loading: !!user,
		needsSitter: false,
		needsOwner: false,
		needsPostal: false,
		profileCreatedAt: null
	});
	const refresh = async () => {
		if (!user) {
			setState({
				loading: false,
				needsSitter: false,
				needsOwner: false,
				needsPostal: false,
				profileCreatedAt: null
			});
			return;
		}
		const s = await loadStatus(user.id, role);
		setState({
			loading: false,
			...s
		});
	};
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		if (!user) {
			setState({
				loading: false,
				needsSitter: false,
				needsOwner: false,
				needsPostal: false,
				profileCreatedAt: null
			});
			return;
		}
		setState((prev) => ({
			...prev,
			loading: true
		}));
		loadStatus(user.id, role).then((s) => {
			if (!cancelled) setState({
				loading: false,
				...s
			});
		}).catch(() => {
			if (!cancelled) setState({
				loading: false,
				needsSitter: false,
				needsOwner: false,
				needsPostal: false,
				profileCreatedAt: null
			});
		});
		return () => {
			cancelled = true;
		};
	}, [user, role]);
	return {
		...state,
		role,
		needsOnboarding: state.needsSitter || state.needsOwner || state.needsPostal,
		refresh
	};
}
/**
* Lot G1 (11/10/2026) : règles de la porte d'affinité (OnboardingGate).
*
* 1. Pages jamais interrompues : un membre doit toujours pouvoir lire ses
*    messages, ouvrir une annonce, suivre ses candidatures et ses gardes,
*    et gérer son compte. Cas réel du 05 au 09/10/2026 : une propriétaire
*    (rôle both) n'a jamais pu lire ses 5 candidatures, chaque ouverture de
*    message la renvoyait vers le questionnaire.
* 2. « Plus tard » : la page d'affinité permet de reporter de 24 h. Pendant ce
*    délai la porte ne redirige plus ; le questionnaire reste accessible.
*/
/** Préfixes des pages jamais interrompues par la porte. */
var ALWAYS_OPEN_PREFIXES = [
	"/onboarding/affinity",
	"/logout",
	"/reset-password",
	"/bienvenue",
	"/arrivee",
	"/settings",
	"/messages",
	"/sits",
	"/mes-candidatures",
	"/candidatures",
	"/propositions",
	"/notifications",
	"/review",
	"/mes-avis",
	"/house-guide",
	"/petites-missions",
	"/sorties",
	"/projets",
	"/dashboard",
	"/publier"
];
function matchesPrefix(path, prefix) {
	return path === prefix || path.startsWith(prefix + "/") || path.startsWith(prefix + "?") || path.startsWith(prefix + "#");
}
/** Vrai si la porte ne doit jamais rediriger depuis ce chemin. */
function isGateAlwaysOpenPath(path) {
	if (!path) return false;
	return ALWAYS_OPEN_PREFIXES.some((p) => matchesPrefix(path, p));
}
/**
* Lot Z2 (audit B-15 du 13/10/2026) : le bouton central « Dispo » du gardien
* (lot M2, bottomNavFab) mène à /profile?focus=availability. Cette adresse
* précise reste ouverte : déclarer sa disponibilité ne passe pas par le
* questionnaire. Le reste de /profile garde la porte.
*/
function isGateOpenProfileFocus(path, search) {
	if (path !== "/profile") return false;
	try {
		return new URLSearchParams(search ?? "").get("focus") === "availability";
	} catch {
		return false;
	}
}
var SNOOZE_KEY = "guardiens_affinity_snooze_until";
var AFFINITY_SNOOZE_MS = 864e5;
/** Reporte la porte de 24 h (bouton « Plus tard »). */
function snoozeAffinityOnboarding(now = Date.now()) {
	try {
		localStorage.setItem(SNOOZE_KEY, String(now + AFFINITY_SNOOZE_MS));
	} catch {}
}
/** Vrai tant que le report de 24 h court. Stockage illisible : pas de report. */
function isAffinityOnboardingSnoozed(now = Date.now()) {
	try {
		const raw = localStorage.getItem(SNOOZE_KEY);
		if (!raw) return false;
		const until = Number(raw);
		return Number.isFinite(until) && until > now;
	} catch {
		return false;
	}
}
/** Efface le report (questionnaire rempli). */
function clearAffinitySnooze() {
	try {
		localStorage.removeItem(SNOOZE_KEY);
	} catch {}
}
//#endregion
export { snoozeAffinityOnboarding as a, isGateOpenProfileFocus as i, isAffinityOnboardingSnoozed as n, useAffinityOnboardingStatus as o, isGateAlwaysOpenPath as r, clearAffinitySnooze as t };
