import { r as __exportAll } from "../_runtime.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sendTransactionalEmail-3Pp8_ch6.js
var sendTransactionalEmail_3Pp8_ch6_exports = /* @__PURE__ */ __exportAll({
	n: () => sendTransactionalEmail_exports,
	t: () => sendTransactionalEmail
});
var sendTransactionalEmail_exports = /* @__PURE__ */ __exportAll$1({ sendTransactionalEmail: () => sendTransactionalEmail });
/**
* Résout l'email d'un utilisateur via l'auth admin (côté client impossible) ou
* via la table `profiles` si une colonne email y est exposée. À défaut, on
* laisse l'edge function tenter de récupérer l'email côté serveur.
*
* Stratégie actuelle : on délègue à l'edge function en passant `recipientUserId`
* dans `templateData` et on s'attend à ce qu'elle résolve l'email côté serveur.
* Si `recipientEmail` est fourni explicitement, on l'utilise.
*/
async function sendTransactionalEmail(params) {
	const { templateName, recipientEmail, recipientUserId, idempotencyKey, templateData } = params;
	if (!recipientEmail && !recipientUserId) {
		logger.warn("[sendTransactionalEmail] missing recipient", {
			templateName,
			idempotencyKey
		});
		return {
			success: false,
			error: "missing_recipient"
		};
	}
	let email = recipientEmail;
	if (!email && recipientUserId) try {
		const { data, error } = await supabase.rpc("get_user_email_for_notification", { target_user_id: recipientUserId });
		if (!error && typeof data === "string" && data.length > 0) email = data;
	} catch (e) {}
	if (!email) {
		logger.warn("[sendTransactionalEmail] could not resolve recipient email", {
			templateName,
			recipientUserId,
			idempotencyKey
		});
		return {
			success: false,
			error: "email_not_resolved"
		};
	}
	try {
		const { error } = await supabase.functions.invoke("send-transactional-email", { body: {
			templateName,
			recipientEmail: email,
			idempotencyKey,
			templateData: templateData ?? {}
		} });
		if (error) {
			logger.error("[sendTransactionalEmail] invoke failed", {
				templateName,
				idempotencyKey,
				error: String(error)
			});
			return {
				success: false,
				error
			};
		}
		return { success: true };
	} catch (e) {
		logger.error("[sendTransactionalEmail] threw", {
			templateName,
			idempotencyKey,
			error: String(e)
		});
		return {
			success: false,
			error: e
		};
	}
}
//#endregion
export { sendTransactionalEmail_3Pp8_ch6_exports as n, sendTransactionalEmail as t };
