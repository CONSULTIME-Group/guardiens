import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Compass } from "../_libs/lucide-react49.mjs";
import { n as Hammer, t as Newspaper } from "../_libs/lucide-react76.mjs";
import { t as Handshake } from "../_libs/lucide-react78.mjs";
import { t as HeartHandshake } from "../_libs/lucide-react80.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as KeyRound } from "../_libs/lucide-react93.mjs";
import { t as MessageCircle } from "../_libs/lucide-react112.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/navModel-nOXgjbDG.js
/**
* @param role rôle actif effectif (owner ou sitter, jamais both)
* @param sitterSearchLocked vrai quand un gardien sans accès premium doit
*   voir la recherche derrière le verrou. Même règle que la barre latérale
*   historique, désormais appliquée aussi à la feuille mobile.
*/
/** Lot SORT2 : la rubrique s'appelle « Entraide & sorties » quand les sorties sont ouvertes. */
var ENTRAIDE_NAV_LABEL = "Entraide";
var ENTRAIDE_SORTIES_NAV_LABEL = "Entraide & sorties";
var entraideNavLabel = (outingsOpen) => outingsOpen ? ENTRAIDE_SORTIES_NAV_LABEL : ENTRAIDE_NAV_LABEL;
/** Lot CLE9 : entrée « Mes récompenses » de Mon espace, drapeau keys_enabled ouvert (ou admin). */
var REWARDS_NAV_LABEL = "Centre de récompenses";
var buildNavGroups = (role, sitterSearchLocked, outingsOpen = false, rewardsOpen = false) => [
	{
		id: "espace",
		label: "Mon espace",
		entries: [
			{
				to: "/dashboard",
				icon: House,
				label: "Accueil"
			},
			role === "owner" ? {
				to: "/sits",
				icon: Calendar,
				label: "Mes annonces",
				badgeKey: "sits"
			} : {
				to: "/mes-candidatures",
				icon: Calendar,
				label: "Mes candidatures",
				badgeKey: "sits"
			},
			{
				to: "/messages",
				icon: MessageCircle,
				label: "Messages",
				badgeKey: "messages"
			},
			{
				to: "/petites-missions",
				icon: Handshake,
				label: entraideNavLabel(outingsOpen),
				badgeKey: "entraide"
			},
			...rewardsOpen ? [{
				to: "/recompenses",
				icon: KeyRound,
				label: REWARDS_NAV_LABEL
			}] : []
		]
	},
	{
		id: "trouver",
		label: "Trouver",
		entries: [
			{
				to: "/search",
				icon: Search,
				label: role === "owner" ? "Recherche gardiens" : "Recherche",
				...role === "sitter" && sitterSearchLocked ? { premiumLock: "la recherche d'annonces" } : {}
			},
			{
				to: "/associations",
				icon: HeartHandshake,
				label: "Associations"
			},
			{
				to: "/projets",
				icon: Hammer,
				label: "Chantiers",
				beta: true
			}
		]
	},
	{
		id: "apprendre",
		label: "Apprendre",
		entries: [
			{
				to: "/races",
				icon: PawPrint,
				label: "Fiches races"
			},
			{
				to: "/guides",
				icon: Compass,
				label: "Guides locaux"
			},
			{
				to: "/conseils",
				icon: Sparkles,
				label: "Conseils d'Alma"
			},
			{
				to: "/actualites",
				icon: Newspaper,
				label: "Le journal"
			}
		]
	}
];
var flattenNavGroups = (groups) => groups.flatMap((g) => g.entries);
var entryBadge = (entry, badges) => entry.badgeKey ? Math.max(0, badges[entry.badgeKey]) : 0;
/**
* Pastille du bouton « Plus » mobile : exactement la somme des pastilles
* visibles dans la feuille, sans doublon. Avant ce correctif, un gardien
* additionnait sitterActionCount et sitsBadge, deux noms pour la même valeur,
* et la pastille affichait le double.
*/
var sheetBadge = (badges) => Math.max(0, badges.sits) + Math.max(0, badges.messages) + Math.max(0, badges.entraide);
/**
* Choix de comptage documenté : un même message non lu ne doit jamais
* alimenter deux pastilles. La pastille Entraide compte les non lus des
* conversations de petites missions ; la pastille Messages compte tout le
* reste (total moins les missions).
*/
var messagesUnreadExclusive = (totalUnread, missionUnread) => Math.max(0, totalUnread - Math.max(0, missionUnread));
//#endregion
export { sheetBadge as a, messagesUnreadExclusive as i, entryBadge as n, flattenNavGroups as r, buildNavGroups as t };
