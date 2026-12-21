import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { t as ADMIN_BADGES_REFRESH_EVENT } from "./useAdminBadges-DmbGYpv9.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { n as ownerAbsentDays, t as ownerAbsenceLabel } from "./ownerAbsence-D4niwPfs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useWorkList-wzjp_Iy4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var Q = ["action_queue", "daily_email"];
var SIGNAL_TYPES = {
	pending_application: {
		label: "Candidature en attente",
		family: "candidatures",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: true,
		queueGroup: "sit"
	},
	stalled_discussion: {
		label: "Discussion à l'arrêt",
		family: "candidatures",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: true,
		queueGroup: "sit"
	},
	owner_sit_unconfirmed: {
		label: "Annonce non confirmée par le propriétaire",
		family: "candidatures",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: true
	},
	no_applications: {
		label: "Annonce sans candidature",
		family: "annonces",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: true
	},
	stale_draft: {
		label: "Brouillon dormant",
		family: "annonces",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: true
	},
	owner_missing_coordinates: {
		label: "Coordonnées propriétaire manquantes",
		family: "annonces",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: true
	},
	sit_publish_error: {
		label: "Erreur de publication d'annonce",
		family: "annonces",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	sit_published_zero_reach: {
		label: "Annonce publiée sans aucun gardien touché",
		family: "annonces",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	listing_proximity_large_broadcast: {
		label: "Diffusion d'annonce très large",
		family: "annonces",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	sit_notification_claim_starvation: {
		label: "Diffusion des annonces en attente",
		family: "annonces",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: true
	},
	repeated_republish: {
		label: "Republications répétées",
		family: "annonces",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	repeated_cancellations: {
		label: "Annulations répétées",
		family: "annonces",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	digest_queue_stalled: {
		label: "File d'attente des digests bloquée",
		family: "emails",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: true,
		queueGroup: "digest_queue"
	},
	digest_queue_morning_backlog: {
		label: "File des digests encore chargée après le dernier passage",
		family: "emails",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: true,
		queueGroup: "digest_queue"
	},
	email_delivery_low: {
		label: "Livraison email dégradée",
		family: "emails",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	email_queue_failures: {
		label: "Échecs dans la file d'envoi des emails",
		family: "emails",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: false
	},
	email_recipient_address_invalid: {
		label: "Adresse email refusée par le fournisseur",
		family: "emails",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: false
	},
	email_abandon_high: {
		label: "Emails abandonnés en nombre",
		family: "emails",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	email_destroyed: {
		label: "Emails détruits avant envoi",
		family: "emails",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	notification_delivery_failed: {
		label: "Notification non délivrée",
		family: "emails",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: true
	},
	nurturing_run_anomaly: {
		label: "Anomalie de séquence email",
		family: "emails",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: true
	},
	content_detector_broken: {
		label: "Détecteur de contenu en panne",
		family: "editorial",
		defaultSeverity: "critical",
		destinations: [
			"action_queue",
			"daily_email",
			"weekly_summary"
		],
		autoResolve: false,
		queueGroup: "content"
	},
	content_defect_outside_freeze: {
		label: "Défaut de contenu hors gel",
		family: "editorial",
		defaultSeverity: "critical",
		destinations: ["action_queue", "weekly_summary"],
		autoResolve: false,
		queueGroup: "content"
	},
	content_freeze_expired: {
		label: "Gel éditorial expiré",
		family: "editorial",
		defaultSeverity: "warning",
		destinations: ["action_queue", "weekly_summary"],
		autoResolve: false,
		queueGroup: "content"
	},
	content_quality_drift: {
		label: "Dérive de qualité éditoriale",
		family: "editorial",
		defaultSeverity: "warning",
		destinations: ["action_queue", "weekly_summary"],
		autoResolve: false,
		queueGroup: "content"
	},
	city_coverage_gap: {
		label: "Trou de couverture gardiens",
		family: "couverture",
		defaultSeverity: "warning",
		destinations: ["weekly_summary"],
		autoResolve: true
	},
	city_seo_tension: {
		label: "Tension SEO ville",
		family: "couverture",
		defaultSeverity: "warning",
		destinations: ["weekly_summary"],
		autoResolve: false
	},
	untapped_city: {
		label: "Ville inexploitée (déprécié)",
		family: "couverture",
		defaultSeverity: "warning",
		destinations: [],
		autoResolve: false,
		deprecated: true
	},
	dormant_sitter: {
		label: "Gardien dormant",
		family: "animation",
		defaultSeverity: "warning",
		destinations: ["animate", "weekly_summary"],
		autoResolve: true
	},
	affinity_onboarding_stale: {
		label: "Onboarding affinité inachevé",
		family: "animation",
		defaultSeverity: "warning",
		destinations: ["animate", "weekly_summary"],
		autoResolve: true
	},
	dormant_top_sitter: {
		label: "Meilleur gardien dormant",
		family: "animation",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	identity_needs_review: {
		label: "Vérification d'identité à contrôler",
		family: "identite",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	identity_orphan_documents: {
		label: "Documents d'identité orphelins",
		family: "identite",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: true
	},
	stale_verification: {
		label: "Vérification d'identité en retard",
		family: "identite",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	suspicious_account: {
		label: "Compte suspect",
		family: "moderation",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	sit_like_mission: {
		label: "Mission qui ressemble à une garde",
		family: "moderation",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	mission_no_audience: {
		label: "Coup de main sans personne de plus à prévenir à 30 km",
		family: "moderation",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: false
	},
	animal_rehoming_listing: {
		label: "Cession ou adoption d'animal",
		family: "moderation",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	contact_details_in_public_content: {
		label: "Coordonnées dans un contenu public",
		family: "moderation",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	undeclared_pricing: {
		label: "Mention de tarif non déclarée",
		family: "moderation",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	pro_pending_review: {
		label: "Fiche pro en attente de validation",
		family: "moderation",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false
	},
	alma_frustration: {
		label: "Membre en difficulté avec Alma",
		family: "accueil",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: false
	},
	alma_bug_report: {
		label: "Bug supposé signalé à Alma",
		family: "accueil",
		defaultSeverity: "warning",
		destinations: Q,
		autoResolve: false,
		dailyEmailAnySeverity: true
	},
	alma_churn: {
		label: "Membre qui veut partir",
		family: "accueil",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: false
	},
	alma_unanswered: {
		label: "Question restée sans réponse d'Alma",
		family: "accueil",
		defaultSeverity: "info",
		destinations: ["weekly_summary"],
		autoResolve: false
	},
	alma_contact_request: {
		label: "Membre qui écrit à Jérémie et Elisa depuis Alma",
		family: "accueil",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: false
	},
	alma_safety: {
		label: "Sujet de sûreté confié à Alma",
		family: "accueil",
		defaultSeverity: "critical",
		destinations: ["action_queue", "immediate_email"],
		autoResolve: false
	},
	prerender_monthly_budget_reached: {
		label: "Rendu SEO suspendu : plafond mensuel atteint",
		family: "technique",
		defaultSeverity: "critical",
		destinations: Q,
		autoResolve: false
	}
};
var FAMILY_SECTION = {
	candidatures: "membres",
	annonces: "membres",
	accueil: "membres",
	animation: "membres",
	couverture: "technique",
	identite: "moderation",
	moderation: "moderation",
	emails: "technique",
	editorial: "technique",
	technique: "technique"
};
var TYPE_SECTION = {
	sit_publish_error: "technique",
	sit_published_zero_reach: "technique",
	listing_proximity_large_broadcast: "technique",
	sit_notification_claim_starvation: "technique",
	repeated_republish: "moderation",
	repeated_cancellations: "moderation"
};
/** Section de la file d'un type de signal ; un type inconnu va en Technique. */
var queueSectionOf = (type) => {
	if (TYPE_SECTION[type]) return TYPE_SECTION[type];
	const c = SIGNAL_TYPES[type];
	return c ? FAMILY_SECTION[c.family] : "technique";
};
var SIGNAL_ACTIONS = {
	pending_application: "Relancer le propriétaire pour qu'il réponde aux candidatures.",
	stalled_discussion: "Relancer la discussion entre le propriétaire et le gardien.",
	owner_sit_unconfirmed: "Aider le propriétaire à confirmer son gardien avant le départ.",
	stale_draft: "Proposer au propriétaire de terminer et publier son annonce.",
	no_applications: "Diffuser l'annonce auprès des gardiens proches.",
	nurturing_run_anomaly: "Vérifier le dernier passage des séquences email.",
	digest_queue_stalled: "Vérifier l'envoi des digests gardiens.",
	digest_queue_morning_backlog: "Vérifier l'envoi du digest du matin.",
	email_delivery_low: "Vérifier la délivrabilité des emails.",
	email_queue_failures: "Vérifier la file d'envoi des emails.",
	email_recipient_address_invalid: "Corriger l'adresse email du membre.",
	notification_delivery_failed: "Vérifier l'envoi des notifications.",
	sit_notification_claim_starvation: "Vérifier la diffusion des annonces aux gardiens.",
	suspicious_account: "Examiner le compte signalé.",
	content_defect_outside_freeze: "Corriger les contenus signalés.",
	prerender_monthly_budget_reached: "Relever le budget de pré-rendu : les nouvelles pages ne sont plus indexées.",
	alma_frustration: "Écrire au membre : il cherchait de l'aide et Alma ne l'a pas orienté.",
	alma_bug_report: "Reproduire le problème décrit, puis répondre au membre.",
	alma_churn: "Écrire à ce membre depuis sa fiche avant son départ.",
	alma_contact_request: "Répondre au message reçu depuis Alma (Messages de contact)."
};
var signalAction = (type) => SIGNAL_ACTIONS[type] ?? "Ouvrir le signal dans l'administration et le traiter.";
var SIT_ACTION_PRIORITY = [
	"owner_sit_unconfirmed",
	"stalled_discussion",
	"pending_application",
	"no_applications",
	"stale_draft"
];
var SIT_TIMED_TYPES = /* @__PURE__ */ new Set([
	"pending_application",
	"stalled_discussion",
	"owner_sit_unconfirmed",
	"no_applications"
]);
/** Jour civil à Paris, au format AAAA-MM-JJ. */
function parisDay(now = Date.now()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(new Date(now));
}
/** Jours entre aujourd'hui (Paris) et le début de garde ; null sans date lisible. */
function daysUntilStart(startDate, now = Date.now()) {
	if (!startDate || !/^\d{4}-\d{2}-\d{2}/.test(startDate)) return null;
	const start = Date.parse(`${startDate.slice(0, 10)}T00:00:00Z`);
	const today = Date.parse(`${parisDay(now)}T00:00:00Z`);
	return Math.round((start - today) / 864e5);
}
/** Garde commencée : la veille du jour de Paris ou avant. Le jour même reste actionnable. */
var isSitStarted = (startDate, now = Date.now()) => {
	const d = daysUntilStart(startDate, now);
	return d !== null && d < 0;
};
var isSitImminent = (startDate, now = Date.now()) => {
	const d = daysUntilStart(startDate, now);
	return d !== null && d >= 0 && d <= 7;
};
var QUEUE_GROUP_LABELS = {
	sit: "Candidatures en attente",
	digest_queue: "File des digests",
	content: "Qualité éditoriale"
};
var signalConfig = (type) => SIGNAL_TYPES[type];
var hasDestination = (type, d) => {
	const c = SIGNAL_TYPES[type];
	if (!c) return d === "action_queue" || d === "daily_email";
	return c.destinations.includes(d);
};
var ANIMATE_TYPES = Object.entries(SIGNAL_TYPES).filter(([, c]) => c.destinations.includes("animate")).map(([t]) => t);
var plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
/** Résumé des signaux d'une annonce : « 3 candidatures sans réponse, 1 discussion à l'arrêt ». */
function sitGroupSummary(types) {
	const n = types.filter((t) => t === "pending_application").length;
	const m = types.filter((t) => t === "stalled_discussion").length;
	const parts = [];
	if (n) parts.push(plural(n, "candidature sans réponse", "candidatures sans réponse"));
	if (m) parts.push(plural(m, "discussion à l'arrêt", "discussions à l'arrêt"));
	return parts.join(", ");
}
var frDate = (iso) => {
	if (!iso) return null;
	const d = /* @__PURE__ */ new Date(`${iso.slice(0, 10)}T12:00:00Z`);
	if (Number.isNaN(d.getTime())) return null;
	return d.toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC"
	});
};
/** « {titre}, {ville}, début le {date} : {n} candidatures sans réponse, {m} discussions à l'arrêt ». */
function sitGroupLine(sit, types) {
	const head = [sit.title?.trim() || "Annonce", sit.city?.trim() || null].filter(Boolean).join(", ");
	const date = frDate(sit.start_date);
	return `${head}${date ? `, début le ${date}` : ""} : ${sitGroupSummary(types)}`.replace(/[\u2014\u2013]/g, ",");
}
/** Types relancés automatiquement auprès du membre (fonctions nudge-* et rappels). */
var AUTO_HANDLED_TYPES = /* @__PURE__ */ new Set([
	"pending_application",
	"stalled_discussion",
	"owner_sit_unconfirmed",
	"stale_draft"
]);
/** Gabarits des relances automatiques de ces types, lus dans email_send_log. */
var AUTO_RELANCE_TEMPLATES = [
	"owner-pending-application-nudge",
	"owner-sit-unconfirmed",
	"sit-draft-reminder",
	"unread-messages-reminder"
];
/** Nature d'un type ; un type inconnu revient aux fondateurs, pour ne jamais le perdre. */
var signalNature = (type) => {
	if (AUTO_HANDLED_TYPES.has(type)) return "auto";
	const c = SIGNAL_TYPES[type];
	if (!c) return "vous";
	if (!c.destinations.includes("action_queue")) return "hebdo";
	if (queueSectionOf(type) === "technique") return "technique";
	return "vous";
};
var WORK_SOURCES = [
	"signals",
	"sits",
	"queues",
	"relances",
	"health"
];
var WORK_SOURCE_LABELS = {
	signals: "signaux",
	sits: "annonces des signaux",
	queues: "files des membres",
	relances: "relances automatiques",
	health: "état du site"
};
var WORK_FAMILY_ORDER = [
	"site",
	"depart",
	"membres",
	"vous",
	"relances"
];
var n = (k, one, many) => k > 1 ? many : one;
var L = {
	listings: "/admin/listings",
	toStaff: "/admin/listings?filter=to_staff",
	preparing: "/admin/listings?filter=preparing",
	published: "/admin/listings?filter=published",
	users: "/admin/users",
	verifications: "/admin/verifications",
	missions: "/admin/small-missions",
	alma: "/admin/alma",
	contact: "/admin/contact-messages",
	messages: "/admin/messages",
	emails: "/admin/emails",
	nurturing: "/admin/nurturing",
	articles: "/admin/articles",
	prerender: "/admin/prerender"
};
/**
* Phrase, bouton et lien de chaque type de signal qui peut entrer dans la
* liste (toute nature sauf la synthèse du lundi). Un type déclaré sans entrée
* ici est refusé par src/__tests__/adm13/.
*/
var WORK_COPY = {
	pending_application: {
		title: (k) => `Relancer ${n(k, "le propriétaire qui n'a pas répondu à ses candidats", `les ${k} propriétaires qui n'ont pas répondu à leurs candidats`)}`,
		action: "Relancer",
		link: L.published
	},
	stalled_discussion: {
		title: (k) => `Relancer ${n(k, "la discussion à l'arrêt", `les ${k} discussions à l'arrêt`)}`,
		action: "Relancer",
		link: L.published
	},
	owner_sit_unconfirmed: {
		title: (k) => `Aider ${n(k, "le propriétaire", `les ${k} propriétaires`)} à confirmer ${n(k, "son gardien", "leur gardien")}`,
		action: "Aider",
		link: L.published
	},
	stale_draft: {
		title: (k) => `Écrire ${n(k, "au propriétaire dont le brouillon attend", `aux ${k} propriétaires dont le brouillon attend`)}`,
		action: "Écrire",
		link: L.preparing
	},
	no_applications: {
		title: (k) => `Diffuser ${k} ${n(k, "annonce sans candidature", "annonces sans candidature")} après 48 heures`,
		action: "Diffuser",
		link: L.toStaff
	},
	owner_missing_coordinates: {
		title: (k) => `Corriger le lieu de ${k} ${n(k, "propriétaire", "propriétaires")} à situer sur la carte`,
		action: "Corriger",
		link: L.users
	},
	repeated_republish: {
		title: (k) => `Examiner ${k} ${n(k, "annonce republiée", "annonces republiées")} à répétition`,
		action: "Examiner",
		link: L.listings
	},
	repeated_cancellations: {
		title: (k) => `Examiner ${k} ${n(k, "membre qui annule", "membres qui annulent")} à répétition`,
		action: "Examiner",
		link: L.listings
	},
	dormant_top_sitter: {
		title: (k) => `Écrire ${n(k, "au meilleur gardien endormi", `aux ${k} meilleurs gardiens endormis`)}`,
		action: "Écrire",
		link: L.users
	},
	identity_needs_review: {
		title: (k) => `Contrôler ${k} ${n(k, "vérification d'identité", "vérifications d'identité")}`,
		action: "Contrôler",
		link: L.verifications
	},
	identity_orphan_documents: {
		title: (k) => `Contrôler ${k} ${n(k, "pièce d'identité à rattacher à un dossier", "pièces d'identité à rattacher à un dossier")}`,
		action: "Contrôler",
		link: L.verifications
	},
	stale_verification: {
		title: (k) => `Contrôler ${k} ${n(k, "vérification d'identité en retard", "vérifications d'identité en retard")}`,
		action: "Contrôler",
		link: L.verifications
	},
	suspicious_account: {
		title: (k) => `Examiner ${k} ${n(k, "compte suspect", "comptes suspects")}`,
		action: "Examiner",
		link: L.users
	},
	sit_like_mission: {
		title: (k) => `Vérifier ${k} ${n(k, "coup de main qui ressemble à une garde", "coups de main qui ressemblent à une garde")}`,
		action: "Vérifier",
		link: L.missions
	},
	mission_no_audience: {
		title: (k) => `Relayer ${k} ${n(k, "coup de main", "coups de main")} : tout le monde à 30 km a été prévenu`,
		action: "Relayer",
		link: L.missions
	},
	animal_rehoming_listing: {
		title: (k) => `Vérifier ${k} ${n(k, "annonce de cession d'animal", "annonces de cession d'animal")}`,
		action: "Vérifier",
		link: L.listings
	},
	contact_details_in_public_content: {
		title: (k) => `Vérifier ${k} ${n(k, "contenu public qui donne des coordonnées", "contenus publics qui donnent des coordonnées")}`,
		action: "Vérifier",
		link: L.listings
	},
	undeclared_pricing: {
		title: (k) => `Vérifier ${k} ${n(k, "message qui cite un tarif", "messages qui citent un tarif")}`,
		action: "Vérifier",
		link: L.messages
	},
	pro_pending_review: {
		title: (k) => `Valider ${k} ${n(k, "fiche pro", "fiches pro")}`,
		action: "Valider",
		link: L.users
	},
	alma_frustration: {
		title: (k) => `Écrire ${n(k, "au membre en difficulté", `aux ${k} membres en difficulté`)} avec Alma`,
		action: "Écrire",
		link: L.alma
	},
	alma_bug_report: {
		title: (k) => `Reproduire ${n(k, "le problème signalé", `les ${k} problèmes signalés`)} à Alma`,
		action: "Reproduire",
		link: L.alma
	},
	alma_churn: {
		title: (k) => `Écrire ${n(k, "au membre qui veut partir", `aux ${k} membres qui veulent partir`)}`,
		action: "Écrire",
		link: L.alma
	},
	alma_contact_request: {
		title: (k) => k > 1 ? `Répondre aux ${k} membres qui vous ont écrit depuis Alma` : "Répondre au membre qui vous a écrit depuis Alma",
		action: "Répondre",
		link: L.contact
	},
	alma_safety: {
		title: (k) => `Lire ${n(k, "le sujet de sûreté confié", `les ${k} sujets de sûreté confiés`)} à Alma`,
		action: "Lire",
		link: L.alma
	},
	sit_publish_error: {
		title: (k) => `Vérifier ${k} ${n(k, "publication d'annonce en échec", "publications d'annonce en échec")}`,
		action: "Vérifier",
		link: L.listings
	},
	sit_published_zero_reach: {
		title: (k) => `Vérifier la diffusion de ${k} ${n(k, "annonce publiée", "annonces publiées")} : zéro gardien touché`,
		action: "Vérifier",
		link: L.listings
	},
	listing_proximity_large_broadcast: {
		title: (k) => `Vérifier ${k} ${n(k, "diffusion très large", "diffusions très larges")}`,
		action: "Vérifier",
		link: L.listings
	},
	sit_notification_claim_starvation: {
		title: () => "Vérifier la diffusion des annonces aux gardiens",
		action: "Vérifier",
		link: L.emails
	},
	digest_queue_stalled: {
		title: () => "Vérifier la file des récapitulatifs gardiens",
		action: "Vérifier",
		link: L.emails
	},
	digest_queue_morning_backlog: {
		title: () => "Vérifier les récapitulatifs gardiens restés en file",
		action: "Vérifier",
		link: L.emails
	},
	email_delivery_low: {
		title: () => "Vérifier la livraison des emails",
		action: "Vérifier",
		link: L.emails
	},
	email_queue_failures: {
		title: () => "Vérifier la file d'envoi des emails",
		action: "Vérifier",
		link: L.emails
	},
	email_recipient_address_invalid: {
		title: (k) => `Corriger ${k} ${n(k, "adresse email refusée", "adresses email refusées")}`,
		action: "Corriger",
		link: L.emails
	},
	email_abandon_high: {
		title: () => "Vérifier les emails abandonnés",
		action: "Vérifier",
		link: L.emails
	},
	email_destroyed: {
		title: () => "Vérifier les emails détruits avant envoi",
		action: "Vérifier",
		link: L.emails
	},
	notification_delivery_failed: {
		title: (k) => `Vérifier ${k} ${n(k, "notification en échec d'envoi", "notifications en échec d'envoi")}`,
		action: "Vérifier",
		link: L.emails
	},
	nurturing_run_anomaly: {
		title: () => "Vérifier le dernier passage des séquences email",
		action: "Vérifier",
		link: L.nurturing
	},
	content_detector_broken: {
		title: () => "Vérifier le détecteur de contenus : il est en panne",
		action: "Vérifier",
		link: L.articles
	},
	content_defect_outside_freeze: {
		title: (k) => `Corriger ${k} ${n(k, "contenu signalé", "contenus signalés")}`,
		action: "Corriger",
		link: L.articles
	},
	content_freeze_expired: {
		title: () => "Relancer la revue éditoriale : le gel est expiré",
		action: "Relancer",
		link: L.articles
	},
	content_quality_drift: {
		title: () => "Regarder la dérive de qualité éditoriale",
		action: "Regarder",
		link: L.articles
	},
	prerender_monthly_budget_reached: {
		title: () => "Vérifier le rendu SEO du mois",
		action: "Vérifier",
		link: L.prerender
	}
};
var fallbackCopy = (type) => ({
	title: (k) => `Traiter ${k} ${n(k, "signal", "signaux")} « ${SIGNAL_TYPES[type]?.label ?? "type inconnu"} »`,
	action: "Traiter",
	link: "/admin"
});
var workCopy = (type) => WORK_COPY[type] ?? fallbackCopy(type);
/** Voyants de l'état du site : la phrase de la ligne quand le voyant est rouge. */
var HEALTH_TITLES = {
	tasks: "Vérifier les tâches planifiées",
	emails: "Vérifier l'envoi des emails",
	ai: "Relancer l'analyse IA quotidienne",
	seo: "Vérifier le rendu SEO",
	errors: "Lire les nouvelles erreurs du site",
	audience: "Vérifier la mesure d'audience"
};
/** Signaux techniques déjà portés par un voyant rouge : jamais deux lignes pour une cause. */
var HEALTH_COVERED_TYPES = /* @__PURE__ */ new Set([
	"email_delivery_low",
	"email_queue_failures",
	"digest_queue_stalled",
	"digest_queue_morning_backlog",
	"email_recipient_address_invalid",
	"prerender_monthly_budget_reached"
]);
/** Files où un membre attend une réponse (public.admin_human_queues). */
var QUEUE_COPY = {
	contactMessages: {
		title: (k) => `Répondre à ${k} ${n(k, "message de contact", "messages de contact")}`,
		link: "/admin/contact-messages"
	},
	reports: {
		title: (k) => `Traiter ${k} ${n(k, "signalement", "signalements")}`,
		link: "/admin/reports"
	},
	deletionRequests: {
		title: (k) => `Traiter ${k} ${n(k, "demande RGPD", "demandes RGPD")} (délai légal d'un mois)`,
		link: "/admin/demandes-suppression"
	},
	reviewDisputes: {
		title: (k) => `Trancher ${k} ${n(k, "contestation d'avis", "contestations d'avis")}`,
		link: "/admin/review-disputes"
	},
	verifications: {
		title: (k) => `Contrôler ${k} ${n(k, "pièce d'identité", "pièces d'identité")}`,
		link: "/admin/verifications"
	},
	startedWaiting: {
		title: (k) => `Décider du sort de ${k} ${n(k, "annonce commencée", "annonces commencées")} dont les candidats attendent`,
		link: "/admin/listings?filter=started_waiting"
	},
	reviewsModeration: {
		title: (k) => `Valider ${k} ${n(k, "avis d'annulation", "avis d'annulation")}`,
		link: "/admin/reviews"
	},
	experiences: {
		title: (k) => `Vérifier ${k} ${n(k, "expérience déclarée", "expériences déclarées")}`,
		link: "/admin/experiences"
	},
	skills: {
		title: (k) => `Valider ${k} ${n(k, "compétence proposée", "compétences proposées")}`,
		link: "/admin/skills"
	},
	guideRequests: {
		title: (k) => `Traiter ${k} ${n(k, "demande de guide", "demandes de guide")}`,
		link: "/admin/guides"
	},
	analysisRequests: {
		title: (k) => `Traiter ${k} ${n(k, "demande d'analyse", "demandes d'analyse")}`,
		link: "/admin/analysis-requests"
	},
	errorsOld: {
		title: (k) => `Corriger ${k} ${n(k, "erreur du site ouverte", "erreurs du site ouvertes")} depuis plus de 24 h`,
		link: "/admin/errors",
		family: "site"
	}
};
/**
* Types dont la file humaine porte déjà les éléments : comptés une seule fois,
* dans la ligne de la file, qui reprend leurs éléments (message cité, membre).
* identity_orphan_documents reste à part : la file des vérifications ne compte
* pas une pièce déposée sans dossier ouvert (statut refusé ou sans URL).
*/
var QUEUE_COVERED_BY = {
	identity_needs_review: "verifications",
	stale_verification: "verifications",
	alma_contact_request: "contactMessages"
};
var QUEUE_COVERED_TYPES = new Set(Object.keys(QUEUE_COVERED_BY));
var sitIdOf = (s) => {
	const m = s.metadata ?? {};
	if (typeof m.sit_id === "string") return m.sit_id;
	if (s.entity_type === "sit" && s.entity_id) return s.entity_id;
	return null;
};
/** « aujourd'hui », « demain », « dans 3 jours ». */
function departureLabel(days) {
	if (days <= 0) return "aujourd'hui";
	if (days === 1) return "demain";
	return `dans ${days} jours`;
}
var shortDate = (iso) => {
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("fr-FR", {
		day: "2-digit",
		month: "2-digit",
		timeZone: "Europe/Paris"
	});
};
/** Titre et précision d'une ligne « départ sous 7 jours ». */
function urgentCopy(type, sits, days) {
	const dep = departureLabel(days);
	switch (type) {
		case "stale_draft": return {
			title: `Écrire ${n(sits, "au propriétaire dont le brouillon part", `aux ${sits} propriétaires dont le brouillon part`)} ${dep}`,
			detail: "Annonce jamais publiée, le rappel automatique est parti sans effet.",
			action: "Écrire"
		};
		case "pending_application": return {
			title: workCopy(type).title(sits),
			detail: `Départ ${dep}, la relance automatique est déjà partie.`,
			action: "Relancer"
		};
		case "owner_sit_unconfirmed": return {
			title: workCopy(type).title(sits),
			detail: `Départ ${dep}, la garde reste à confirmer.`,
			action: "Aider"
		};
		case "stalled_discussion": return {
			title: workCopy(type).title(sits),
			detail: `Départ ${dep}, le rappel automatique est déjà parti.`,
			action: "Relancer"
		};
		case "no_applications": return {
			title: `Diffuser ${n(sits, "l'annonce restée sans candidature", `les ${sits} annonces restées sans candidature`)}`,
			detail: `Départ ${dep}, gardiens à proximité à solliciter.`,
			action: "Diffuser"
		};
		default: {
			const c = workCopy(type);
			return {
				title: c.title(sits),
				detail: `Départ ${dep}.`,
				action: c.action
			};
		}
	}
}
var DAY$1 = 864e5;
/** Compte signalé pour le seul motif « candidature rapide après l'inscription ». */
var isFastApply = (s) => s.signal_type === "suspicious_account" && s.metadata?.signal === "fast_apply";
function buildPilotage(signals, sits, now = Date.now()) {
	const startOf = (s) => {
		const id = sitIdOf(s);
		const fromSit = id ? sits.get(id)?.start_date ?? null : null;
		const fromMeta = typeof s.metadata?.start_date === "string" ? s.metadata.start_date : null;
		return fromSit ?? fromMeta;
	};
	const urgentByType = /* @__PURE__ */ new Map();
	const vousByType = /* @__PURE__ */ new Map();
	const autoByType = /* @__PURE__ */ new Map();
	const hebdoByType = /* @__PURE__ */ new Map();
	const technique = [];
	for (const s of signals) {
		if (s.severity === "info" && s.signal_type !== "no_applications") continue;
		const nature = isFastApply(s) ? "hebdo" : signalNature(s.signal_type);
		const start = startOf(s);
		if (sitIdOf(s) && SIT_TIMED_TYPES.has(s.signal_type) && isSitStarted(start, now)) continue;
		if ((nature === "auto" || nature === "vous") && !!sitIdOf(s) && isSitImminent(start, now)) {
			const arr = urgentByType.get(s.signal_type) ?? [];
			arr.push(s);
			urgentByType.set(s.signal_type, arr);
		} else if (nature === "vous") {
			const arr = vousByType.get(s.signal_type) ?? [];
			arr.push(s);
			vousByType.set(s.signal_type, arr);
		} else if (nature === "auto") autoByType.set(s.signal_type, (autoByType.get(s.signal_type) ?? 0) + 1);
		else if (nature === "technique") technique.push(s);
		else hebdoByType.set(s.signal_type, (hebdoByType.get(s.signal_type) ?? 0) + 1);
	}
	const urgent = [...urgentByType].map(([type, arr]) => {
		const sitIds = [...new Set(arr.map(sitIdOf).filter((x) => !!x))];
		const days = Math.min(...arr.map((s) => daysUntilStart(startOf(s), now) ?? 7));
		const copy = urgentCopy(type, sitIds.length, days);
		return {
			key: `urgent:${type}`,
			type,
			title: copy.title,
			detail: copy.detail,
			deadline: days <= 3 ? "Avant ce soir" : "Aujourd'hui",
			tone: "urgent",
			action: copy.action,
			signals: arr
		};
	}).sort((a, b) => minDays(a, startOf, now) - minDays(b, startOf, now));
	const vous = [...vousByType].map(([type, arr]) => {
		const oldest = oldestOfSignals(arr);
		const ageDays = Math.max(0, Math.floor((now - new Date(oldest).getTime()) / DAY$1));
		const critical = arr.some((s) => s.severity === "critical");
		const copy = workCopy(type);
		const late = ageDays > 3 && (critical || type.startsWith("alma_"));
		return {
			key: `vous:${type}`,
			type,
			title: copy.title(arr.length),
			detail: arr.length > 1 ? `Le plus ancien attend depuis le ${shortDate(oldest)}.` : `Depuis le ${shortDate(oldest)}.`,
			deadline: late ? `En retard de ${ageDays} jours` : critical ? "Aujourd'hui" : "Cette semaine",
			tone: late ? "late" : "normal",
			action: copy.action,
			signals: arr
		};
	}).sort((a, b) => toneRank$1(a.tone) - toneRank$1(b.tone) || oldestOfSignals(a.signals).localeCompare(oldestOfSignals(b.signals)));
	const auto = [...autoByType].map(([type, count]) => ({
		type,
		count
	})).sort((a, b) => b.count - a.count);
	const hebdo = [...hebdoByType].map(([type, count]) => ({
		type,
		count
	})).sort((a, b) => b.count - a.count);
	return {
		urgent,
		vous,
		technique,
		auto,
		autoTotal: auto.reduce((t, x) => t + x.count, 0),
		hebdo
	};
}
function minDays(l, startOf, now) {
	return Math.min(...l.signals.map((s) => daysUntilStart(startOf(s), now) ?? 7));
}
var toneRank$1 = (t) => t === "urgent" ? 0 : t === "late" ? 1 : 2;
var oldestOfSignals = (arr) => arr.reduce((m, s) => s.detected_at < m ? s.detected_at : m, arr[0].detected_at);
var clean$1 = (s) => s.replace(/[\u2014\u2013]/g, ",").replace(/\s+/g, " ").trim();
var firstText = (...v) => v.map((x) => typeof x === "string" ? x.trim() : "").find((x) => x) ?? "";
/** Nom d'un élément (annonce, extrait, membre) pour l'email ; lien de la file. */
function elementOf(s, sits, link) {
	const m = s.metadata ?? {};
	const sitId = sitIdOf(s);
	const sit = sitId ? sits.get(sitId) : void 0;
	const head = sitId ? [firstText(sit?.title, m.sit_title, m.title) || "Annonce sans titre", firstText(sit?.city, m.city)].filter(Boolean).join(", ") : firstText(m.title, m.sit_title, m.first_name, m.city, m.excerpt, Array.isArray(m.messages) ? m.messages[0]?.text : "");
	const quote = s.signal_type.startsWith("alma_") && Array.isArray(m.messages) ? firstText(...m.messages.map((x) => x?.text)) : "";
	const base = clean$1(head || SIGNAL_TYPES[s.signal_type]?.label || "Élément");
	return {
		label: (quote && !base.includes(quote.slice(0, 40)) ? `${base} : « ${clean$1(quote).slice(0, 160)} »` : base).slice(0, 240),
		link: typeof m.admin_url === "string" && m.admin_url.startsWith("https://guardiens.fr/admin") ? m.admin_url.replace("https://guardiens.fr", "") : elementLinkOf(s) ?? link
	};
}
/**
* Lot ADM16 (lot 4 de l'arène, lot A E5) : lien vers l'élément même,
* l'annonce (?sit=), le besoin (?mission=), la fiche du membre (?user=).
* null quand le signal ne nomme aucun élément : la ligne garde sa file.
*/
function elementLinkOf(s) {
	const m = s.metadata ?? {};
	const enc = encodeURIComponent;
	if (typeof m.profile_id === "string" && m.profile_id) return `/admin/users?user=${enc(m.profile_id)}`;
	const sitId = sitIdOf(s);
	if (sitId) return `/admin/listings?sit=${enc(sitId)}`;
	if (!s.entity_id) return null;
	if (s.entity_type === "small_mission" || s.entity_type === "mission") return `/admin/small-missions?mission=${enc(s.entity_id)}`;
	if (s.entity_type === "profile") return `/admin/users?user=${enc(s.entity_id)}`;
	return null;
}
/** Éléments distincts d'une ligne (deux candidatures d'une annonce = une annonce). */
function elementsOf(arr, sits, link) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const s of arr) {
		const e = elementOf(s, sits, link);
		const k = `${e.label}|${e.link}`;
		if (seen.has(k)) continue;
		seen.add(k);
		out.push(e);
	}
	return out;
}
var minDate = (arr) => arr.filter((x) => typeof x === "string" && x.length > 0).sort()[0] ?? null;
/**
* Liste de travail : une ligne par type d'élément à traiter, dans l'ordre des
* familles (WORK_FAMILY_ORDER). Même résultat pour la vue d'ensemble et
* pour l'email du matin.
*/
function buildWorkList(raw, now = Date.now()) {
	const sources = raw?.sources ?? {};
	const unavailable = WORK_SOURCES.filter((k) => sources[k] === false);
	const signals = Array.isArray(raw?.signals) ? raw.signals : [];
	const sits = new Map((Array.isArray(raw?.sits) ? raw.sits : []).map((s) => [s.id, s]));
	const queuesOk = sources.queues !== false;
	const healthOk = sources.health !== false;
	const queues = Array.isArray(raw?.queues) ? raw.queues : [];
	const pilotage = buildPilotage(queuesOk ? signals.filter((s) => !QUEUE_COVERED_TYPES.has(s.signal_type)) : signals, sits, now);
	const items = [];
	for (const c of Array.isArray(raw?.health) ? raw.health : []) {
		if (!c || typeof c.key !== "string" || c.state !== "alert") continue;
		const link = typeof c.link === "string" && c.link.startsWith("/admin") ? c.link : "/admin";
		items.push({
			key: `site:${c.key}`,
			family: "site",
			type: `health:${c.key}`,
			title: HEALTH_TITLES[c.key] ?? `Vérifier : ${c.label}`,
			detail: clean$1(typeof c.detail === "string" && c.detail ? c.detail : c.label),
			deadline: "Aujourd'hui",
			tone: "urgent",
			action: "Voir",
			signals: [],
			link,
			waitingSince: null,
			startDate: null,
			count: 1,
			elements: []
		});
	}
	const techByType = /* @__PURE__ */ new Map();
	for (const s of pilotage.technique) {
		if (s.severity !== "critical" || healthOk && HEALTH_COVERED_TYPES.has(s.signal_type) || !hasDestination(s.signal_type, "daily_email")) continue;
		techByType.set(s.signal_type, [...techByType.get(s.signal_type) ?? [], s]);
	}
	for (const [type, arr] of techByType) {
		const c = workCopy(type);
		const oldest = oldestOfSignals(arr);
		items.push({
			key: `site:${type}`,
			family: "site",
			type,
			title: c.title(arr.length),
			detail: `Signal ouvert depuis le ${shortDate(oldest)}.`,
			deadline: "Aujourd'hui",
			tone: "urgent",
			action: c.action,
			signals: arr,
			link: c.link,
			waitingSince: oldest,
			startDate: null,
			count: arr.length,
			elements: elementsOf(arr, sits, c.link)
		});
	}
	for (const l of pilotage.urgent) {
		const c = workCopy(l.type);
		items.push({
			...l,
			family: "depart",
			link: c.link,
			waitingSince: oldestOfSignals(l.signals),
			startDate: minDate(l.signals.map((s) => {
				const id = sitIdOf(s);
				return (id ? sits.get(id)?.start_date : null) ?? s.metadata?.start_date ?? null;
			})),
			count: l.signals.length,
			elements: elementsOf(l.signals, sits, c.link)
		});
	}
	for (const q of queues) {
		const def = QUEUE_COPY[q?.key];
		const count = Number(q?.count ?? 0);
		if (!def || !Number.isFinite(count) || count <= 0) continue;
		const covered = signals.filter((x) => QUEUE_COVERED_BY[x.signal_type] === q.key);
		const family = def.family ?? "membres";
		items.push({
			key: `${family}:${q.key}`,
			family,
			type: `queue:${q.key}`,
			title: def.title(count),
			detail: family !== "membres" ? q.oldest ? `La plus ancienne date du ${shortDate(q.oldest)}.` : "À lire dans le journal des erreurs." : q.oldest ? `Le plus ancien attend depuis le ${shortDate(q.oldest)}.` : "Un membre attend votre réponse.",
			deadline: "Aujourd'hui",
			tone: "normal",
			action: "Répondre",
			signals: [],
			link: def.link,
			waitingSince: q.oldest ?? null,
			startDate: null,
			count,
			elements: elementsOf(covered, sits, def.link)
		});
	}
	for (const l of pilotage.vous) {
		const c = workCopy(l.type);
		items.push({
			...l,
			family: "vous",
			link: c.link,
			waitingSince: oldestOfSignals(l.signals),
			startDate: null,
			count: l.signals.length,
			elements: elementsOf(l.signals, sits, c.link)
		});
	}
	const failed = Number(raw?.relances_failed_7d ?? 0);
	if (sources.relances !== false && Number.isFinite(failed) && failed > 0) items.push({
		key: "relances:failed",
		family: "relances",
		type: "relances_failed",
		title: `Vérifier ${failed} ${n(failed, "relance automatique en échec", "relances automatiques en échec")}`,
		detail: "Sur 7 jours : le membre n'a pas reçu son rappel.",
		deadline: "Cette semaine",
		tone: "normal",
		action: "Vérifier",
		signals: [],
		link: "/admin/emails",
		waitingSince: null,
		startDate: null,
		count: failed,
		elements: []
	});
	return {
		...pilotage,
		items: items.sort((a, b) => WORK_FAMILY_ORDER.indexOf(a.family) - WORK_FAMILY_ORDER.indexOf(b.family)),
		unavailable,
		sits,
		health: Array.isArray(raw?.health) ? raw.health : [],
		generatedAt: typeof raw?.generated_at === "string" ? raw.generated_at : null
	};
}
/** « signaux, état du site » : sources en échec, dites en clair. */
var unavailableSentence = (u) => u.length === 0 ? "" : `Lecture impossible : ${u.map((k) => WORK_SOURCE_LABELS[k]).join(", ")}. La liste est incomplète.`;
/** Libellés courts des situations suivies par les relances. */
var AUTO_LABELS = {
	pending_application: {
		one: "candidature relancée auprès du propriétaire",
		many: "candidatures relancées auprès du propriétaire"
	},
	stale_draft: {
		one: "brouillon",
		many: "brouillons"
	},
	stalled_discussion: {
		one: "discussion à l'arrêt",
		many: "discussions à l'arrêt"
	},
	owner_sit_unconfirmed: {
		one: "garde à confirmer",
		many: "gardes à confirmer"
	}
};
/** « 18 candidatures sans réponse, 12 brouillons, 7 discussions à l'arrêt ». */
function autoBreakdown(auto) {
	return auto.map(({ type, count }) => {
		const l = AUTO_LABELS[type];
		return l ? `${count} ${count > 1 ? l.many : l.one}` : `${count} ${SIGNAL_TYPES[type]?.label ?? type}`;
	}).join(", ");
}
/** Libellés de la synthèse du lundi. */
var HEBDO_LABELS = {
	dormant_sitter: "gardiens dormants",
	affinity_onboarding_stale: "onboarding inachevé",
	city_coverage_gap: "couverture des villes",
	city_seo_tension: "tension SEO des villes",
	alma_unanswered: "questions sans réponse d'Alma",
	suspicious_account: "candidatures dans l'heure qui suit l'inscription"
};
function hebdoBreakdown(hebdo) {
	return hebdo.map(({ type, count }) => `${HEBDO_LABELS[type] ?? SIGNAL_TYPES[type]?.label ?? type} (${count})`).join(", ");
}
/**
* Lot VE-1 (15/11/2026, maquette validée par Jérémie) : la vue d'ensemble
* montre une ligne par personne ou par annonce, et son bouton fait le geste
* sur place (« Écrire à Ludmila », « Prévenir les 2 gardiens »). Module pur :
* il déplie la liste de travail (une ligne par type, lue aussi par l'email du
* matin) en gestes, les range en deux temps (aujourd'hui, cette semaine) et
* fusionne les signaux d'Alma d'un même membre.
* Lot VE-6 (24/11/2026) : une annonce tient sur une seule ligne, tous types
* de signaux confondus, et son bouton fait un geste faisable en un clic.
*/
/** Lot VE-6 : signaux de garde auxquels on répond par un message au propriétaire. */
var OWNER_WRITE_TYPES = /* @__PURE__ */ new Set([
	"owner_sit_unconfirmed",
	"stalled_discussion",
	"pending_application"
]);
/** Signaux d'Alma auxquels on répond par un message au membre. */
var ALMA_WRITE_TYPES = /* @__PURE__ */ new Set([
	"alma_frustration",
	"alma_bug_report",
	"alma_churn"
]);
var DAY = 864e5;
var str = (v) => typeof v === "string" && v.trim() ? v.trim() : "";
var clean = (s) => s.replace(/[\u2014\u2013]/g, ",").replace(/\s+/g, " ").trim();
var profileOf = (s) => str(s.metadata?.profile_id) || (s.entity_type === "profile" ? str(s.entity_id) : "");
var isToday = (i) => i.tone !== "normal" || i.deadline.startsWith("Aujourd") || i.deadline.startsWith("Avant");
/** Jours sans réponse de la plus ancienne candidature d'une ligne : âge relevé à la détection plus le temps écoulé depuis. */
function unansweredDays(signals, now) {
	let max = 0;
	for (const s of signals) {
		if (s.signal_type !== "pending_application") continue;
		const hours = Number(s.metadata?.hours_since_created);
		const seen = new Date(s.detected_at).getTime();
		if (!Number.isFinite(hours) || Number.isNaN(seen)) continue;
		max = Math.max(max, Math.floor((hours * 36e5 + Math.max(0, now - seen)) / DAY));
	}
	return max;
}
var toneRank = (t) => t === "urgent" ? 0 : t === "late" ? 1 : 2;
var ROLE = {
	owner: "propriétaire",
	sitter: "gardien",
	both: "membre"
};
var PAGE = {
	"/owner-profile": "son profil propriétaire",
	"/sitter-profile": "son profil gardien",
	"/sits": "ses annonces",
	"/dashboard": "son tableau de bord",
	"/messages": "sa messagerie"
};
var longDay = (iso) => {
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("fr-FR", {
		weekday: "long",
		day: "numeric",
		month: "long",
		timeZone: "Europe/Paris"
	});
};
var dayMonth = (iso) => {
	const d = /* @__PURE__ */ new Date(`${iso.slice(0, 10)}T12:00:00Z`);
	return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long",
		timeZone: "Europe/Paris"
	});
};
var cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
/** « Aujourd'hui », « Depuis hier », « Depuis 4 jours ». */
function sinceLabel(iso, now) {
	const days = Math.max(0, Math.floor((now - new Date(iso).getTime()) / DAY));
	if (days === 0) return "Aujourd'hui";
	if (days === 1) return "Depuis hier";
	return `Depuis ${days} jours`;
}
function almaGesture(profileId, signals, family, today, now) {
	const types = new Set(signals.map((s) => s.signal_type));
	const meta = signals.map((s) => s.metadata ?? {});
	const pick = (k) => meta.map((m) => str(m[k])).find(Boolean) ?? "";
	const first = pick("first_name");
	const role = ROLE[pick("role")] ?? "";
	const city = pick("city");
	const messages = meta.flatMap((m) => Array.isArray(m.messages) ? m.messages : []);
	const quote = clean(messages.map((x) => str(x?.text)).find(Boolean) ?? pick("excerpt"));
	const hint = messages.map((x) => str(x?.bug_item)).find(Boolean) ?? "";
	const page = pick("page_path") || (messages.map((x) => str(x?.page_path)).find(Boolean) ?? "");
	const oldest = signals.reduce((m, s) => s.detected_at < m ? s.detected_at : m, signals[0].detected_at);
	const phrase = types.has("alma_churn") ? "pense à quitter Guardiens" : types.has("alma_frustration") ? "cherche de l'aide après un échange avec Alma" : "signale un problème à Alma";
	const who = [first || "Un membre", [role, city ? `à ${city}` : ""].filter(Boolean).join(" ")].filter(Boolean).join(", ");
	const where = page ? `, depuis ${PAGE[page] ?? `la page ${page}`}` : "";
	return {
		key: `alma:${profileId}`,
		bucket: today ? "today" : "week",
		family,
		title: `${who}${role || city ? "," : ""} ${phrase}`,
		detail: `${cap(longDay(oldest))}${where}.${hint ? ` Sujet : ${clean(hint)}.` : ""}`,
		quote: quote || void 0,
		chip: sinceLabel(oldest, now),
		tone: today ? "urgent" : "normal",
		kind: "write",
		actionLabel: first ? `Écrire à ${first}` : "Écrire au membre",
		links: [{
			label: "Sa fiche",
			to: `/admin/users?user=${encodeURIComponent(profileId)}`
		}, {
			label: "Les échanges avec Alma",
			to: "/admin/alma"
		}],
		signals,
		write: {
			userId: profileId,
			firstName: first,
			topic: types.has("alma_churn") ? "alma_churn" : "alma_help"
		},
		sort: new Date(oldest).getTime()
	};
}
function noApplicationGesture(sitId, signals, model, family, now) {
	const m = signals[0].metadata ?? {};
	const sit = model.sits.get(sitId);
	const title = clean(str(sit?.title) || str(m.sit_title) || "Annonce sans titre");
	const city = str(sit?.city) || str(m.sit_city) || str(m.city);
	const start = str(sit?.start_date) || str(m.start_date);
	const days = start ? daysUntilStart(start, now) : null;
	const eligible = Number(m.eligible_sitters_count ?? 0) || 0;
	const published = Number(m.days_since_published ?? 0) || 0;
	const today = days !== null && days <= 10;
	const named = city && !title.toLowerCase().includes(city.toLowerCase()) ? `${title}, ${city}` : title;
	const ownerId = str(m.owner_id);
	return {
		key: `sit:${sitId}`,
		bucket: today ? "today" : "week",
		family,
		title: `${named} : aucune candidature`,
		detail: [
			start && days !== null ? `Départ le ${dayMonth(start)}, ${departureLabel(days)}.` : "",
			published > 0 ? `Publiée il y a ${published} ${published > 1 ? "jours" : "jour"}.` : "",
			eligible > 0 ? `${eligible} ${eligible > 1 ? "gardiens" : "gardien"} à proximité, déjà prévenus compris.` : "Rayon de diffusion à élargir."
		].filter(Boolean).join(" "),
		chip: days !== null ? `Départ ${departureLabel(days)}` : "Cette semaine",
		tone: today ? "urgent" : "normal",
		kind: "broadcast",
		actionLabel: "Diffuser l'annonce",
		links: [{
			label: "L'annonce",
			to: `/admin/listings?sit=${encodeURIComponent(sitId)}`
		}],
		signals,
		secondaryWrite: ownerId ? {
			userId: ownerId,
			firstName: "",
			sitId,
			topic: "no_applications",
			label: "Écrire au propriétaire"
		} : void 0,
		sitId,
		type: "no_applications",
		daysToStart: days,
		sort: days ?? 9999
	};
}
/**
* Lot VE-7 : « titre, ville » d'une annonce dans le détail d'une ligne. Le
* titre saisi par le membre perd sa ponctuation finale, la ville n'est dite
* qu'une fois (« Garde de maison et d'animaux, à Puycelsi »).
*/
function sitLabel(title, city) {
	const t = clean(title).replace(/[\s.,;:!?…]+$/, "") || "Annonce sans titre";
	const c = clean(city).replace(/[\s.,;:]+$/, "");
	return c && !t.toLowerCase().includes(c.toLowerCase()) ? `${t}, ${c}` : t;
}
/** Lot VE-7 : titre d'une ligne qui porte une seule annonce, quand le titre par type compte (« de 1 propriétaire »). */
var LINE_TITLES = { owner_missing_coordinates: "Corriger le lieu du propriétaire à situer sur la carte" };
var bucketRank = (b) => b === "today" ? 0 : 1;
var byUrgency = (a, b) => bucketRank(a.bucket) - bucketRank(b.bucket) || toneRank(a.tone) - toneRank(b.tone) || a.sort - b.sort;
var sentence = (s) => /[.!?…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`;
/** Lot VE-6 : un signal dit en mots courts dans « Aussi : … ». */
var ALSO_WORDS = {
	stalled_discussion: (k) => `${k} ${k > 1 ? "discussions" : "discussion"} à l'arrêt`,
	pending_application: (k) => `${k} ${k > 1 ? "candidatures" : "candidature"} sans réponse`,
	owner_sit_unconfirmed: () => "garde à confirmer",
	owner_missing_coordinates: () => "lieu à situer",
	sit_published_zero_reach: () => "zéro gardien touché",
	no_applications: () => "annonce sans candidature",
	stale_draft: () => "brouillon en attente",
	repeated_republish: () => "annonce republiée à répétition"
};
/** « 3 discussions à l'arrêt, garde à confirmer » : les autres signaux de l'annonce. */
function alsoWords(signals) {
	const counts = /* @__PURE__ */ new Map();
	for (const s of signals) counts.set(s.signal_type, (counts.get(s.signal_type) ?? 0) + 1);
	return [...counts].map(([type, k]) => ALSO_WORDS[type] ? ALSO_WORDS[type](k) : clean((SIGNAL_TYPES[type]?.label ?? "autre signal").toLowerCase())).join(", ");
}
/** Signal principal d'une annonce : la diffusion, puis la cause, puis le verbe prioritaire, puis l'urgence. */
function mainOf(group) {
	return group.find((g) => g.kind === "broadcast") ?? group.find((g) => g.type === "owner_missing_coordinates") ?? SIT_ACTION_PRIORITY.map((t) => group.find((g) => g.type === t)).find(Boolean) ?? [...group].sort(byUrgency)[0];
}
/**
* Lot VE-6 : une ligne par annonce, tous types de signaux confondus. La ligne
* « aucune candidature » absorbe les autres et garde son comportement ; sinon
* le signal principal donne le titre et le bouton, le signal le plus pressé
* donne l'échéance (une annonce garde sa place dans « Aujourd'hui »).
*/
function mergeSitGestures(list) {
	const bySit = /* @__PURE__ */ new Map();
	for (const g of list) if (g.sitId) bySit.set(g.sitId, [...bySit.get(g.sitId) ?? [], g]);
	const out = [];
	for (const g of list) {
		const group = g.sitId ? bySit.get(g.sitId) ?? [g] : [g];
		if (group.length === 1) {
			out.push(g);
			continue;
		}
		if (group[0] !== g) continue;
		const main = mainOf(group);
		const others = group.filter((x) => x !== main);
		const timing = main.kind === "broadcast" ? main : [...group].sort(byUrgency)[0];
		const links = [...main.links, ...others.flatMap((x) => x.links)].filter((l, i, arr) => arr.findIndex((o) => o.to === l.to) === i);
		out.push({
			...main,
			bucket: timing.bucket,
			tone: timing.tone,
			chip: timing.chip,
			sort: timing.sort,
			detail: `${sentence(main.detail)} Aussi : ${alsoWords(others.flatMap((x) => x.signals))}.`,
			links,
			signals: [...main.signals, ...others.flatMap((x) => x.signals)],
			secondaryWrite: main.secondaryWrite ?? others.map((x) => x.secondaryWrite).find(Boolean)
		});
	}
	return out;
}
/**
* Lot VE-6 : une ligne de garde (garde à confirmer, discussion à l'arrêt,
* candidatures sans réponse) écrit au propriétaire en un clic quand les
* métadonnées donnent owner_id. La carte reste sous « Autres gestes ».
*/
function withOwnerWrite(g, model) {
	if (!g.sitId || g.kind !== "card" || !g.type || !OWNER_WRITE_TYPES.has(g.type)) return g;
	const withOwner = g.signals.find((s) => str(s.metadata?.owner_id));
	if (!withOwner) return g;
	const first = g.signals.map((s) => str(s.metadata?.owner_first_name)).find(Boolean) ?? "";
	const sit = model.sits.get(g.sitId);
	const meta = (k) => g.signals.map((s) => str(s.metadata?.[k])).find(Boolean) ?? "";
	return {
		...g,
		kind: "write",
		actionLabel: first ? `Écrire à ${first}` : "Écrire au propriétaire",
		moreActions: true,
		ownerWrite: {
			userId: str(withOwner.metadata?.owner_id),
			firstName: first,
			sitId: g.sitId,
			types: g.signals.map((s) => s.signal_type),
			applications: g.signals.filter((s) => s.signal_type === "pending_application").length,
			city: str(sit?.city) || meta("sit_city") || meta("city") || null,
			startDate: str(sit?.start_date) || meta("start_date") || null
		}
	};
}
/**
* Lot VE-6 : « Diffuser » seulement quand le propriétaire est là. Absent
* depuis plus de 14 jours (ownerAbsentDays), le bouton de la ligne « aucune
* candidature » écrit au propriétaire et la diffusion passe en lien. Présent,
* date inconnue ou lecture en échec (aucune entrée) : la ligne reste telle quelle.
*/
function applyOwnerAbsence(gestures, lastSeenBySit, now = Date.now()) {
	if (!lastSeenBySit || lastSeenBySit.size === 0) return gestures;
	return gestures.map((g) => {
		if (g.children) return {
			...g,
			children: applyOwnerAbsence(g.children, lastSeenBySit, now)
		};
		if (g.kind !== "broadcast" || !g.sitId || !g.secondaryWrite) return g;
		const days = ownerAbsentDays(lastSeenBySit.get(g.sitId), now);
		if (days === null) return g;
		return {
			...g,
			ownerAbsentDays: days,
			actionLabel: g.secondaryWrite.label,
			detail: `${sentence(g.detail)} ${ownerAbsenceLabel(days)}.`
		};
	});
}
/** Annonces des lignes « aucune candidature », lignes repliées comprises. */
function broadcastSitIds(gestures) {
	const ids = gestures.flatMap((g) => g.children ? broadcastSitIds(g.children) : g.kind === "broadcast" && g.sitId ? [g.sitId] : []);
	return [...new Set(ids)].sort();
}
/** Une ligne par personne ou par annonce, triée : aujourd'hui, puis cette semaine. */
function buildGestures(model, now = Date.now()) {
	if (!model) return [];
	const built = [];
	const alma = /* @__PURE__ */ new Map();
	for (const item of model.items) {
		if (item.signals.length === 0) {
			built.push({
				key: item.key,
				bucket: isToday(item) ? "today" : "week",
				family: item.family,
				title: item.title,
				detail: item.detail,
				chip: item.deadline,
				tone: item.tone,
				kind: "link",
				actionLabel: item.title.split(" ")[0] || "Ouvrir",
				link: item.link,
				links: [],
				signals: [],
				sort: item.waitingSince ? new Date(item.waitingSince).getTime() : now
			});
			continue;
		}
		const groups = /* @__PURE__ */ new Map();
		for (const s of item.signals) {
			const profile = profileOf(s);
			if (ALMA_WRITE_TYPES.has(s.signal_type) && profile) {
				const cur = alma.get(profile) ?? {
					signals: [],
					family: item.family,
					today: false
				};
				cur.signals.push(s);
				cur.today = cur.today || isToday(item);
				alma.set(profile, cur);
				continue;
			}
			const key = sitIdOf(s) ?? (profile || s.id);
			groups.set(key, [...groups.get(key) ?? [], s]);
		}
		for (const [key, signals] of groups) {
			const sitId = sitIdOf(signals[0]);
			if (item.type === "no_applications" && sitId) {
				built.push(noApplicationGesture(sitId, signals, model, item.family, now));
				continue;
			}
			const m = signals[0].metadata ?? {};
			const sit = sitId ? model.sits.get(sitId) : void 0;
			const label = sitId ? sitLabel(str(sit?.title) || str(m.sit_title), str(sit?.city) || str(m.city)) : clean(str(m.first_name) || str(m.title) || str(m.excerpt));
			const single = groups.size === 1;
			const own = elementLinkOf(signals[0]);
			const profile = profileOf(signals[0]);
			const first = str(m.first_name);
			if (item.type === "dormant_top_sitter" && profile) {
				const quiet = Number(m.days_since_last_application ?? 0) || 0;
				const reviews = Number(m.reviews_count ?? 0) || 0;
				built.push({
					key: `${item.key}:${key}`,
					bucket: isToday(item) ? "today" : "week",
					family: item.family,
					title: `${first || "Un gardien très apprécié"} a cessé de candidater`,
					detail: [
						reviews > 0 ? `${reviews} avis` : "",
						Number(m.avg_rating) ? `note de ${String(m.avg_rating).replace(".", ",")} sur 5` : "",
						quiet > 0 ? `dernière candidature il y a ${quiet} jours` : ""
					].filter(Boolean).join(", ").replace(/^./, (c) => c.toUpperCase()) + ".",
					chip: item.deadline,
					tone: item.tone,
					kind: "write",
					actionLabel: first ? `Écrire à ${first}` : "Écrire au gardien",
					links: own ? [{
						label: "Sa fiche",
						to: own
					}] : [],
					signals,
					write: {
						userId: profile,
						firstName: first,
						topic: "dormant_sitter"
					},
					moreActions: true,
					sort: new Date(signals[0].detected_at).getTime()
				});
				continue;
			}
			const stale = item.type === "pending_application" ? unansweredDays(signals, now) : 0;
			const overdue = stale >= 14;
			built.push({
				key: `${item.key}:${key}`,
				bucket: isToday(item) || overdue ? "today" : "week",
				family: item.family,
				sitId: sitId ?? void 0,
				type: item.type,
				title: LINE_TITLES[item.type] ?? (single ? item.title : workCopy(item.type).title(1)),
				detail: [label, single ? item.detail : ""].filter(Boolean).map(sentence).join(" "),
				chip: overdue ? `Sans réponse depuis ${stale} jours` : item.deadline,
				tone: overdue && item.tone === "normal" ? "late" : item.tone,
				kind: "card",
				actionLabel: item.action || "Traiter",
				links: own ? [{
					label: sitId ? "L'annonce" : "Sa fiche",
					to: own
				}] : [],
				signals,
				sort: new Date(signals[0].detected_at).getTime(),
				secondaryWrite: item.type === "suspicious_account" && profile ? {
					userId: profile,
					firstName: first,
					topic: "account_welcome",
					label: first ? `Écrire à ${first}` : "Écrire au membre"
				} : void 0
			});
		}
	}
	for (const [profileId, v] of alma) built.push(almaGesture(profileId, v.signals, v.family, v.today, now));
	const merged = mergeSitGestures(built).map((g) => withOwnerWrite(g, model));
	const isFar = (g) => g.kind === "broadcast" && g.daysToStart != null && g.daysToStart > 30;
	const far = merged.filter(isFar);
	const out = merged.filter((g) => !isFar(g));
	if (far.length === 1) out.push(far[0]);
	else if (far.length > 1) {
		far.sort((a, b) => a.sort - b.sort);
		const cities = far.map((g) => g.title.replace(/ : aucune candidature$/, "")).slice(0, 6);
		out.push({
			key: "sit:far",
			bucket: "week",
			family: far[0].family,
			title: `${far.length} autres annonces sans candidature`,
			detail: `Départs ${far[0].chip.replace(/^Départ /, "")} et au-delà : ${cities.join(" · ")}${far.length > cities.length ? "…" : ""}.`,
			chip: `${far[0].chip} et plus`,
			tone: "normal",
			kind: "more",
			actionLabel: `Afficher les ${far.length}`,
			links: [],
			signals: far.flatMap((g) => g.signals),
			children: far,
			sort: far[0].sort + 1e4
		});
	}
	return out.sort(byUrgency);
}
/** Lot ADM25 : nom court d'une famille, pour les pastilles du filtre. */
var FAMILY_SHORT = {
	site: "Site",
	depart: "Départs",
	membres: "Membres",
	vous: "À trancher",
	relances: "Relances"
};
/** Lot ADM25 : filtre de la liste par famille de geste ; null garde tout. */
function filterGestures(gestures, family) {
	return family ? gestures.filter((g) => g.family === family) : gestures;
}
/** Lot ADM25 : familles présentes dans la liste, dans l'ordre d'affichage, avec leur nombre de lignes. */
function familyCounts(gestures) {
	return WORK_FAMILY_ORDER.map((family) => ({
		family,
		count: gestures.filter((g) => g.family === family).length
	})).filter((f) => f.count > 0);
}
/** « 3 gestes aujourd'hui, 2 cette semaine. » */
function gesturesSentence(gestures) {
	const today = gestures.filter((g) => g.bucket === "today").length;
	const week = gestures.length - today;
	if (gestures.length === 0) return "Tout est à jour aujourd'hui.";
	const t = `${today} ${today > 1 ? "gestes" : "geste"} aujourd'hui`;
	const w = `${week} cette semaine`;
	return today > 0 && week > 0 ? `${t}, ${w}.` : today > 0 ? `${t}.` : `${week} ${week > 1 ? "gestes" : "geste"} cette semaine.`;
}
/**
* Lot ADM14 (lot 3 du plan de l'arène admin du 09/11/2026) : la liste de
* travail est lue une fois (public.admin_work_list, mise en forme par
* buildWorkList) et partagée par la vue d'ensemble, son état du site, la
* pastille du menu et le bouton du menu mobile. Rangée sous
* « admin_dashboard_snapshot » : toute carte d'action qui invalide ce préfixe
* rafraîchit aussi la pastille.
*/
var WORK_LIST_QUERY_KEY = ["admin_dashboard_snapshot", "work-list"];
async function fetchWorkList() {
	const { data, error } = await supabase.rpc("admin_work_list");
	if (error) {
		reportAdminReadError("Vue d'ensemble : liste de travail", error);
		throw error;
	}
	return buildWorkList(data);
}
/**
* @param adminConfirmed état admin déjà connu de l'appelant (AdminLayout le
* passe avant sa garde). Sinon, lu via useAdmin.
*/
function useWorkList(adminConfirmed) {
	const { user } = useAuth();
	const admin = useAdmin();
	const isAdmin = adminConfirmed ?? (admin.isAdmin && !admin.loading);
	const q = useQuery({
		queryKey: WORK_LIST_QUERY_KEY,
		queryFn: fetchWorkList,
		enabled: !!user?.id && isAdmin === true,
		staleTime: 3e4,
		refetchInterval: 12e4,
		refetchOnWindowFocus: true,
		retry: 1
	});
	const qc = useQueryClient();
	(0, import_react.useEffect)(() => {
		const onRefresh = () => {
			qc.invalidateQueries({ queryKey: WORK_LIST_QUERY_KEY }, { cancelRefetch: false });
		};
		window.addEventListener(ADMIN_BADGES_REFRESH_EVENT, onRefresh);
		return () => window.removeEventListener(ADMIN_BADGES_REFRESH_EVENT, onRefresh);
	}, [qc]);
	return {
		model: q.data ?? null,
		loading: q.isLoading,
		error: q.error
	};
}
/**
* Texte de la pastille unique : le nombre de lignes de la liste. « ? » quand
* la lecture échoue, ou quand une source manque et que la liste lue est vide
* (jamais un 0 trompeur) ; rien quand la liste est vide et complète.
*/
function workListBadgeText(model, failed) {
	if (!model) return failed ? "?" : null;
	const n = buildGestures(model).length;
	if (n === 0) return model.unavailable.length > 0 ? "?" : null;
	return String(n);
}
/** « 6 choses à faire » : ce que compte la pastille, dit en clair (survol et lecture d'écran). */
function workListCountText(n) {
	return n > 1 ? `${n} choses à faire` : `${n} chose à faire`;
}
/** Libellé de la pastille. */
function workListBadgeLabel(text) {
	if (text === "?") return "Liste de travail indisponible";
	return workListCountText(Number(text));
}
//#endregion
export { sitGroupLine as C, workListBadgeLabel as D, useWorkList as E, workListBadgeText as O, signalConfig as S, unavailableSentence as T, hasDestination as _, SIGNAL_ACTIONS as a, isSitStarted as b, SIT_TIMED_TYPES as c, broadcastSitIds as d, buildGestures as f, gesturesSentence as g, filterGestures as h, QUEUE_GROUP_LABELS as i, workListCountText as k, applyOwnerAbsence as l, familyCounts as m, AUTO_RELANCE_TEMPLATES as n, SIGNAL_TYPES as o, daysUntilStart as p, FAMILY_SHORT as r, SIT_ACTION_PRIORITY as s, ANIMATE_TYPES as t, autoBreakdown as u, hebdoBreakdown as v, sitGroupSummary as w, signalAction as x, isSitImminent as y };
