import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { t as sendTransactionalEmail } from "./sendTransactionalEmail-3Pp8_ch6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/declineOpenApplications-CVAkckGl.js
/**
* Déclin groupé de candidatures ouvertes, utilisé par le filet de sécurité
* de la dépublication d'annonce (OwnerSitView).
*
* Doctrine d'envoi, décidée le 12/08/2026 :
* - un déclin groupé emprunte EXACTEMENT le même chemin qu'un déclin unitaire
*   (`sendTransactionalEmail`, template `application-declined`, clé
*   d'idempotence `app-declined-<application_id>`), pour que les plafonds de
*   fréquence et la file d'envoi existants s'appliquent sans exception ;
* - les candidats sont traités en série, jamais en rafale parallèle, avec une
*   micro-pause entre deux envois ;
* - un échec sur un candidat n'interrompt pas les suivants, il est compté ;
* - une candidature dont le statut a changé entre l'ouverture de la boîte de
*   dialogue et le clic est ignorée : ni message, ni email.
*
* Ce que fait réellement le système sans ce helper, vérifié le 12/08/2026 :
* le RPC `unpublish_sit` passe en `cancelled` toutes les candidatures
* `pending`, `viewed` et `discussing` de l'annonce, sans message ni email.
* La clôture automatique `close_orphan_applications` ne prend PAS le relais :
* elle ne balaie que les sits `cancelled`, `archived` ou `expired`, alors
* qu'une dépublication produit un `draft`. Ce helper est donc la seule
* occasion de notifier les candidats.
*/
/** Statuts considérés comme « candidature ouverte, sans réponse ». */
var OPEN_APPLICATION_STATUSES = [
	"pending",
	"viewed",
	"discussing"
];
/** Message type envoyé lors d'un déclin groupé à la dépublication. */
var BULK_DECLINE_MESSAGE = "Merci pour votre candidature ! Cette annonce n'est plus d'actualité, je la retire. N'hésitez pas à postuler à mes prochaines annonces.";
/** Variante pour un candidat avec qui des échanges ont déjà eu lieu. */
var BULK_DECLINE_MESSAGE_DISCUSSING = "Merci pour nos échanges. Cette annonce n'est plus d'actualité, je la retire. N'hésitez pas à postuler à mes prochaines annonces.";
/** Choisit le message type selon le statut de départ de la candidature. */
var pickBulkDeclineMessage = (status) => status === "discussing" ? BULK_DECLINE_MESSAGE_DISCUSSING : BULK_DECLINE_MESSAGE;
/** Message système déposé dans la conversation, identique au déclin unitaire. */
var DECLINE_SYSTEM_MESSAGE = "Votre candidature a été déclinée pour cette garde.";
/** Pause entre deux candidats, évite la rafale synchrone. */
var SEND_SPACING_MS = 150;
var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/**
* Étiquette lisible d'une candidature dans la boîte de dialogue.
* Fonction pure, testée isolément.
*/
var formatOpenApplicationLabel = (app, locale = "fr-FR") => {
	const name = app.first_name?.trim() || "Candidat";
	const date = new Date(app.created_at);
	if (Number.isNaN(date.getTime())) return name;
	return `${name}, candidature du ${new Intl.DateTimeFormat(locale, {
		day: "numeric",
		month: "long"
	}).format(date)}`;
};
/**
* Décline en série une liste de candidatures ouvertes.
* Ne lève jamais : renvoie le compte des succès, des échecs et des ignorés.
*/
async function declineOpenApplications(params) {
	const { applications, sitId, sitTitle, ownerId, message, spacingMs = SEND_SPACING_MS } = params;
	let declined = 0;
	let failed = 0;
	let skipped = 0;
	for (const app of applications) {
		try {
			const { data: updated, error } = await supabase.from("applications").update({ status: "rejected" }).eq("id", app.id).in("status", [...OPEN_APPLICATION_STATUSES]).select("id");
			if (error) throw error;
			if (!updated || updated.length === 0) {
				skipped += 1;
				if (spacingMs > 0) await wait(spacingMs);
				continue;
			}
			const body = (message ?? pickBulkDeclineMessage(app.status)).trim();
			const { data: conv } = await supabase.from("conversations").select("id").eq("sit_id", sitId).eq("sitter_id", app.sitter_id).maybeSingle();
			if (conv?.id) {
				await supabase.from("messages").insert({
					conversation_id: conv.id,
					sender_id: ownerId,
					content: DECLINE_SYSTEM_MESSAGE,
					is_system: true
				});
				if (body) await supabase.from("messages").insert({
					conversation_id: conv.id,
					sender_id: ownerId,
					content: body,
					is_system: false
				});
				await supabase.from("conversations").update({ updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", conv.id);
			}
			await sendTransactionalEmail({
				templateName: "application-declined",
				recipientUserId: app.sitter_id,
				idempotencyKey: `app-declined-${app.id}`,
				templateData: { sitTitle }
			});
			declined += 1;
		} catch (e) {
			failed += 1;
			logger.error("declineOpenApplications failed", {
				applicationId: app.id,
				error: String(e)
			});
		}
		if (spacingMs > 0) await wait(spacingMs);
	}
	return {
		declined,
		failed,
		skipped
	};
}
//#endregion
export { declineOpenApplications as n, formatOpenApplicationLabel as r, OPEN_APPLICATION_STATUSES as t };
