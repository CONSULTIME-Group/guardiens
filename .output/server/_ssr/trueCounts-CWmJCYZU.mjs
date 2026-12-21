//#region node_modules/.nitro/vite/services/ssr/assets/trueCounts-CWmJCYZU.js
/**
* Lot A8 : compteurs de campagnes calculés depuis mass_email_sends.
* recipients_count et sent_count de mass_emails ne comptaient que le statut
* « sent », que les webhooks remplacent par delivered, opened, etc.
*/
var MASS_SENT_STATUSES = /* @__PURE__ */ new Set([
	"sent",
	"delivered",
	"opened",
	"clicked",
	"bounced",
	"complained"
]);
var MASS_IGNORED_STATUSES = /* @__PURE__ */ new Set(["skipped", "suppressed"]);
/** Destinataires hors ignorés, envoyés, cliqueurs uniques (par destinataire, jamais anonymes). */
function campaignCounts(rows) {
	const recipients = /* @__PURE__ */ new Set();
	const sent = /* @__PURE__ */ new Set();
	const clickers = /* @__PURE__ */ new Set();
	for (const r of rows) {
		const email = (r.recipient_email ?? "").trim().toLowerCase();
		const status = r.status ?? "";
		if (!email || MASS_IGNORED_STATUSES.has(status)) continue;
		recipients.add(email);
		if (MASS_SENT_STATUSES.has(status)) sent.add(email);
		if (r.first_clicked_at) clickers.add(email);
	}
	return {
		recipients: recipients.size,
		sent: sent.size,
		clickers: clickers.size
	};
}
/** Compteurs par campagne. */
function countsByCampaign(rows) {
	const groups = /* @__PURE__ */ new Map();
	for (const r of rows) {
		const g = groups.get(r.mass_email_id) ?? [];
		g.push(r);
		groups.set(r.mass_email_id, g);
	}
	const out = /* @__PURE__ */ new Map();
	for (const [id, g] of groups) out.set(id, campaignCounts(g));
	return out;
}
/** Taux de clic en pourcentage, plafonné à 100 (un cliqueur est un destinataire). */
function clickRate(clickers, recipients) {
	if (recipients <= 0) return 0;
	return Math.min(100, clickers / recipients * 100);
}
/**
* Lot ADM9 « chiffres qui disent vrai » : règles pures des compteurs admin.
* Chaque fonction se rejoue sur les valeurs de la base du 19/10/2026
* (src/__tests__/adm9/).
*/
/** Nombre de lieux par guide, sur toutes les lignes lues (lecture paginée). */
function countPlacesByGuide(rows) {
	const counts = {};
	for (const r of rows) {
		if (!r.city_guide_id) continue;
		counts[r.city_guide_id] = (counts[r.city_guide_id] ?? 0) + 1;
	}
	return counts;
}
var ONBOARDING_DEFINITION = "Personnes distinctes parmi les comptes créés sur la période, avec au moins un onboarding terminé sur la même période : accueil, questionnaire d'affinité, ou fin du parcours d'arrivée (étape « Vous connaître » d'un gardien, « Affinités » d'un propriétaire).";
/**
* Lot ONB1 (08/11/2026) : événements qui valent « onboarding terminé ». Le
* parcours d'arrivée v2 se termine à G3 (gardien) ou P3 (propriétaire) ; G3
* n'émettait aucun des deux événements historiques avant ce lot, d'où l'ajout
* de arrival_step_completed G3 et P3, qui corrige aussi les semaines passées.
*/
var ONBOARDING_END_EVENT_TYPES = [
	"onboarding_completed",
	"affinity_onboarding_completed",
	"arrival_step_completed"
];
var ARRIVAL_END_STEPS = ["G3", "P3"];
function isOnboardingEndEvent(e) {
	if (e.event_type === "onboarding_completed" || e.event_type === "affinity_onboarding_completed") return true;
	if (e.event_type !== "arrival_step_completed") return false;
	const step = e.metadata?.step;
	return typeof step === "string" && ARRIVAL_END_STEPS.includes(step);
}
/** Personnes distinctes de la cohorte qui portent l'événement. */
function distinctCohortPeople(cohortIds, eventUserIds) {
	const cohort = new Set(cohortIds);
	const seen = /* @__PURE__ */ new Set();
	for (const id of eventUserIds) if (id && cohort.has(id)) seen.add(id);
	return seen.size;
}
/** Taux arrondi, jamais plafonné : un numérateur en personnes reste sous le dénominateur. */
function rateOf(numerator, denominator) {
	return denominator > 0 ? Math.round(numerator / denominator * 100) : 0;
}
var MASS_OUTCOME_LABELS = {
	sent: "Terminé",
	sent_later: "Envoyé plus tard",
	cancelled: "Annulé"
};
/**
* Motif lisible d'un envoi terminé sans envoi direct. Les envois reportés
* (heures calmes, plafond de fréquence) partent par email_deferred_queue :
* au moins un report « sent » = « Envoyé plus tard », sinon « Annulé ».
* Un envoi non terminé, ou avec des envois directs, garde son statut (null).
*/
function massOutcome(status, directSent, deferredSent) {
	if (status !== "done" || directSent > 0) return null;
	return deferredSent > 0 ? "sent_later" : "cancelled";
}
/**
* Clé de rattachement d'un report à son envoi. Envoi groupé libre :
* mass-{envoi}-{adresse}. Diffusion de proximité : listing-proximity-{annonce}-{gardien},
* rattachée à la diffusion de la même annonce créée juste avant le report.
*/
function deferredSentByCampaign(campaigns, deferred) {
	const out = /* @__PURE__ */ new Map();
	const bySit = /* @__PURE__ */ new Map();
	for (const c of campaigns) {
		out.set(c.id, 0);
		const sit = c.segment === "listing_proximity" ? c.filters?.sit_id : void 0;
		if (sit) {
			const list = bySit.get(sit) ?? [];
			list.push({
				id: c.id,
				at: Date.parse(c.created_at)
			});
			bySit.set(sit, list);
		}
	}
	for (const list of bySit.values()) list.sort((a, b) => a.at - b.at);
	for (const d of deferred) {
		if (d.status !== "sent" || !d.idempotency_key) continue;
		const key = d.idempotency_key;
		if (key.startsWith("mass-")) {
			const id = key.slice(5, 41);
			if (out.has(id)) out.set(id, (out.get(id) ?? 0) + 1);
			continue;
		}
		if (key.startsWith("listing-proximity-")) {
			const sit = key.slice(18, 54);
			const list = bySit.get(sit);
			if (!list) continue;
			const at = Date.parse(d.created_at);
			let owner = null;
			for (const c of list) if (c.at <= at) owner = c.id;
			if (owner && at - list.find((c) => c.id === owner).at < 864e5) out.set(owner, (out.get(owner) ?? 0) + 1);
		}
	}
	return out;
}
/**
* Diffusions de proximité : envoyés et clics uniques par destinataire (méthodologie
* existante, mass_email_sends), candidatures sur l'annonce diffusée dans les 7 jours.
* Une diffusion sans aucun envoi n'est pas comptée.
*/
function proximityStats(broadcasts, sends, applications) {
	const sentBy = /* @__PURE__ */ new Map();
	const clickBy = /* @__PURE__ */ new Map();
	for (const s of sends) {
		const email = (s.recipient_email ?? "").trim().toLowerCase();
		if (!email) continue;
		if (MASS_SENT_STATUSES.has(s.status ?? "")) {
			if (!sentBy.has(s.mass_email_id)) sentBy.set(s.mass_email_id, /* @__PURE__ */ new Set());
			sentBy.get(s.mass_email_id).add(email);
		}
		if (s.first_clicked_at) {
			if (!clickBy.has(s.mass_email_id)) clickBy.set(s.mass_email_id, /* @__PURE__ */ new Set());
			clickBy.get(s.mass_email_id).add(email);
		}
	}
	const apps = /* @__PURE__ */ new Set();
	let count = 0, sent = 0, clickers = 0;
	for (const b of broadcasts) {
		const n = sentBy.get(b.id)?.size ?? 0;
		if (n === 0) continue;
		count++;
		sent += n;
		clickers += clickBy.get(b.id)?.size ?? 0;
		const sit = b.filters?.sit_id;
		if (!sit) continue;
		const start = Date.parse(b.created_at);
		const end = start + 6048e5;
		for (const a of applications) {
			const at = Date.parse(a.created_at);
			if (a.sit_id === sit && at >= start && at < end) apps.add(a.id);
		}
	}
	return {
		broadcasts: count,
		sent,
		clickers,
		applications: apps.size
	};
}
//#endregion
export { clickRate as a, deferredSentByCampaign as c, massOutcome as d, proximityStats as f, campaignCounts as i, distinctCohortPeople as l, ONBOARDING_DEFINITION as n, countPlacesByGuide as o, rateOf as p, ONBOARDING_END_EVENT_TYPES as r, countsByCampaign as s, MASS_OUTCOME_LABELS as t, isOnboardingEndEvent as u };
