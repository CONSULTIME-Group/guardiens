import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sitProposal-BjgVfnKh.js
/**
* Lot I2 : proposer une garde à un gardien sans la publier.
*
* Source unique côté interface. Les règles font foi en base
* (supabase/prepared-migrations/20261011150000_sit_private_proposals.sql) :
* sit_proposal_blockers, create_sit_proposal, get_sit_proposal,
* respond_sit_proposal. Les limites ci-dessous en sont le miroir pour les
* textes ; les modifier ici sans la fonction sit_proposal_limits() ne change
* que l'affichage.
*/
var SIT_PROPOSAL_LIMITS = {
	expiryDays: 5,
	maxOpenPerSit: 3,
	maxPerDay: 10
};
var BLOCKER_ORDER = [
	"city",
	"dates",
	"photo",
	"description"
];
/** Les quatre informations exigées, dans l'ordre affiché, avec leur état. */
function proposalChecklist(blockers, sitterFirstName) {
	const missing = new Set(blockers);
	const copy = {
		city: {
			label: "Le lieu",
			detail: "La commune de votre logement."
		},
		dates: {
			label: "Les dates",
			detail: `Le jour d'arrivée et le jour de départ de ${sitterFirstName}, à venir.`
		},
		photo: {
			label: "Au moins une photo de votre logement",
			detail: `${sitterFirstName} la verra dans votre proposition.`
		},
		description: {
			label: "Ce que vous confiez",
			detail: "Vos animaux, vos plantes, vos attentes, en quelques lignes."
		}
	};
	return BLOCKER_ORDER.map((id) => ({
		id,
		...copy[id],
		done: !missing.has(id)
	}));
}
/** Titre de l'écran pédagogique selon le nombre d'informations manquantes. */
function proposalBlockedTitle(missingCount) {
	if (missingCount >= 4) return "Présentez d'abord votre maison";
	if (missingCount === 1) return "Encore une information avant de proposer votre garde";
	return `Encore ${missingCount === 2 ? "deux" : "trois"} informations avant de proposer votre garde`;
}
/** Message lisible pour une erreur renvoyée par les fonctions de proposition. */
function proposalErrorMessage(raw, sitterFirstName = "ce gardien") {
	const text = String(raw?.message ?? raw ?? "");
	if (text.includes("sit_incomplete")) return "Il manque encore une information à votre garde.";
	if (text.includes("already_proposed")) return `Vous avez déjà proposé cette garde à ${sitterFirstName}.`;
	if (text.includes("proposal_open_limit")) return `Cette garde est déjà proposée à ${SIT_PROPOSAL_LIMITS.maxOpenPerSit} gardiens. Attendez une réponse avant d'en solliciter un autre.`;
	if (text.includes("proposal_daily_limit")) return `Vous avez envoyé ${SIT_PROPOSAL_LIMITS.maxPerDay} propositions aujourd'hui. Vous pourrez en envoyer d'autres demain.`;
	if (text.includes("sitter_unavailable")) return `${sitterFirstName} ne reçoit pas de proposition de garde pour le moment.`;
	if (text.includes("sit_not_draft")) return "Cette garde est déjà publiée : invitez le gardien depuis l'annonce.";
	if (text.includes("proposal_expired")) return "Cette proposition a expiré.";
	if (text.includes("proposal_closed")) return "Cette proposition est close.";
	if (text.includes("already_applied")) return "Vous avez déjà répondu à cette garde.";
	if (text.includes("PROFILE_INCOMPLETE")) return "Complétez votre profil de gardien (40 % au moins) pour dire oui à une garde.";
	if (text.includes("proposal_not_found")) return "Cette proposition n'existe pas ou ne vous est pas destinée.";
	return "L'envoi n'a pas abouti. Réessayez dans un instant.";
}
var rpc = (name, args) => supabase.rpc(name, args);
async function fetchProposalBlockers(sitId) {
	const { data, error } = await rpc("sit_proposal_blockers", { p_sit_id: sitId });
	if (error) throw error;
	return (data ?? []).filter((b) => BLOCKER_ORDER.includes(b));
}
async function createSitProposal(sitId, sitterId, message) {
	const { data, error } = await rpc("create_sit_proposal", {
		p_sit_id: sitId,
		p_sitter_id: sitterId,
		p_message: message.trim() || null
	});
	if (error) throw error;
	return data;
}
async function getSitProposal(id) {
	const { data, error } = await rpc("get_sit_proposal", { p_invitation_id: id });
	if (error) throw error;
	return data;
}
async function respondSitProposal(id, accept, message) {
	const { data, error } = await rpc("respond_sit_proposal", {
		p_invitation_id: id,
		p_accept: accept,
		p_message: message.trim() || null
	});
	if (error) throw error;
	return data;
}
/** « 5 jours » restants, « dernier jour », ou null une fois expirée. */
function proposalTimeLeft(expiresAt, now = /* @__PURE__ */ new Date()) {
	const ms = new Date(expiresAt).getTime() - now.getTime();
	if (!Number.isFinite(ms) || ms <= 0) return null;
	const days = Math.ceil(ms / 864e5);
	return days <= 1 ? "Dernier jour pour répondre" : `${days} jours pour répondre`;
}
/** Ce qui est confié, lisible : « Pépin et Olive » ou la description courte. */
function petsLabel(pets) {
	const names = pets.map((p) => (p.name ?? "").trim()).filter(Boolean);
	if (names.length === 0) return "";
	if (names.length === 1) return names[0];
	return `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}
var dayMonth = (d) => new Intl.DateTimeFormat("fr-FR", {
	day: "numeric",
	month: "long",
	timeZone: "UTC"
}).format(d);
/** « Du 20 au 27 décembre, 7 nuits » ; mois répété quand il change. */
function proposalPeriod(start, end) {
	if (!start || !end) return "";
	const a = /* @__PURE__ */ new Date(`${start.slice(0, 10)}T12:00:00Z`);
	const b = /* @__PURE__ */ new Date(`${end.slice(0, 10)}T12:00:00Z`);
	if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || b < a) return "";
	const nights = Math.round((b.getTime() - a.getTime()) / 864e5);
	const from = a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear() ? String(a.getUTCDate()) : dayMonth(a);
	const range = `Du ${from === "1" ? "1er" : from} au ${dayMonth(b)}`;
	return nights > 0 ? `${range}, ${nights} nuit${nights > 1 ? "s" : ""}` : range;
}
var PROPERTY_TYPE_LABELS = {
	apartment: "Appartement",
	house: "Maison",
	farm: "Ferme",
	chalet: "Chalet"
};
var ENVIRONMENT_LABELS = {
	city_center: "en centre ville",
	suburban: "en périphérie",
	countryside: "à la campagne",
	mountain: "à la montagne",
	seaside: "en bord de mer",
	forest: "en forêt"
};
/** « Maison à la campagne, 3 chambres » ; chaîne vide si rien n'est connu. */
function propertyLabel(property) {
	if (!property) return "";
	return [[PROPERTY_TYPE_LABELS[property.type ?? ""] ?? "Logement", ENVIRONMENT_LABELS[property.environment ?? ""]].filter(Boolean).join(" "), property.bedrooms_count && property.bedrooms_count > 0 ? `${property.bedrooms_count} chambre${property.bedrooms_count > 1 ? "s" : ""}` : ""].filter(Boolean).join(", ");
}
//#endregion
export { petsLabel as a, proposalChecklist as c, proposalTimeLeft as d, respondSitProposal as f, getSitProposal as i, proposalErrorMessage as l, createSitProposal as n, propertyLabel as o, fetchProposalBlockers as r, proposalBlockedTitle as s, SIT_PROPOSAL_LIMITS as t, proposalPeriod as u };
