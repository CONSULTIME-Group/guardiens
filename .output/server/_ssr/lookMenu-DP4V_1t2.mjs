//#region node_modules/.nitro/vite/services/ssr/assets/lookMenu-DP4V_1t2.js
var LOOK_MENU_TITLE = "Menu";
function buildLookMenu({ role, userId, outingsOpen, rewardsOpen, isAdmin }) {
	const owner = role === "owner";
	const entries = [owner ? {
		key: "annonces",
		label: "Mes annonces",
		sub: "Brouillons, annonces en ligne, gardes passées",
		to: "/sits",
		badgeKey: "sits"
	} : {
		key: "annonces",
		label: "Mes candidatures",
		sub: "Candidatures envoyées et gardes à venir",
		to: "/mes-candidatures",
		badgeKey: "sits"
	}, {
		key: "entraide",
		label: outingsOpen ? "Entraide et sorties" : "Entraide",
		sub: outingsOpen ? "Coups de main, sorties, questions du coin" : "Coups de main et questions du coin",
		to: "/petites-missions",
		badgeKey: "entraide"
	}];
	if (rewardsOpen) entries.push({
		key: "recompenses",
		label: "Centre de récompenses",
		sub: "Vos points, votre grade, votre collection",
		to: "/recompenses"
	});
	entries.push({
		key: "profil",
		label: "Mon profil",
		sub: "Profil, animaux, paramètres",
		children: [
			{
				to: owner ? "/owner-profile" : "/profile",
				label: "Modifier mon profil"
			},
			{
				to: owner ? `/gardiens/${userId}?tab=proprio` : `/gardiens/${userId}`,
				label: "Mon profil public"
			},
			{
				to: "/favoris",
				label: "Mes favoris"
			},
			{
				to: "/mes-avis",
				label: "Mes avis"
			},
			...owner ? [] : [{
				to: "/mon-abonnement",
				label: "Mon accès"
			}],
			{
				to: "/settings",
				label: "Paramètres"
			},
			{
				to: "/contact",
				label: "Aide et contact"
			},
			...isAdmin ? [{
				to: "/admin",
				label: "Espace admin"
			}] : [],
			{
				label: "Se déconnecter",
				action: "logout"
			}
		]
	}, {
		key: "lire",
		label: "À lire",
		sub: "Guides locaux, fiches races, conseils d'Alma, le journal",
		children: [
			{
				to: "/guides",
				label: "Guides locaux"
			},
			{
				to: "/races",
				label: "Fiches races"
			},
			{
				to: "/conseils",
				label: "Conseils d'Alma"
			},
			{
				to: "/actualites",
				label: "Le journal"
			}
		]
	}, {
		key: "assos",
		label: "Associations et projets",
		sub: "Associations du coin et chantiers participatifs",
		children: [{
			to: "/associations",
			label: "Associations"
		}, {
			to: "/projets",
			label: "Chantiers",
			beta: true
		}]
	});
	return entries;
}
/** Deuxième onglet de la barre du bas selon le rôle. */
function lookSecondTab(role) {
	return role === "owner" ? {
		to: "/search",
		label: "Gardiens"
	} : {
		to: "/search",
		label: "Annonces"
	};
}
/** Pastille du bouton Menu : ce qui attend dans le menu seulement (les messages ont leur onglet). */
function lookMenuBadge(badges) {
	return Math.max(0, badges.sits) + Math.max(0, badges.entraide);
}
//#endregion
export { lookSecondTab as i, buildLookMenu as n, lookMenuBadge as r, LOOK_MENU_TITLE as t };
