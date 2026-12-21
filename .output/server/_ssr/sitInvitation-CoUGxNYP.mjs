import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sitInvitation-CoUGxNYP.js
/**
* Lot INV1 (30/11/2026) : l'invitation à candidater vue par le gardien invité.
*
* Une invitation publique (sit_invitations.kind = 'invite') n'ouvre aucune
* conversation. Le gardien invité lit un bandeau sur la fiche de la garde
* (InvitationBanner) : « Postuler » reste le bouton plein de la page, et
* « Indisponible à ces dates » envoie son mot au propriétaire par
* respond_sit_invitation (migration 0192), qui l'écrit dans la conversation
* de la garde et passe l'invitation à declined.
*
* Les propositions privées (kind = 'private', /propositions/:id) gardent leur
* propre parcours (src/lib/sitProposal.ts).
*/
/** Libellé du geste, affirmatif (règle éditoriale : jamais de tournure négative). */
var DECLINE_LABEL = "Indisponible à ces dates";
var rpc = supabase.rpc.bind(supabase);
/** L'invitation publique du membre connecté sur cette garde, ou null. */
async function fetchMySitInvitation(sitId, userId) {
	const { data, error } = await supabase.from("sit_invitations").select("id, owner_id, message, status, created_at, viewed_at, responded_at").eq("sit_id", sitId).eq("sitter_id", userId).eq("kind", "invite").maybeSingle();
	if (error || !data) return null;
	return data;
}
/** Première lecture de la fiche par le gardien invité : l'invitation passe à « vue ». */
async function markSitInvitationViewed(invitationId) {
	const viewedAt = (/* @__PURE__ */ new Date()).toISOString();
	const { error } = await supabase.from("sit_invitations").update({
		status: "viewed",
		viewed_at: viewedAt
	}).eq("id", invitationId).eq("status", "sent");
	return error ? null : viewedAt;
}
async function respondSitInvitation(invitationId, message) {
	const { data, error } = await rpc("respond_sit_invitation", {
		p_invitation_id: invitationId,
		p_message: message.trim() || null
	});
	if (error) throw error;
	return data;
}
/** Le bandeau s'affiche tant que l'invitation est ouverte, ou juste déclinée. */
function invitationBannerState(invitation, opts) {
	if (!invitation || opts.hasApplied || opts.sitStatus !== "published") return null;
	if (invitation.status === "sent" || invitation.status === "viewed") return "open";
	if (invitation.status === "declined") return "declined";
	return null;
}
/**
* Message de l'invitation lu dans le bandeau : une seule ligne de texte, sans
* la formule d'appel du modèle (« Bonjour Catherine, »), déjà dite par le titre.
*/
function invitationQuote(message) {
	return (message ?? "").replace(/\s+/g, " ").trim().replace(/^(bonjour|bonsoir|hello|salut|coucou)\b[^,.!?]{0,40}[,.!]\s*/i, "").trim();
}
/** Mot proposé dans la fenêtre, modifiable. Même texte que le repli serveur. */
function defaultDeclineMessage(ownerFirstName) {
	const name = (ownerFirstName ?? "").trim();
	return `Bonjour${name ? ` ${name}` : ""}, merci pour votre invitation. Ces dates tombent mal pour moi, au plaisir pour une prochaine garde.`;
}
/** Motif d'un échec, sans donnée personnelle (120 signes au plus). */
function invitationFailureReason(error) {
	return String(error?.message ?? error ?? "unknown").replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, "<id>").replace(/\s+/g, " ").trim().slice(0, 120);
}
function invitationErrorMessage(error) {
	const msg = String(error?.message ?? error ?? "");
	if (msg.includes("invitation_closed")) return "Cette invitation est close : la garde a trouvé son gardien ou a été retirée.";
	if (msg.includes("invitation_not_found")) return "Cette invitation est introuvable.";
	return "L'envoi a échoué. Réessayez dans un instant.";
}
/** « aujourd'hui », « hier » ou « le 28 novembre », jour de Paris. */
function respondedDayLabel(iso, now = /* @__PURE__ */ new Date()) {
	if (!iso) return "";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	const day = (x) => new Intl.DateTimeFormat("fr-CA", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(x);
	if (day(d) === day(now)) return "aujourd'hui";
	if (day(d) === day(/* @__PURE__ */ new Date(now.getTime() - 864e5))) return "hier";
	return `le ${new Intl.DateTimeFormat("fr-FR", {
		timeZone: "Europe/Paris",
		day: "numeric",
		month: "long"
	}).format(d)}`;
}
//#endregion
export { invitationErrorMessage as a, markSitInvitationViewed as c, invitationBannerState as i, respondSitInvitation as l, defaultDeclineMessage as n, invitationFailureReason as o, fetchMySitInvitation as r, invitationQuote as s, DECLINE_LABEL as t, respondedDayLabel as u };
