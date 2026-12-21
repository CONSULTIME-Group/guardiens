import { r as __exportAll } from "../_runtime.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/conversation-CF0uIE-S.js
var conversation_CF0uIE_S_exports = /* @__PURE__ */ __exportAll({
	a: () => startConversationAndNavigate,
	i: () => startConversation,
	n: () => conversation_exports,
	r: () => shouldPrefillDraft,
	t: () => buildFirstMessageDraft
});
/**
* Helper centralisé pour créer/récupérer une conversation de manière atomique.
* Utilise la RPC `get_or_create_conversation` (server-side) qui :
*  - bloque l'auto-discussion (owner = sitter)
*  - déduplique selon le contexte
*  - vérifie les permissions (ex: pitch spontané sur owner_pitch)
*
* URL standard : `/messages?c=<id>` (les anciens params restent supportés en lecture).
*/
var conversation_exports = /* @__PURE__ */ __exportAll$1({
	buildFirstMessageDraft: () => buildFirstMessageDraft,
	shouldPrefillDraft: () => shouldPrefillDraft,
	startConversation: () => startConversation,
	startConversationAndNavigate: () => startConversationAndNavigate
});
/**
* Crée ou récupère une conversation. NE crée PAS de message -
* c'est l'envoi du premier message qui marquera la conv comme "active".
*/
async function startConversation(opts) {
	try {
		const { data, error } = await supabase.rpc("get_or_create_conversation", {
			p_other_user_id: opts.otherUserId,
			p_context_type: opts.context,
			p_sit_id: opts.sitId ?? null,
			p_small_mission_id: opts.smallMissionId ?? null
		});
		if (error) {
			logger.error("startConversation rpc error", {
				error: error.message,
				opts
			});
			return {
				conversationId: null,
				error: error.message
			};
		}
		return { conversationId: data };
	} catch (err) {
		logger.error("startConversation exception", {
			err: String(err),
			opts
		});
		return {
			conversationId: null,
			error: String(err?.message ?? err)
		};
	}
}
/**
* Helper UI : démarre une conversation et navigue vers /messages?c=<id>.
* Affiche un toast d'erreur en cas de problème (notamment pitch refusé).
*/
async function startConversationAndNavigate(opts, navigate) {
	const { conversationId, error } = await startConversation(opts);
	if (!conversationId) {
		if (error?.includes("propositions spontanées")) toast.error("Ce membre ne reçoit pas de propositions spontanées. Consultez plutôt ses annonces.");
		else if (error?.includes("soi-même")) toast.error("Vous ne pouvez pas vous contacter vous-même.");
		else toast.error("Impossible d'ouvrir la conversation. Réessayez dans un instant.");
		return null;
	}
	navigate(`/messages?c=${conversationId}`);
	return conversationId;
}
/**
* Pré-remplit un brouillon de premier message selon le contexte.
* Sert à réduire la friction du 1er échange.
*/
function buildFirstMessageDraft(args) {
	const name = args.recipientFirstName?.trim() || "";
	const greet = name ? `Bonjour ${name},` : "Bonjour,";
	switch (args.context) {
		case "sit_application": return `${greet}\n\nJe suis intéressé(e) par votre garde${args.sitTitle ? ` « ${args.sitTitle} »` : ""}${args.sitDates ? ` du ${args.sitDates}` : ""}${args.city ? ` à ${args.city}` : ""}. Je serais ravi(e) d'échanger avec vous pour vous présenter mon profil.\n\nÀ très vite !`;
		case "sitter_inquiry": return `${greet}\n\nJ'aurai prochainement besoin d'un(e) gardien(ne)${args.city ? ` à ${args.city}` : ""}. Votre profil m'a beaucoup plu, seriez-vous disponible pour en discuter ?\n\nMerci d'avance.`;
		case "mission_help": return `${greet}\n\nJe peux vous aider pour${args.missionTitle ? ` « ${args.missionTitle} »` : " votre mission d'entraide"}${args.missionDate ? ` le ${args.missionDate}` : ""}. N'hésitez pas à me dire comment je peux être utile.`;
		case "helper_inquiry": return `${greet}\n\nJ'ai vu que vous étiez disponible pour donner un coup de main${args.city ? ` à ${args.city}` : ""}. J'aurais peut-être besoin de votre aide bientôt, pourrait-on en discuter ?\n\nMerci !`;
		case "owner_pitch": return `${greet}\n\nJe suis gardien(ne)${args.city ? ` à ${args.city}` : ""} et je vous contacte pour vous proposer mes services pour vos prochaines absences. N'hésitez pas à consulter mon profil.\n\nÀ bientôt !`;
	}
}
function shouldPrefillDraft(args) {
	const realMsgs = args.messages.filter((m) => !m.is_system);
	const inputIsEmpty = args.currentInput.trim() === "";
	if (realMsgs.length > 0) return {
		shouldPrefill: false,
		reason: "conversation_already_started"
	};
	if (!inputIsEmpty) return {
		shouldPrefill: false,
		reason: "input_not_empty"
	};
	return {
		shouldPrefill: true,
		reason: "empty_conversation_and_input"
	};
}
//#endregion
export { startConversationAndNavigate as a, startConversation as i, conversation_CF0uIE_S_exports as n, shouldPrefillDraft as r, buildFirstMessageDraft as t };
