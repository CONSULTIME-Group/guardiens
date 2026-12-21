import { r as __exportAll } from "../_runtime.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
import { a as automatedRuleStatement, t as HUMAN_REVIEW_SENTENCE } from "./moderation-rules-BAypOQOm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/moderation-9YaRgA8i.js
var moderation_9YaRgA8i_exports = /* @__PURE__ */ __exportAll({
	a: () => moderation_exports,
	i: () => moderateContent,
	n: () => automatedRetentionNotice,
	r: () => describeRetainedText,
	t: () => RETENTION_TITLE
});
var moderation_exports = /* @__PURE__ */ __exportAll$1({
	HUMAN_REVIEW_SENTENCE: () => HUMAN_REVIEW_SENTENCE,
	MODERATION_CLIENT_TIMEOUT_MS: () => MODERATION_CLIENT_TIMEOUT_MS,
	RETENTION_TITLE: () => RETENTION_TITLE,
	automatedRetentionNotice: () => automatedRetentionNotice,
	describeRetainedText: () => describeRetainedText,
	moderateContent: () => moderateContent
});
/**
* Lot ERR1 : délai d'attente côté site. Au-delà, le texte passe (même règle
* qu'une IA indisponible) ; le serveur borne aussi son appel IA à 12 s.
*/
var MODERATION_CLIENT_TIMEOUT_MS = 2e4;
var MODERATION_TIMEOUT = Symbol("moderation-timeout");
async function moderateContent(contentType, text, timeoutMs = MODERATION_CLIENT_TIMEOUT_MS) {
	let timer;
	try {
		const call = supabase.functions.invoke("moderate-content", { body: {
			content_type: contentType,
			text
		} });
		const timeout = new Promise((resolve) => {
			timer = setTimeout(() => resolve(MODERATION_TIMEOUT), timeoutMs);
		});
		const raced = await Promise.race([call, timeout]);
		if (raced === MODERATION_TIMEOUT) {
			call.catch(() => void 0);
			console.warn("moderation timeout");
			return {
				status: "ok",
				reasons: []
			};
		}
		const { data, error } = raced;
		if (error) throw error;
		const d = data;
		if (!d || d.error) return {
			status: "ok",
			reasons: []
		};
		return {
			status: d.status ?? "ok",
			reasons: Array.isArray(d.reasons) ? d.reasons : [],
			suggestion: d.suggestion,
			rule: typeof d.rule === "string" ? d.rule : void 0
		};
	} catch (e) {
		console.warn("moderation unavailable", e);
		return {
			status: "ok",
			reasons: []
		};
	} finally {
		if (timer) clearTimeout(timer);
	}
}
var RETENTION_LEAD = {
	sit: "Ce passage de l'annonce est retenu par une vérification automatique, avant publication.",
	message: "Ce message est retenu par une vérification automatique, avant envoi.",
	application: "Cette candidature est retenue par une vérification automatique, avant envoi.",
	mission_response: "Cette proposition d'aide est retenue par une vérification automatique, avant envoi.",
	mission: "Ce besoin est retenu par une vérification automatique, avant publication.",
	bio: "Cette présentation est retenue par une vérification automatique, avant publication."
};
var RETENTION_TITLE = {
	sit: "Passage retenu",
	message: "Message retenu",
	application: "Candidature retenue",
	mission_response: "Proposition retenue",
	mission: "Besoin retenu",
	bio: "Présentation retenue"
};
var LONG_DASHES = new RegExp(`[${String.fromCharCode(8211, 8212)}]`, "g");
function cleanReason(r) {
	return r.replace(LONG_DASHES, ",").replace(/\s+/g, " ").trim().replace(/[.\s]+$/, "");
}
/**
* Message à l'écran d'un texte retenu (CGU 14.4 et 14.5) : décision
* automatique, constat, règle en cause, modification possible et examen
* humain sur demande.
*/
function automatedRetentionNotice(kind, opts) {
	const facts = opts.facts?.trim() || (opts.reasons ?? []).map(cleanReason).filter(Boolean).join(" · ");
	return [
		RETENTION_LEAD[kind],
		facts ? `Constat : ${facts.replace(/[.\s]+$/, "")}.` : null,
		`Règle en cause : ${automatedRuleStatement(opts.rule)}`,
		"Vous pouvez reformuler puis renvoyer votre texte.",
		HUMAN_REVIEW_SENTENCE
	].filter(Boolean).join(" ");
}
/** Raccourci pour un verdict de moderate-content. */
function describeRetainedText(kind, verdict) {
	return automatedRetentionNotice(kind, {
		rule: verdict?.rule,
		reasons: verdict?.reasons
	});
}
//#endregion
export { moderation_9YaRgA8i_exports as a, moderateContent as i, automatedRetentionNotice as n, describeRetainedText as r, RETENTION_TITLE as t };
