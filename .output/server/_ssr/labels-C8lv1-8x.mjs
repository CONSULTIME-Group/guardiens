//#region node_modules/.nitro/vite/services/ssr/assets/labels-C8lv1-8x.js
var EMPTY_FIELD_VALUE = "Non renseigné";
var SIT_STATUS_LABELS = {
	draft: "Brouillon",
	published: "Publiée",
	confirmed: "Confirmée",
	in_progress: "En cours",
	completed: "Terminée",
	cancelled: "Annulée",
	archived: "Archivée",
	expired: "Expirée"
};
var APPLICATION_STATUS_LABELS = {
	pending: "En attente",
	viewed: "Vue",
	discussing: "En discussion",
	accepted: "Acceptée",
	rejected: "Refusée",
	cancelled: "Annulée"
};
var MISSION_STATUS_LABELS = {
	open: "Ouverte",
	in_progress: "En cours",
	completed: "Terminée",
	cancelled: "Annulée"
};
var MISSION_RESPONSE_STATUS_LABELS = {
	pending: "En attente",
	accepted: "Acceptée",
	declined: "Déclinée",
	withdrawn: "Retirée"
};
var REPORT_STATUS_LABELS = {
	new: "Nouveau",
	pending: "Non traité",
	in_progress: "En cours",
	resolved: "Traité",
	dismissed: "Classé sans suite"
};
var REVIEW_STATUS_LABELS = {
	pending: "En attente",
	published: "Publié",
	approved: "Validé",
	rejected: "Refusé",
	hidden: "Masqué",
	en_attente: "En attente"
};
var VERIFICATION_STATUS_LABELS = {
	not_submitted: "Non soumise",
	pending: "En attente",
	verified: "Vérifiée",
	rejected: "Refusée",
	needs_review: "À revoir"
};
var ROLE_LABELS = {
	owner: "Propriétaire",
	sitter: "Gardien",
	both: "Propriétaire et gardien",
	admin: "Administrateur",
	moderator: "Modérateur",
	user: "Membre",
	pro_directory: "Annuaire des pros",
	pro: "Professionnel",
	competence: "Compétence"
};
var CLOSE_REASON_LABELS = {
	daily_limit: "Limite quotidienne atteinte",
	below_threshold: "Sous le seuil (40 %)",
	too_few_criteria: "Moins de 3 critères communs",
	disqualified: "Disqualification (allergie, refus)",
	off_topic: "Hors sujet",
	rate_limited: "Trop de messages rapprochés",
	unsafe: "Contenu inapproprié",
	unknown: "Motif inconnu",
	no_hard_criterion: "Aucun critère bloquant déclaré",
	sitter_children_not_accepted: "Enfants non acceptés par le gardien",
	sitter_pets_not_accepted: "Animaux accompagnants non acceptés",
	species_refused: "Espèce refusée par le gardien",
	allergy: "Allergie déclarée",
	migrated_to_profile: "Transférée vers le profil",
	auto_completed_after_date: "Clôturée après la date",
	expired: "Expirée",
	cancelled_by_owner: "Annulée par le propriétaire",
	found_elsewhere: "Solution trouvée ailleurs",
	other: "Autre motif"
};
var SURFACE_LABELS = {
	owner_dashboard: "Tableau de bord propriétaire",
	sitter_dashboard: "Tableau de bord gardien",
	search_listing: "Recherche d'annonces",
	search_sitters: "Recherche de gardiens",
	sit_detail: "Fiche d'annonce",
	sit_detail_alma: "Fiche d'annonce, encart Alma",
	applications: "Candidatures reçues",
	public_profile: "Profil public",
	messages: "Messagerie",
	public_sit_detail: "Fiche d'annonce publique",
	owner_applications_list: "Liste des candidatures (propriétaire)",
	application_modal: "Fenêtre de candidature",
	public_sitter_profile_rail: "Profil public de gardien, colonne",
	public_owner_profile_rail: "Profil public de propriétaire, colonne",
	profile_sitter_section_missing: "Profil gardien, critères à compléter",
	profile_owner_section_missing: "Profil propriétaire, critères à compléter",
	search_owner_listing_missing: "Recherche de gardiens, critères à compléter",
	search_listing_missing: "Recherche d'annonces, critères à compléter",
	sits_list_sitter: "Mes gardes (gardien)",
	favorites_sits: "Annonces favorites",
	owner_dashboard_applications_featured: "Tableau de bord propriétaire, candidatures en avant"
};
var CONVERSATION_CONTEXT_LABELS = {
	sit_application: "Candidature",
	sitter_inquiry: "Question à un gardien",
	mission_help: "Aide entraide",
	owner_pitch: "Proposition à un propriétaire",
	helper_inquiry: "Question à un membre entraide"
};
var ALMA_FACT_TYPE_LABELS = {
	breed: "Race",
	species: "Espèce",
	city: "Ville",
	culture: "Culture",
	history: "Histoire",
	season: "Saison",
	tip: "Conseil"
};
var ALMA_REGISTER_LABELS = {
	warm: "Chaleureux",
	playful: "Enjoué",
	calm: "Posé",
	informative: "Informatif",
	encouraging: "Encourageant"
};
var ALMA_FREQUENCY_LABELS = {
	silent: "Silencieuse",
	low: "Discrète",
	balanced: "Équilibrée",
	talkative: "Bavarde"
};
var ERROR_SEVERITY_LABELS = {
	critical: "Critique",
	error: "Erreur",
	warning: "Alerte",
	info: "Information",
	low: "Faible",
	medium: "Moyenne",
	high: "Haute"
};
var CRON_STATUS_LABELS = {
	ok: "Normal",
	degraded: "Ralenti",
	critical: "En panne",
	succeeded: "Réussi",
	failed: "Échoué",
	running: "En cours"
};
var EMAIL_STATUS_LABELS = {
	pending: "En attente",
	sent: "Envoyé",
	failed: "Échoué",
	dlq: "Abandonné après essais",
	expired: "Expiré",
	deferred: "Différé",
	suppressed: "Bloqué (liste de suppression)",
	bounced: "Rejeté",
	cancelled: "Annulé",
	unsubscribed_category: "Désabonné de cette catégorie",
	delivered: "Livré",
	opened: "Ouvert",
	clicked: "Cliqué",
	complained: "Plainte spam"
};
/** Motifs de la liste de suppression (suppressed_emails.reason). */
var SUPPRESSION_REASON_LABELS = {
	bounce: "Rebond",
	bounced: "Rebond",
	complaint: "Plainte spam",
	unsubscribe: "Désabonnement",
	account_deleted: "Compte supprimé"
};
var suppressionReasonLabel = (k) => adminLabel(k, SUPPRESSION_REASON_LABELS);
/** Nom de modèle d'email : « Digest » devient « Résumé quotidien », clé inchangée. */
function templateDisplayName(name) {
	const c = cellValue(name);
	if (c === "·") return c;
	return digestToResume(c);
}
/**
* Traduction unique de « Digest » (A14) : la cadence d'origine est conservée,
* jamais ajoutée. « Digest hebdo » donne « Résumé hebdomadaire », « Digest
* quotidien » donne « Résumé quotidien », « Digest » seul donne « Résumé ».
*/
function digestToResume(text) {
	return text.replace(/\bDigest demandes d'analyse\b/g, "Résumé des demandes d'analyse").replace(/\bDigests? (hebdo|hebdomadaire)\b/g, "Résumé hebdomadaire").replace(/\bdigests? (hebdo|hebdomadaire)\b/g, "résumé hebdomadaire").replace(/\bDigests? quotidiens?\b/g, "Résumé quotidien").replace(/\bdigests? quotidiens?\b/g, "résumé quotidien").replace(/\bDigests?\b/g, "Résumé").replace(/\bdigests?\b/g, "résumé");
}
var AUDIT_ACTION_LABELS = {
	publish_on_behalf: "Publication d'un brouillon à la place du propriétaire",
	hide_listing: "Annonce masquée",
	restore_listing: "Annonce remise en ligne",
	suspend_user: "Suspension de compte",
	update_admin_note: "Note interne modifiée",
	unsuspend_user: "Levée de suspension",
	delete_user: "Suppression de compte",
	change_role: "Changement de rôle",
	verify_identity: "Vérification d'identité",
	reject_identity: "Refus d'identité",
	listing_delete: "Suppression d'annonce",
	moderate_report: "Traitement de signalement",
	delete_listing: "Suppression d'annonce",
	resolve_dispute: "Traitement de contestation",
	send_message: "Message envoyé",
	unblock_email: "Déblocage d'adresse",
	small_mission_hide: "Masquage d'une demande d'entraide",
	small_mission_close: "Clôture d'une demande d'entraide par l'équipe",
	small_mission_delete: "Suppression d'une demande d'entraide",
	hide_duplicate_mission: "Masquage d'un doublon d'entraide",
	gdpr_account_erasure: "Effacement de compte (RGPD)",
	gdpr_request_recorded: "Demande d'effacement enregistrée (RGPD)",
	llm_refusal_cleanup: "Nettoyage des refus de l'assistant",
	content_ai_generate: "Génération de contenu assistée",
	content_ai_image_repatriate: "Rapatriement d'images générées",
	coordinate_backfill: "Complément des coordonnées",
	owner_notification_backfill: "Rattrapage des notifications propriétaires",
	email_apology_sent: "Email d'excuse envoyé",
	feature_flag_toggle: "Changement de réglage",
	setting_update: "Modification d'un paramètre",
	suspend_account: "Suspension de compte",
	reactivate_account: "Réactivation de compte",
	resend_signup_confirmation: "Email de confirmation renvoyé",
	view_conversation_thread: "Lecture d'une conversation",
	review_show: "Avis remis en ligne",
	release_projet: "Projet diffusé avant la date prévue",
	association_publish: "Association publiée",
	association_unpublish: "Association dépubliée",
	association_archive: "Association archivée",
	association_consent_requested: "Accord photos demandé",
	association_consent_granted: "Accord photos reçu",
	association_consent_refused: "Accord photos refusé",
	contact_message_en_cours: "Message de contact pris en charge",
	contact_message_closed: "Message de contact clos",
	contact_message_replied: "Message de contact marqué répondu",
	experience_verified: "Expérience validée",
	toggle_super_gardien: "Super gardien modifié",
	identity_approved: "Identité validée",
	identity_rejected: "Identité refusée",
	admin_note_update: "Note interne modifiée"
};
var AUDIT_ENTITY_LABELS = {
	association: "Association",
	contact_message: "Message de contact",
	conversation: "Conversation",
	small_mission: "Demande d'entraide",
	profiles_bulk: "Profils (lot)",
	profile: "Profil",
	application: "Candidature",
	breed: "Race",
	sit: "Annonce",
	review: "Avis",
	report: "Signalement",
	article: "Article",
	feature_flag: "Réglage",
	email: "Email",
	user: "Membre"
};
var ARTICLE_CATEGORY_LABELS = {
	thematique: "Thématique",
	guide_ville: "Guide de ville",
	guide_central: "Guide central"
};
var SPECIES_LABELS = {
	dog: "Chiens",
	cat: "Chats",
	horse: "Chevaux",
	bird: "Oiseaux",
	rodent: "Rongeurs",
	fish: "Poissons",
	reptile: "Reptiles",
	farm_animal: "Animaux de ferme",
	nac: "NAC"
};
var SEGMENT_LABELS = {
	listing_proximity: "Annonces à proximité",
	owner_activation: "Activation des propriétaires",
	sitter_activation: "Activation des gardiens",
	reactivation: "Réactivation",
	mutual_aid: "Entraide",
	proximity: "Proximité",
	tous: "Tous les membres",
	proprios: "Propriétaires",
	gardiens: "Gardiens"
};
var CAMPAIGN_LABELS = {
	listing_proximity: "Annonces à proximité",
	owner_activation: "Activation des propriétaires",
	entraide_ligne: "Phrase d'entraide",
	entraide_ligne_relance: "Relance de la phrase d'entraide",
	entraide_ligne_nouveaux: "Phrase d'entraide, nouveaux disponibles",
	sitter_daily_digest: "Résumé quotidien gardiens",
	mission_daily_digest: "Résumé quotidien entraide",
	mutual_aid_weekly_digest: "Résumé hebdomadaire entraide",
	discover_mutual_aid: "Découverte de l'entraide",
	onboarding_j1: "Accueil, premier jour",
	seasonal_nurture: "Relance saisonnière",
	owner_no_sit: "Propriétaires sans annonce",
	partage_communaute: "Partage à la communauté",
	mission_nudge_feedback: "Relance retour d'entraide",
	mission_nudge_no_response: "Relance entraide sans réponse",
	dormant_sitter: "Gardiens inactifs",
	owner_departure_question: "Question de départ aux propriétaires"
};
var EVENT_LABELS = {
	signup_started: "Inscription commencée",
	signup_form_viewed: "Formulaire d'inscription vu",
	signup_form_submitted: "Formulaire d'inscription envoyé",
	signup_form_blocked: "Formulaire d'inscription bloqué",
	signup_email_confirmed: "Email d'inscription confirmé",
	signup_failed: "Inscription échouée",
	signup_completed: "Inscription terminée",
	onboarding_completed: "Accueil terminé",
	first_login: "Première connexion",
	page_view: "Page vue",
	sit_viewed: "Annonce vue",
	sit_published: "Annonce publiée",
	application_sent: "Candidature envoyée",
	dashboard_star_seen: "Carte vedette vue",
	dashboard_star_cta_clicked: "Bouton de la carte vedette cliqué",
	dashboard_block_seen: "Bloc de l'accueil vu",
	dashboard_block_clicked: "Bloc de l'accueil cliqué",
	dashboard_alert_zone_seen: "Carte « Votre zone d'alerte » vue",
	movement_view: "Bandeau « ce qui a bougé » vu",
	movement_click: "Tuile « ce qui a bougé » cliquée",
	owner_publish_cta_clicked: "Bouton « Publier mon annonce de garde » cliqué",
	alma_whisper_card_clicked: "Carte d'Alma d'un profil public cliquée",
	alma_opened: "Alma ouverte",
	alma_bubble_shown: "Bulle d'Alma affichée",
	alma_bubble_clicked: "Bulle d'Alma cliquée"
};
var PROFILE_FIELD_LABELS = {
	animal_types: "Espèces acceptées",
	work_during_sit: "Présence pendant la garde",
	availability_during: "Disponibilité pendant la garde",
	presence_expected: "Présence attendue",
	lifestyle: "Rythme et ambiance",
	life_pace: "Rythme de vie",
	has_vehicle: "Véhicule",
	has_license: "Permis de conduire",
	car_required: "Véhicule nécessaire",
	languages: "Langues",
	bio: "Présentation",
	avatar_url: "Photo de profil",
	postal_code: "Code postal",
	city: "Ville",
	identity_verified: "Identité vérifiée",
	profile_completion: "Complétion du profil",
	search_radius_km: "Rayon de recherche",
	interests: "Centres d'intérêt",
	competences: "Compétences",
	experience_years: "Années d'expérience",
	children_ok: "Enfants acceptés",
	sitter_pets_ok: "Animaux accompagnants",
	allergies: "Allergies",
	gallery: "Galerie",
	created_at: "Date d'inscription",
	last_seen_at: "Dernière visite"
};
var ALL = [
	SIT_STATUS_LABELS,
	APPLICATION_STATUS_LABELS,
	MISSION_STATUS_LABELS,
	MISSION_RESPONSE_STATUS_LABELS,
	REPORT_STATUS_LABELS,
	REVIEW_STATUS_LABELS,
	VERIFICATION_STATUS_LABELS,
	ROLE_LABELS,
	CLOSE_REASON_LABELS,
	SURFACE_LABELS,
	CONVERSATION_CONTEXT_LABELS,
	ALMA_FACT_TYPE_LABELS,
	ALMA_REGISTER_LABELS,
	ALMA_FREQUENCY_LABELS,
	ERROR_SEVERITY_LABELS,
	CRON_STATUS_LABELS,
	EMAIL_STATUS_LABELS,
	SUPPRESSION_REASON_LABELS,
	AUDIT_ACTION_LABELS,
	ARTICLE_CATEGORY_LABELS,
	SPECIES_LABELS,
	SEGMENT_LABELS,
	AUDIT_ENTITY_LABELS,
	CAMPAIGN_LABELS,
	EVENT_LABELS,
	PROFILE_FIELD_LABELS,
	{
		applies_since: "Date de bascule",
		flag_off: "Réglage désactivé",
		admin_dashboard_snapshot: "Synthèse du tableau de bord",
		admin_action_logs: "Journal d'audit",
		admin_signals_active: "Signaux du tableau de bord",
		admin_signal_city_seo_tension: "Signal de tension SEO par ville",
		affinity_min_common_criteria: "Affinité, critères communs minimum",
		affinity_min_score_percent: "Affinité, score minimum",
		close_orphan_emails: "Emails de clôture des candidatures orphelines",
		rel1_draft_almost_ready: "Email « Votre annonce est presque prête »",
		rel1_owner_silent: "Seconde relance du propriétaire et message au candidat",
		cp_relance_max: "Relances du code postal, maximum",
		mandatory_affinity_onboarding: "Questionnaire d'affinité obligatoire",
		species_filter_blocking: "Filtre d'espèces bloquant",
		enabled: "Activé",
		skipped: "Ignoré"
	},
	{
		sit_id: "Annonce",
		user_id: "Membre",
		owner_id: "Propriétaire",
		sitter_id: "Gardien",
		mission_id: "Demande d'entraide",
		created_at: "Créé le",
		updated_at: "Modifié le",
		status: "Statut",
		count: "Nombre",
		surface: "Surface",
		species: "Espèce",
		role: "Rôle",
		season: "Saison",
		month: "Mois"
	}
];
/** Rend lisible une clé inconnue : « no_hard_criterion » devient « No hard criterion ». */
function humanizeKey(key) {
	const s = key.replace(/[_\-.]+/g, " ").replace(/\s+/g, " ").trim();
	return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "·";
}
/**
* Libellé français d'une clé technique. Cherche d'abord dans le dictionnaire
* indiqué, puis dans tous, puis humanise. Jamais de clé brute à l'écran.
*/
function adminLabel(key, dict) {
	if (key === null || key === void 0 || String(key).trim() === "") return "·";
	const k = String(key).trim();
	const low = k.toLowerCase();
	if (dict) {
		if (dict[k]) return dict[k];
		if (dict[low]) return dict[low];
	}
	for (const d of ALL) {
		if (d[k]) return d[k];
		if (d[low]) return d[low];
	}
	return humanizeKey(k);
}
/** Libellés par famille : dictionnaire propre d'abord, puis repli commun. */
var family = (dict) => (key) => adminLabel(key, dict);
var reasonLabel = family(CLOSE_REASON_LABELS);
var conversationTypeLabel = family(CONVERSATION_CONTEXT_LABELS);
var profileFieldLabel = family(PROFILE_FIELD_LABELS);
var segmentLabel = family(SEGMENT_LABELS);
var campaignLabel = family(CAMPAIGN_LABELS);
var auditActionLabel = family(AUDIT_ACTION_LABELS);
var auditEntityLabel = family(AUDIT_ENTITY_LABELS);
/** Valeur vide unique pour un tableau : « · ». */
function cellValue(v) {
	if (v === null || v === void 0) return "·";
	const s = String(v).trim();
	if (s === "" || s === "," || s === "—" || s === "–" || s === "-") return "·";
	return s;
}
/** Valeur vide unique pour une fiche : « Non renseigné ». */
function fieldValue(v) {
	const c = cellValue(v);
	return c === "·" ? EMPTY_FIELD_VALUE : c;
}
/** Nom d'un membre renvoyé par une RPC : un tiret seul devient « Membre ». */
function memberName(v) {
	const c = cellValue(v);
	return c === "·" ? "Membre" : c;
}
var WORDS = [
	[/\bFeedback\b/g, "Retour"],
	[/\bfeedback\b/g, "retour"],
	[/\bBounces?\b/g, "Rebond"],
	[/\bbounces?\b/g, "rebond"],
	[/\bFunnel\b/g, "Entonnoir"],
	[/\bfunnel\b/g, "entonnoir"],
	[/\bCTA\b/g, "bouton d'action"]
];
/** Texte venu de la base (nom de tâche, sujet prérempli) : mots anglais traduits. */
function displayText(v) {
	const c = cellValue(v);
	if (c === "·") return c;
	return WORDS.reduce((acc, [re, fr]) => acc.replace(re, fr), digestToResume(c)).replace(/\b[a-z]+(?:_[a-z0-9]+)+\b/g, (k) => {
		const l = adminLabel(k);
		return `« ${l.charAt(0).toLocaleLowerCase("fr-FR")}${l.slice(1)} »`;
	});
}
/** Sujets fixes posés par le code (catégories techniques), seuls traduits sur Messages contact. */
var CONTACT_SUBJECT_CATEGORIES = { "Feedback utilisateur": "Retour utilisateur" };
/** Sujet de message contact : catégorie technique traduite, texte de membre laissé tel quel. */
function contactSubjectLabel(subject) {
	if (!subject) return "·";
	return CONTACT_SUBJECT_CATEGORIES[subject.trim()] ?? subject;
}
//#endregion
export { fieldValue as C, segmentLabel as D, reasonLabel as E, suppressionReasonLabel as O, displayText as S, profileFieldLabel as T, auditActionLabel as _, CLOSE_REASON_LABELS as a, contactSubjectLabel as b, MISSION_RESPONSE_STATUS_LABELS as c, ROLE_LABELS as d, SIT_STATUS_LABELS as f, adminLabel as g, VERIFICATION_STATUS_LABELS as h, AUDIT_ACTION_LABELS as i, templateDisplayName as k, MISSION_STATUS_LABELS as l, SURFACE_LABELS as m, ALMA_REGISTER_LABELS as n, EMPTY_FIELD_VALUE as o, SPECIES_LABELS as p, APPLICATION_STATUS_LABELS as r, ERROR_SEVERITY_LABELS as s, ALMA_FACT_TYPE_LABELS as t, REPORT_STATUS_LABELS as u, auditEntityLabel as v, memberName as w, conversationTypeLabel as x, campaignLabel as y };
