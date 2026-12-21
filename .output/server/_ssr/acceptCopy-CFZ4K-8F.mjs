import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { i as fetchMyProfile, m as useAuth, r as fetchMyOwnerProfile } from "./AuthContext-DiC29hUm.mjs";
import { n as buildAccordDeGardeData, r as fetchAccordHouseGuide } from "./accordDeGarde-P6yU1DaG.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as parseISO } from "../_libs/date-fns31.mjs";
import { n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { r as reportError } from "./errorLogger-Da5MGSie.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { t as sendTransactionalEmail } from "./sendTransactionalEmail-3Pp8_ch6.mjs";
import { t as toast } from "./use-toast-KrvZ-dr_.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as LazyAccordDeGarde } from "./LazyAccordDeGarde-BYQz-cnS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/acceptCopy-CFZ4K-8F.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Acceptation d'une candidature de garde : chemin UNIQUE pour tout le front.
*
* Utilisé par ApplicationsList (onglet Candidatures), ConversationHeader
* (messagerie) et la fenêtre de retrait d'annonce (OwnerSitView, motif
* « via la plateforme »). Le trigger `enforce_application_status_transitions`
* refuse tout UPDATE direct vers `accepted` hors de la RPC `accept_application`
* (erreur `must_use_accept_rpc`) : aucun autre chemin n'est admis.
*
* Enchaînement, identique à l'historique d'ApplicationsList :
* 1. RPC atomique `accept_application` (candidature acceptée, autres
*    candidatures ouvertes déclinées, annonce en `confirmed`) ;
* 2. message système au gardien retenu (la notification `sit_confirmed` vient
*    du trigger notify_sit_confirmed) ;
* 3. emails `application-accepted` (gardien) et `sit-confirmed` (propriétaire) ;
* 4. message système et email `application-declined` pour chaque candidat
*    décliné automatiquement ;
* 5. ouverture de l'accord de garde `AccordDeGarde` (role="proprio").
*/
/** Message lisible pour une erreur de la RPC. Fonction pure, testée. */
function acceptErrorMessage(raw) {
	const msg = String(raw ?? "");
	if (msg.includes("sit_not_open")) return "Cette garde est déjà confirmée ou close.";
	if (msg.includes("application_not_pending")) return "Cette candidature a déjà reçu une réponse. Rechargez la page pour voir son état actuel.";
	if (msg.includes("not_owner")) return "Action réservée au propriétaire de l'annonce.";
	if (msg.includes("application_not_found")) return "Cette candidature est introuvable, elle a peut-être été retirée.";
	if (msg.includes("not_authenticated")) return "Votre session a expiré. Reconnectez-vous puis réessayez.";
	return "La confirmation n'a pas abouti. Réessayez dans un instant, notre équipe est prévenue.";
}
var fmt = (d, pattern) => {
	if (!d) return "";
	try {
		return format(parseISO(d), pattern, { locale: fr });
	} catch {
		return d;
	}
};
/** Lot REJ1 : « Karine a choisi une autre personne pour « … ». Merci pour votre candidature. » */
function otherChosenMessage(ownerFirstName, sitTitle) {
	return `${(ownerFirstName ?? "").trim() || "Le propriétaire"} a choisi une autre personne pour « ${(sitTitle ?? "").trim() || "sa garde"} ». Merci pour votre candidature.`;
}
function useAcceptApplication(options = {}) {
	const { user } = useAuth();
	const [accepting, setAccepting] = (0, import_react.useState)(false);
	const [accordData, setAccordData] = (0, import_react.useState)(null);
	const [accordSitId, setAccordSitId] = (0, import_react.useState)(null);
	const acceptApplication = (0, import_react.useCallback)(async (target) => {
		if (accepting || !user) return false;
		setAccepting(true);
		const { applicationId, sitId, sitterId } = target;
		const sitterName = publicFirstName(target.sitterFirstName ?? "") || "Ce gardien";
		try {
			const { data: rpcData, error: rpcError } = await supabase.rpc("accept_application", { p_application_id: applicationId });
			if (rpcError) {
				logger.error("accept_application rpc failed", {
					error: rpcError.message,
					applicationId,
					sitId
				});
				reportError(rpcError, {
					component: "useAcceptApplication",
					application_id: applicationId,
					sit_id: sitId
				});
				trackEvent("application_accept_failed", { metadata: {
					reason: rpcError.message,
					application_id: applicationId,
					sit_id: sitId
				} });
				toast({
					title: "Impossible d'accepter la candidature",
					description: acceptErrorMessage(rpcError.message),
					variant: "destructive"
				});
				return false;
			}
			const result = rpcData ?? {};
			const autoRejectedIds = Array.isArray(result.auto_rejected_sitter_ids) ? result.auto_rejected_sitter_ids.filter((id) => typeof id === "string") : [];
			trackEvent("application_accepted", { metadata: {
				application_id: applicationId,
				sit_id: result.sit_id ?? sitId
			} });
			trackEvent("sit_confirmed", { metadata: {
				sit_id: result.sit_id ?? sitId,
				auto_rejected_count: result.auto_rejected_count ?? 0
			} });
			const { data: sitFull } = await supabase.from("sits").select("id, title, start_date, end_date, city, property_id, properties(pets(name, species, breed))").eq("id", sitId).maybeSingle();
			const { data: proprio } = await fetchMyProfile(user.id);
			const sitTitle = sitFull?.title ?? "";
			const petsRaw = Array.isArray(sitFull?.properties?.pets) ? sitFull.properties.pets : [];
			const petNames = petsRaw.map((p) => p.name).filter(Boolean);
			const startLong = fmt(sitFull?.start_date, "d MMMM yyyy");
			const endLong = fmt(sitFull?.end_date, "d MMMM yyyy");
			const ownerFirst = publicFirstName(proprio?.first_name ?? "");
			const confirmMsg = `La garde est confirmée. Vous avez été choisi(e) pour ${petNames.length > 0 ? `garder ${petNames.join(", ")}` : "cette garde"}${startLong && endLong ? ` du ${startLong} au ${endLong}` : ""}.`;
			const { data: acceptedConv } = await supabase.from("conversations").select("id").eq("sit_id", sitId).eq("sitter_id", sitterId).maybeSingle();
			if (acceptedConv) {
				await supabase.from("messages").insert({
					conversation_id: acceptedConv.id,
					sender_id: user.id,
					content: confirmMsg,
					is_system: true
				});
				await supabase.from("conversations").update({ updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", acceptedConv.id);
			}
			sendTransactionalEmail({
				templateName: "application-accepted",
				recipientUserId: sitterId,
				idempotencyKey: `app-accepted-${applicationId}`,
				templateData: {
					sitTitle,
					ownerFirstName: ownerFirst
				}
			}).catch(() => {});
			sendTransactionalEmail({
				templateName: "sit-confirmed",
				recipientUserId: user.id,
				idempotencyKey: `sit-confirmed-${sitId}`,
				templateData: {
					sitTitle,
					sitterFirstName: publicFirstName(target.sitterFirstName ?? ""),
					startDate: startLong,
					endDate: endLong,
					petNames: petNames.join(", "),
					sitId
				}
			}).catch(() => {});
			for (const rejectedSitterId of autoRejectedIds) {
				const { data: rejConv } = await supabase.from("conversations").select("id").eq("sit_id", sitId).eq("sitter_id", rejectedSitterId).maybeSingle();
				if (rejConv) {
					await supabase.from("messages").insert({
						conversation_id: rejConv.id,
						sender_id: user.id,
						content: otherChosenMessage(ownerFirst, sitTitle),
						is_system: true
					});
					await supabase.from("conversations").update({ updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", rejConv.id);
				}
				sendTransactionalEmail({
					templateName: "application-declined",
					recipientUserId: rejectedSitterId,
					idempotencyKey: `app-declined-auto-${sitId}-${rejectedSitterId}`,
					templateData: {
						sitTitle,
						declineReason: "other_chosen"
					}
				}).catch(() => {});
			}
			setAccordSitId(sitId);
			const [accordGuide, ownerRulesRes] = await Promise.all([fetchAccordHouseGuide(supabase, sitFull?.property_id), fetchMyOwnerProfile(user.id).catch(() => ({ data: null }))]);
			setAccordData(buildAccordDeGardeData({
				sitId,
				dateDebut: startLong,
				dateFin: endLong,
				adresse: sitFull?.city || proprio?.city || "",
				ownerFirstName: ownerFirst,
				sitterFirstName: publicFirstName(target.sitterFirstName ?? ""),
				pets: petsRaw,
				guide: accordGuide,
				ownerRules: ownerRulesRes?.data ?? null
			}));
			toast({
				title: "Garde confirmée !",
				description: `${sitterName} a été choisi(e) pour cette garde.`
			});
			options.onAccepted?.(sitId);
			return true;
		} catch (error) {
			logger.error("acceptApplication error", {
				error: String(error),
				applicationId,
				sitId
			});
			reportError(error, {
				component: "useAcceptApplication",
				application_id: applicationId,
				sit_id: sitId
			});
			trackEvent("application_accept_failed", { metadata: {
				reason: String(error?.message ?? error),
				application_id: applicationId
			} });
			toast({
				title: "Impossible d'accepter la candidature",
				description: acceptErrorMessage(String(error?.message ?? error)),
				variant: "destructive"
			});
			return false;
		} finally {
			setAccepting(false);
		}
	}, [
		accepting,
		user,
		options
	]);
	const closeAccord = (0, import_react.useCallback)(() => {
		trackEvent("accord_dialog_closed_unsigned", { metadata: {
			sit_id: accordSitId,
			role: "proprio"
		} });
		setAccordData(null);
		options.onAccordClosed?.();
	}, [accordSitId, options]);
	return {
		acceptApplication,
		accepting,
		accordDialog: accordData ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: true,
			onOpenChange: (o) => {
				if (!o) closeAccord();
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-w-2xl p-0 overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "sr-only",
					children: "Accord de garde"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyAccordDeGarde, {
					garde: accordData,
					role: "proprio",
					onClose: closeAccord
				})]
			})
		}) : null
	};
}
/**
* Lot REJ1 (16/12/2026, « Faudrait par contre informer le proprio qu'une fois
* qu'il sélectionne quelqu'un les autres sont informés qu'il a fait un choix »,
* Jérémie) : ce que le propriétaire lit avant de choisir un gardien, partout où
* il peut le faire (conversation, liste des candidatures, fiche d'une
* candidature, « J'ai trouvé un gardien via la plateforme »).
*/
/** « Un message préviendra Eliane et Roselyne que vous avez choisi une autre personne. » */
function otherCandidatesNotice(names) {
	const list = (names ?? []).map((n) => n.trim()).filter(Boolean);
	if (list.length === 0) return "Un message préviendra les autres candidats que vous avez choisi une autre personne.";
	return `Un message préviendra ${list.length === 1 ? list[0] : `${list.slice(0, -1).join(", ")} et ${list[list.length - 1]}`} que vous avez choisi une autre personne.`;
}
/** Lot ANNUL2 : le retour arrière d'une heure, depuis la conversation. */
var ACCEPT_UNDO_LINE = "Vous pourrez revenir sur ce choix pendant une heure, depuis la conversation.";
//#endregion
export { otherCandidatesNotice as n, useAcceptApplication as r, ACCEPT_UNDO_LINE as t };
