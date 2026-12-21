import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { i as useKeysEnabled } from "./useKeysGrades-Bz7u7-47.mjs";
import { c as gradeDef } from "./keysGrades-guDFvJqy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/keysTour-67nzxZpY.js
/**
* Lot CLE7 : accueil de « Les clés » (keys_my_welcome, keys_mark_welcome_seen).
* Drapeau keys_enabled ouvert, ou compte admin pour la semaine équipe.
*/
var db = supabase;
function useKeysWelcome() {
	const { user } = useAuth();
	const { enabled } = useKeysEnabled();
	const qc = useQueryClient();
	const key = ["keys-welcome", user?.id];
	const query = useQuery({
		queryKey: key,
		enabled: enabled && !!user?.id,
		staleTime: 6e5,
		refetchOnWindowFocus: false,
		queryFn: async () => {
			const { data, error } = await db.rpc("keys_my_welcome");
			if (error || !data || typeof data !== "object") return null;
			return data;
		}
	});
	const markSeen = useMutation({
		mutationFn: async () => {
			const { error } = await db.rpc("keys_mark_welcome_seen");
			if (error) throw error;
		},
		onMutate: () => {
			qc.setQueryData(key, (d) => d ? {
				...d,
				seen_at: d.seen_at ?? (/* @__PURE__ */ new Date()).toISOString()
			} : d);
		}
	});
	return {
		data: enabled ? query.data ?? null : null,
		markSeen: () => markSeen.mutate()
	};
}
/**
* Lot CLE7 (10/12/2026, maquette « Lancement des clés » validée par
* Jérémie, « ok go ») : écrans d'accueil et grade de départ.
* Textes repris du document claude/jardin/textes-les-cles-08-decembre-2026.md
* (section 6), resserrés après le retour « trop de texte » du 09/12.
*/
/**
* Lot LANC1 (13/12/2026, maquette « Lancement du 13/12 », « Ok go » de
* Jérémie) : la feuille devient la fenêtre d'annonce, montrée une fois après
* la connexion sur n'importe quelle page, et ouvre la visite d'Alma.
*/
var WELCOME_EYEBROW = "Nouveau sur Guardiens";
var WELCOME_CTA = "Faire la visite avec Alma";
var LAUNCH_LEAD = "Un grade à côté de votre prénom, une collection à vous, des gestes proposés chaque semaine près de chez vous.";
/** « Martine, vos gestes ont maintenant leurs clés ». */
function launchTitle(firstName) {
	return firstName ? `${firstName}, vos gestes ont maintenant leurs clés` : "Vos gestes ont maintenant leurs clés";
}
/**
* Le point de départ du membre : « Vous partez de Nouvelle tête avec 60 points.
* Un geste confirmé, et vous devenez Visage connu. » ; au-delà du grade 1,
* le grade, les points et ce qui manque pour la clé suivante.
*/
function launchStartLine(level, points, next) {
	const lv = Math.max(1, Math.min(6, level || 1));
	const name = gradeDef(lv).name;
	const pts = points > 0 ? ` avec ${points.toLocaleString("fr-FR")} point${points > 1 ? "s" : ""}` : "";
	if (lv <= 1) return `Vous partez de ${name}${pts}. Un geste confirmé, et vous devenez Visage connu.`;
	return `Vous partez de ${name}${pts}.${next ? ` ${next.charAt(0).toUpperCase()}${next.slice(1)}${/[.!]$/.test(next) ? "" : "."}` : ""}`;
}
var n = (count, one, many) => count > 1 ? `vos ${count} ${many}` : `votre ${one}`;
/** Ce qui a compté, dans l'ordre : gardes, coups de main, sorties, annonces, profil, identité. Deux au plus. */
function startReasons(d) {
	const parts = [];
	if (d.gardes > 0) parts.push(n(d.gardes, "garde", "gardes"));
	if (d.coups_de_main > 0) parts.push(n(d.coups_de_main, "coup de main", "coups de main"));
	if (d.sorties > 0) parts.push(n(d.sorties, "sortie", "sorties"));
	if (d.annonces > 0) parts.push(n(d.annonces, "annonce", "annonces"));
	if (d.profil) parts.push("votre profil complet");
	if (d.identite) parts.push("votre identité vérifiée");
	return parts.slice(0, 2);
}
/** « Grâce à vos 2 gardes et votre profil complet. », ou null sans historique. */
function startBecause(d) {
	const parts = startReasons(d);
	if (parts.length === 0) return null;
	return `Grâce à ${parts.join(" et ")}.`;
}
function startCardVisible(d, now = /* @__PURE__ */ new Date()) {
	if (!d?.seen_at) return false;
	const seen = new Date(d.seen_at).getTime();
	return Number.isFinite(seen) && now.getTime() - seen < 6048e5;
}
/**
* Lot LANC1 (13/12/2026, maquettes « Lancement du 13/12 » du canevas
* https://claude.ai/artifact/HPTAbXTZHBwaj1A5VYftdR, « Ok go » de Jérémie) :
* visite guidée du centre de récompenses, commentée par Alma.
* Une étape dont le bloc est absent se saute toute seule.
*/
var TOUR_PARAM = "visite";
var TOUR_HREF = `/recompenses?${TOUR_PARAM}=1`;
var FIRST_GESTURE = {
	key: "premier-geste",
	targets: ["[data-testid=\"first-gesture\"]"],
	title: "Votre premier geste confirmé",
	text: "Le chemin le plus court vers votre première clé, choisi pour vous. Un geste confirmé, et vous devenez Visage connu."
};
var NEXT_KEY = {
	key: "cle-suivante",
	targets: ["[data-testid=\"grade-criteria\"]"],
	title: "Ce qui vous manque pour la clé suivante",
	text: "Des points et des gestes confirmés. Chaque ligne se remplit au fil de vos gardes, coups de main, sorties et balades."
};
/** Les sept étapes, dans l'ordre de la page. Au grade 1, l'étape 2 regarde le premier geste. */
function tourSteps(level) {
	return [
		{
			key: "grade",
			targets: ["[data-tour=\"grade\"]", "[data-testid=\"grade-card\"]"],
			title: "Votre grade",
			text: "Il s'affiche à côté de votre prénom : sur votre profil, vos annonces et vos candidatures. Il monte avec vos points et vos gestes confirmés."
		},
		(level || 1) <= 1 ? FIRST_GESTURE : NEXT_KEY,
		{
			key: "semaine",
			targets: ["[data-testid=\"carnet-week\"]", "[data-testid=\"rewards-week\"]"],
			title: "Cette semaine",
			text: "Chaque lundi, des gestes choisis près de chez vous, avec leurs points. Un bouton, et vous y êtes."
		},
		{
			key: "coin",
			targets: ["[data-testid=\"carnet-coin\"]"],
			title: "Le défi du coin",
			text: "Un objectif à plusieurs, à 15 km autour de vous. Quand le coin l'atteint, chaque participant reçoit 20 points et le timbre de la saison."
		},
		{
			key: "collection",
			targets: ["[data-tour=\"collection\"]", "[data-testid=\"rewards-album\"]"],
			title: "Votre collection",
			text: "Chaque animal gardé, chaque commune, chaque première fois. Votre collection se remplit toute seule, au fil de vos gestes."
		},
		{
			key: "trousseau",
			targets: ["[data-testid=\"trousseau\"]"],
			title: "Le trousseau",
			text: "Les six clés, de Nouvelle tête à Maire de cœur, et ce que chacune demande. La vôtre est surlignée."
		},
		{
			key: "recompenses",
			targets: ["[data-testid=\"rewards-soon\"]"],
			title: "De vraies récompenses arrivent",
			text: "Nous préparons des récompenses pour les membres engagés. Vos points comptent dès aujourd'hui."
		}
	];
}
/** Garde les étapes dont la cible existe dans la page. */
function presentSteps(steps, has) {
	const out = [];
	for (const s of steps) {
		const target = s.targets.find((t) => has(t));
		if (target) out.push({
			...s,
			target
		});
	}
	return out;
}
var TOUR_EYEBROW = (i, n) => `Alma vous fait visiter · ${i} sur ${n}`;
var TOUR_NEXT = "Suivant";
var TOUR_DONE = "Terminer";
var TOUR_SKIP = "Passer la visite";
var TOUR_END_TITLE = "Vous savez tout";
var TOUR_END_TEXT = "Votre centre de récompenses vous attend dans le menu, près de votre photo. La visite se relance depuis le haut de la page.";
var TOUR_END_STAY = "Rester sur la page";
var TOUR_RELAUNCH = "Revoir la visite avec Alma";
/** Bouton de fin : au grade 1, le premier geste ; ensuite, la semaine. */
function tourEndAction(level) {
	return (level || 1) <= 1 ? {
		label: "Choisir mon premier geste",
		target: "[data-testid=\"first-gesture\"]"
	} : {
		label: "Voir les gestes de la semaine",
		target: "[data-testid=\"rewards-week\"]"
	};
}
/**
* Zone éclairée : la cible, rognée pour laisser la place à la bulle.
* Au téléphone la bulle occupe le bas de l'écran.
*/
function spotlightRect(r, vw, vh, bubbleH, mobile) {
	const pad = 6;
	const top = Math.max(8, r.top - pad);
	const left = Math.max(4, r.left - pad);
	const width = Math.min(vw - left - 4, r.width + 12);
	const floor = mobile ? vh - bubbleH - 12 : vh - 8;
	return {
		top,
		left,
		width,
		height: Math.max(40, Math.min(r.height + 12, floor - top))
	};
}
/** Place de la bulle à l'ordinateur : sous la zone si la place suffit, au-dessus sinon, sinon à droite. */
function bubblePlacement(s, vw, vh, bw, bh) {
	const left = Math.min(Math.max(16, s.left + 24), vw - bw - 16);
	if (s.top + s.height + 16 + bh <= vh - 8) return {
		top: s.top + s.height + 16,
		left,
		side: "below"
	};
	if (s.top - 16 - bh >= 8) return {
		top: s.top - 16 - bh,
		left,
		side: "above"
	};
	return {
		top: Math.max(8, vh - bh - 24),
		left: Math.max(16, vw - bw - 32),
		side: "inside"
	};
}
//#endregion
export { useKeysWelcome as C, tourSteps as S, presentSteps as _, TOUR_END_TITLE as a, startCardVisible as b, TOUR_NEXT as c, TOUR_SKIP as d, WELCOME_CTA as f, launchTitle as g, launchStartLine as h, TOUR_END_TEXT as i, TOUR_PARAM as l, bubblePlacement as m, TOUR_DONE as n, TOUR_EYEBROW as o, WELCOME_EYEBROW as p, TOUR_END_STAY as r, TOUR_HREF as s, LAUNCH_LEAD as t, TOUR_RELAUNCH as u, spotlightRect as v, tourEndAction as x, startBecause as y };
