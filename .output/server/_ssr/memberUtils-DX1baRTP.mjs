import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/memberUtils-DX1baRTP.js
/**
* Affichage d'un membre dont le compte a été effacé.
*
* L'effacement anonymise la ligne profiles au lieu de la détruire : les avis
* et les messages restent rattachés, mais aucune donnée personnelle ne subsiste.
* Un membre supprimé s'affiche donc sous un nom neutre, sans photo et sans lien
* vers une fiche publique.
*/
var DELETED_MEMBER_NAME = "Membre supprimé";
function isDeletedMember(member) {
	if (!member) return false;
	if (member.is_deleted) return true;
	if (member.account_status === "deleted") return true;
	return member.first_name === DELETED_MEMBER_NAME;
}
/** Nom affichable, jamais vide. */
function getMemberDisplayName(member, fallback = "Membre") {
	if (!member) return fallback;
	if (isDeletedMember(member)) return DELETED_MEMBER_NAME;
	return member.first_name?.trim() || fallback;
}
/**
* Prénom affichable sur une surface publique, jamais vide.
* Conserve les prénoms composés et retire un nom de famille uniquement quand
* sa casse ou ses initiales permettent de le distinguer. Un membre supprimé
* garde son nom neutre.
*/
function getMemberPublicFirstName(member, fallback = "Membre") {
	if (!member) return fallback;
	if (isDeletedMember(member)) return DELETED_MEMBER_NAME;
	return publicFirstName(member.first_name) || fallback;
}
/** Photo affichable, nulle pour un membre supprimé. */
function getMemberAvatarUrl(member) {
	if (!member || isDeletedMember(member)) return null;
	return member.avatar_url || null;
}
/** Initiale de repli pour l'avatar neutre. */
function getMemberInitial(member, fallback = "?") {
	if (isDeletedMember(member)) return "?";
	const name = member?.first_name?.trim();
	return name ? name.charAt(0).toUpperCase() : fallback;
}
/** Un membre supprimé n'a plus de fiche publique : aucun lien ne doit pointer vers lui. */
function isMemberLinkable(member) {
	return !isDeletedMember(member);
}
//#endregion
export { getMemberPublicFirstName as a, getMemberInitial as i, getMemberAvatarUrl as n, isMemberLinkable as o, getMemberDisplayName as r, DELETED_MEMBER_NAME as t };
