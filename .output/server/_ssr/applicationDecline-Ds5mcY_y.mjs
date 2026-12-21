import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as sendTransactionalEmail } from "./sendTransactionalEmail-3Pp8_ch6.mjs";
import { p as invalidateMyApplications } from "./dashboardShared-Bv48JA4P.mjs";
import { i as startConversation } from "./conversation-CF0uIE-S.mjs";
import { t as OPEN_APPLICATION_STATUSES } from "./declineOpenApplications-CVAkckGl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/applicationDecline-Ds5mcY_y.js
/**
* Lot L6 (09/11/2026, emprunt A-06 de l'arène v2) : décliner une candidature
* avec un mot aimable. Un seul chemin, partagé par la liste des candidatures
* de l'annonce (ApplicationsList) et la page d'une candidature
* (/candidatures/:id) : statut rejected, message système puis mot du
* propriétaire dans la conversation si elle existe, email application-declined.
*/
/** Mots proposés, affirmatifs ; le premier est choisi d'office, chacun reste modifiable. */
var KIND_DECLINE_MESSAGES = [
	"Merci beaucoup pour votre candidature et pour votre message. J'ai retenu un autre gardien pour cette garde. Au plaisir de vous croiser sur Guardiens !",
	"Merci pour votre proposition, elle m'a fait plaisir. Les dates collaient mieux avec un autre gardien cette fois-ci. Je garde votre profil en tête pour une prochaine garde.",
	"Merci d'avoir pensé à nous. J'ai choisi un gardien installé plus près de chez nous. Belle continuation sur Guardiens !"
];
var DECLINE_SYSTEM_MESSAGE = "Votre candidature a été déclinée pour cette garde.";
/**
* Décline la candidature ; lève une erreur si le statut n'a pas pu être écrit.
* Lot MSG2 : seule une candidature encore ouverte change ; un second appel
* (double clic, le 07/12/2026 : 3 puis 5 déclins de suite) ne renvoie ni
* message système, ni mot, ni email, et rend false.
*/
async function declineApplication(t) {
	const { data: updated, error } = await supabase.from("applications").update({ status: "rejected" }).eq("id", t.applicationId).in("status", [...OPEN_APPLICATION_STATUSES]).select("id");
	if (error) throw error;
	if (!updated || updated.length === 0) return false;
	const word = (t.message ?? "").trim().slice(0, 300);
	const { data: found } = await supabase.from("conversations").select("id").eq("sit_id", t.sitId).eq("sitter_id", t.sitterId).maybeSingle();
	let conv = found ?? null;
	if (!conv && word) {
		const { conversationId } = await startConversation({
			otherUserId: t.sitterId,
			context: "sit_application",
			sitId: t.sitId
		});
		conv = conversationId ? { id: conversationId } : null;
	}
	if (conv) {
		await supabase.from("messages").insert({
			conversation_id: conv.id,
			sender_id: t.ownerId,
			content: DECLINE_SYSTEM_MESSAGE,
			is_system: true
		});
		if (word) await supabase.from("messages").insert({
			conversation_id: conv.id,
			sender_id: t.ownerId,
			content: word,
			is_system: false
		});
		await supabase.from("conversations").update({ updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", conv.id);
	}
	invalidateMyApplications(t.ownerId);
	sendTransactionalEmail({
		templateName: "application-declined",
		recipientUserId: t.sitterId,
		idempotencyKey: `app-declined-${t.applicationId}`,
		templateData: { sitTitle: t.sitTitle }
	}).catch(() => {});
	return true;
}
//#endregion
export { declineApplication as n, KIND_DECLINE_MESSAGES as t };
