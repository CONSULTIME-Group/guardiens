/**
 * Lot A11 : dictionnaire unique des libellés de l'espace admin.
 * Toute clé technique affichée à l'écran passe par `adminLabel`, qui ne
 * renvoie jamais la clé brute : une clé inconnue devient une phrase lisible.
 */

export const EMPTY_TABLE_VALUE = "·";
export const EMPTY_FIELD_VALUE = "Non renseigné";

type Dict = Record<string, string>;

export const SIT_STATUS_LABELS: Dict = {
  draft: "Brouillon",
  published: "Publiée",
  confirmed: "Confirmée",
  in_progress: "En cours",
  completed: "Terminée",
  cancelled: "Annulée",
  archived: "Archivée",
  expired: "Expirée",
};

export const APPLICATION_STATUS_LABELS: Dict = {
  pending: "En attente",
  viewed: "Vue",
  discussing: "En discussion",
  accepted: "Acceptée",
  rejected: "Refusée",
  cancelled: "Annulée",
};

export const MISSION_STATUS_LABELS: Dict = {
  open: "Ouverte",
  in_progress: "En cours",
  completed: "Terminée",
  cancelled: "Annulée",
};

export const MISSION_RESPONSE_STATUS_LABELS: Dict = {
  pending: "En attente",
  accepted: "Acceptée",
  declined: "Déclinée",
  withdrawn: "Retirée",
};

export const REPORT_STATUS_LABELS: Dict = {
  new: "Nouveau",
  pending: "Non traité",
  in_progress: "En cours",
  resolved: "Traité",
  dismissed: "Classé sans suite",
};

export const REVIEW_STATUS_LABELS: Dict = {
  pending: "En attente",
  published: "Publié",
  approved: "Validé",
  rejected: "Refusé",
  hidden: "Masqué",
  en_attente: "En attente",
};

export const VERIFICATION_STATUS_LABELS: Dict = {
  not_submitted: "Non soumise",
  pending: "En attente",
  verified: "Vérifiée",
  rejected: "Refusée",
  needs_review: "À revoir",
};

export const ANALYSIS_REQUEST_STATUS_LABELS: Dict = {
  new: "Nouvelle",
  in_progress: "En cours",
  done: "Traitée",
  archived: "Archivée",
};

export const ANALYSIS_REQUEST_TYPE_LABELS: Dict = {
  city: "Ville",
  breed: "Race",
  articles: "Article",
  guide: "Guide local",
  walk: "Balade",
  pro_directory: "Annuaire",
  competence: "Compétence",
  places: "Lieux",
  other: "Autre",
};

export const ROLE_LABELS: Dict = {
  owner: "Propriétaire",
  sitter: "Gardien",
  both: "Propriétaire et gardien",
  admin: "Administrateur",
  moderator: "Modérateur",
  user: "Membre",
  pro_directory: "Annuaire des pros",
  pro: "Professionnel",
  competence: "Compétence",
};

export const CLOSE_REASON_LABELS: Dict = {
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
  other: "Autre motif",
};

export const SURFACE_LABELS: Dict = {
  owner_dashboard: "Tableau de bord propriétaire",
  sitter_dashboard: "Tableau de bord gardien",
  search_listing: "Recherche d'annonces",
  search_sitters: "Recherche de gardiens",
  sit_detail: "Fiche d'annonce",
  sit_detail_alma: "Fiche d'annonce, encart Alma",
  applications: "Candidatures reçues",
  public_profile: "Profil public",
  messages: "Messagerie",
  // Lot ADM17 (lot C AF2) : surfaces lues en base le 09/11/2026.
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
  owner_dashboard_applications_featured: "Tableau de bord propriétaire, candidatures en avant",
};

export const CONVERSATION_CONTEXT_LABELS: Dict = {
  sit_application: "Candidature",
  sitter_inquiry: "Question à un gardien",
  mission_help: "Aide entraide",
  owner_pitch: "Proposition à un propriétaire",
  helper_inquiry: "Question à un membre entraide",
};

export const ALMA_FACT_TYPE_LABELS: Dict = {
  breed: "Race",
  articles: "Article",
  guide: "Guide local",
  walk: "Balade",
  pro_directory: "Annuaire",
  competence: "Compétence",
  species: "Espèce",
  city: "Ville",
  culture: "Culture",
  history: "Histoire",
  season: "Saison",
  tip: "Conseil",
};

export const ALMA_REGISTER_LABELS: Dict = {
  warm: "Chaleureux",
  playful: "Enjoué",
  calm: "Posé",
  informative: "Informatif",
  encouraging: "Encourageant",
};

export const ALMA_FREQUENCY_LABELS: Dict = {
  silent: "Silencieuse",
  low: "Discrète",
  balanced: "Équilibrée",
  talkative: "Bavarde",
};

export const ERROR_SEVERITY_LABELS: Dict = {
  critical: "Critique",
  error: "Erreur",
  warning: "Alerte",
  info: "Information",
  low: "Faible",
  medium: "Moyenne",
  high: "Haute",
};

export const CRON_STATUS_LABELS: Dict = {
  ok: "Normal",
  degraded: "Ralenti",
  critical: "En panne",
  succeeded: "Réussi",
  failed: "Échoué",
  running: "En cours",
};

export const EMAIL_STATUS_LABELS: Dict = {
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
  complained: "Plainte spam",
};

/** Motifs de la liste de suppression (suppressed_emails.reason). */
export const SUPPRESSION_REASON_LABELS: Dict = {
  bounce: "Rebond",
  bounced: "Rebond",
  complaint: "Plainte spam",
  unsubscribe: "Désabonnement",
  account_deleted: "Compte supprimé",
};
export const suppressionReasonLabel = (k: string | null | undefined) => adminLabel(k, SUPPRESSION_REASON_LABELS);

/** Nom de modèle d'email : « Digest » devient « Résumé quotidien », clé inchangée. */
export function templateDisplayName(name: string | null | undefined): string {
  const c = cellValue(name);
  if (c === EMPTY_TABLE_VALUE) return c;
  return digestToResume(c);
}

/**
 * Traduction unique de « Digest » (A14) : la cadence d'origine est conservée,
 * jamais ajoutée. « Digest hebdo » donne « Résumé hebdomadaire », « Digest
 * quotidien » donne « Résumé quotidien », « Digest » seul donne « Résumé ».
 */
export function digestToResume(text: string): string {
  return text
    .replace(/\bDigest demandes d'analyse\b/g, "Résumé des demandes d'analyse")
    .replace(/\bDigests? (hebdo|hebdomadaire)\b/g, "Résumé hebdomadaire")
    .replace(/\bdigests? (hebdo|hebdomadaire)\b/g, "résumé hebdomadaire")
    .replace(/\bDigests? quotidiens?\b/g, "Résumé quotidien")
    .replace(/\bdigests? quotidiens?\b/g, "résumé quotidien")
    .replace(/\bDigests?\b/g, "Résumé")
    .replace(/\bdigests?\b/g, "résumé");
}

export const AUDIT_ACTION_LABELS: Dict = {
  accept_competence_label: "Compétence acceptée",
  replace_competence_label: "Compétence remplacée",
  reject_competence_label: "Compétence refusée",
  experience_refused: "Expérience refusée",
  experience_complement: "Précision demandée sur une expérience",
  publish_on_behalf: "Publication d'un brouillon à la place du propriétaire",
  withdraw_listing: "Annonce retirée, propriétaire sans réponse",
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
  // Lot OUT5
  feature_flag_update: "Réglage changé",
  walk_publiee: "Balade publiée",
  walk_a_corriger: "Balade à corriger",
  moderation_notice: "Avertissement envoyé",
  warn: "Avertissement (signalement)",
  hide: "Contenu masqué (signalement)",
  suspend: "Compte suspendu (signalement)",
  delete: "Contenu supprimé (signalement)",
  force_verify_identity: "Vérification d'identité forcée",
  prodirectory_approved: "Fiche de l'annuaire approuvée",
  prodirectory_rejected: "Fiche de l'annuaire refusée",
  pro_validate: "Gardien professionnel validé",
  force_complete_garde: "Garde terminée par l'équipe",
  content_ai_regenerate: "Texte réécrit par l'IA",
  small_mission_restore: "Demande d'entraide remise en ligne",
  small_mission_contact: "Auteur d'une demande d'entraide contacté",
  content_unpublish: "Page masquée",
  setting_update: "Modification d'un paramètre",
  suspend_account: "Suspension de compte",
  reactivate_account: "Réactivation de compte",
  resend_signup_confirmation: "Email de confirmation renvoyé",
  member_set_aside: "Mis de côté 60 jours",
  member_email_retry: "Nouvel essai d'une adresse email coupée",
  member_back_in_list: "Remis dans la liste À aider",
  // Lot ADM18 (lot E H3) : toutes les actions présentes en base et celles du lot.
  view_conversation_thread: "Lecture d'une conversation",
  review_show: "Avis remis en ligne",
  release_projet: "Projet diffusé avant la date prévue",
  association_publish: "Association publiée",
  association_unpublish: "Association dépubliée",
  association_archive: "Association archivée",
  // Lot OUT4
  content_publish: "Page remise en ligne",
  content_restore: "Ancien texte remis en ligne",
  content_alert_accept: "Passage signalé gardé tel quel",
  association_consent_requested: "Accord photos demandé",
  association_consent_granted: "Accord photos reçu",
  association_consent_refused: "Accord photos refusé",
  contact_message_en_cours: "Message de contact pris en charge",
  contact_message_closed: "Message de contact réglé",
  contact_message_spam: "Message de contact classé en démarchage",
  contact_message_new: "Message de contact remis à répondre",
  contact_message_replied: "Réponse à un message de contact",
  experience_verified: "Expérience validée",
  toggle_super_gardien: "Super gardien modifié",
  identity_approved: "Identité validée",
  identity_rejected: "Identité refusée",
  admin_note_update: "Note interne modifiée",
};

export const AUDIT_ENTITY_LABELS: Dict = {
  association: "Association",
  contact_message: "Message de contact",
  conversation: "Conversation",
  small_mission: "Demande d'entraide",
  profiles_bulk: "Profils (lot)",
  profile: "Profil",
  application: "Candidature",
  breed: "Race",
  articles: "Article",
  guide: "Guide local",
  walk: "Balade",
  pro_directory: "Annuaire",
  competence: "Compétence",
  sit: "Annonce",
  review: "Avis",
  report: "Signalement",
  article: "Article",
  feature_flag: "Réglage",
  email: "Email",
  user: "Membre",
};

export const ARTICLE_CATEGORY_LABELS: Dict = {
  thematique: "Thématique",
  guide_ville: "Guide de ville",
  guide_central: "Guide central",
};

export const SPECIES_LABELS: Dict = {
  dog: "Chiens",
  cat: "Chats",
  horse: "Chevaux",
  bird: "Oiseaux",
  rodent: "Rongeurs",
  fish: "Poissons",
  reptile: "Reptiles",
  farm_animal: "Animaux de ferme",
  nac: "NAC",
};

export const SEGMENT_LABELS: Dict = {
  listing_proximity: "Annonces à proximité",
  owner_activation: "Activation des propriétaires",
  sitter_activation: "Activation des gardiens",
  reactivation: "Réactivation",
  mutual_aid: "Entraide",
  proximity: "Proximité",
  tous: "Tous les membres",
  proprios: "Propriétaires",
  gardiens: "Gardiens",
};

export const CAMPAIGN_LABELS: Dict = {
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
  owner_departure_question: "Question de départ aux propriétaires",
};

export const EVENT_LABELS: Dict = {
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
  alma_bubble_clicked: "Bulle d'Alma cliquée",
};

export const PROFILE_FIELD_LABELS: Dict = {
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
  last_seen_at: "Dernière visite",
};

export const SETTING_LABELS: Dict = {
  applies_since: "Date de bascule",
  flag_off: "Réglage désactivé",
  admin_dashboard_snapshot: "Synthèse du tableau de bord",
  admin_action_logs: "Journal d'audit",
  admin_signals_active: "Alertes de l'équipe",
  member_reminders_active: "Rappels aux membres",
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
  skipped: "Ignoré",
};

export const COLUMN_LABELS: Dict = {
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
  month: "Mois",
};

const ALL: Dict[] = [
  SIT_STATUS_LABELS, APPLICATION_STATUS_LABELS, MISSION_STATUS_LABELS, MISSION_RESPONSE_STATUS_LABELS,
  REPORT_STATUS_LABELS, REVIEW_STATUS_LABELS, VERIFICATION_STATUS_LABELS, ROLE_LABELS,
  CLOSE_REASON_LABELS, SURFACE_LABELS, CONVERSATION_CONTEXT_LABELS, ALMA_FACT_TYPE_LABELS,
  ALMA_REGISTER_LABELS, ALMA_FREQUENCY_LABELS, ERROR_SEVERITY_LABELS, CRON_STATUS_LABELS,
  EMAIL_STATUS_LABELS, SUPPRESSION_REASON_LABELS, AUDIT_ACTION_LABELS, ARTICLE_CATEGORY_LABELS, SPECIES_LABELS, SEGMENT_LABELS,
  AUDIT_ENTITY_LABELS, CAMPAIGN_LABELS, EVENT_LABELS, PROFILE_FIELD_LABELS, SETTING_LABELS, COLUMN_LABELS,
];

/** Rend lisible une clé inconnue : « no_hard_criterion » devient « No hard criterion ». */
export function humanizeKey(key: string): string {
  const s = key.replace(/[_\-.]+/g, " ").replace(/\s+/g, " ").trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : EMPTY_TABLE_VALUE;
}

/**
 * Libellé français d'une clé technique. Cherche d'abord dans le dictionnaire
 * indiqué, puis dans tous, puis humanise. Jamais de clé brute à l'écran.
 */
export function adminLabel(key: string | null | undefined, dict?: Dict): string {
  if (key === null || key === undefined || String(key).trim() === "") return EMPTY_TABLE_VALUE;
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
  warnUnknown(k);
  return humanizeKey(k);
}

const warned = new Set<string>();
function warnUnknown(k: string) {
  if (!import.meta.env?.DEV || import.meta.env?.MODE === "test" || warned.has(k)) return;
  warned.add(k);
  // eslint-disable-next-line no-console
  console.warn(`[admin/labels] clé sans libellé : ${k}`);
}

/** Libellés par famille : dictionnaire propre d'abord, puis repli commun. */
const family = (dict: Dict) => (key: string | null | undefined) => adminLabel(key, dict);
export const eventLabel = family(EVENT_LABELS);
export const reasonLabel = family(CLOSE_REASON_LABELS);
export const conversationTypeLabel = family(CONVERSATION_CONTEXT_LABELS);
export const profileFieldLabel = family(PROFILE_FIELD_LABELS);
export const segmentLabel = family(SEGMENT_LABELS);
export const campaignLabel = family(CAMPAIGN_LABELS);
export const settingLabel = family(SETTING_LABELS);
export const auditActionLabel = family(AUDIT_ACTION_LABELS);
export const auditEntityLabel = family(AUDIT_ENTITY_LABELS);
export const columnLabel = family(COLUMN_LABELS);

/** Valeur vide unique pour un tableau : « · ». */
export function cellValue(v: unknown): string {
  if (v === null || v === undefined) return EMPTY_TABLE_VALUE;
  const s = String(v).trim();
  if (s === "" || s === "," || s === "\u2014" || s === "\u2013" || s === "-") return EMPTY_TABLE_VALUE;
  return s;
}

/** Valeur vide unique pour une fiche : « Non renseigné ». */
export function fieldValue(v: unknown): string {
  const c = cellValue(v);
  return c === EMPTY_TABLE_VALUE ? EMPTY_FIELD_VALUE : c;
}

/** Nom d'un membre renvoyé par une RPC : un tiret seul devient « Membre ». */
export function memberName(v: string | null | undefined): string {
  const c = cellValue(v);
  return c === EMPTY_TABLE_VALUE ? "Membre" : c;
}

const WORDS: Array<[RegExp, string]> = [
  [/\bFeedback\b/g, "Retour"],
  [/\bfeedback\b/g, "retour"],
  [/\bBounces?\b/g, "Rebond"],
  [/\bbounces?\b/g, "rebond"],
  [/\bFunnel\b/g, "Entonnoir"],
  [/\bfunnel\b/g, "entonnoir"],
  [/\bCTA\b/g, "bouton d'action"],
];

/** Texte venu de la base (nom de tâche, sujet prérempli) : mots anglais traduits. */
export function displayText(v: string | null | undefined): string {
  const c = cellValue(v);
  if (c === EMPTY_TABLE_VALUE) return c;
  const translated = WORDS.reduce((acc, [re, fr]) => acc.replace(re, fr), digestToResume(c));
  // Clés techniques glissées dans un texte (« dont animal_types est vide ») :
  // remplacées par leur libellé, en minuscule, entre guillemets français.
  return translated.replace(/\b[a-z]+(?:_[a-z0-9]+)+\b/g, (k) => {
    const l = adminLabel(k);
    return `« ${l.charAt(0).toLocaleLowerCase("fr-FR")}${l.slice(1)} »`;
  });
}

/** Sujets fixes posés par le code (catégories techniques), seuls traduits sur Messages contact. */
const CONTACT_SUBJECT_CATEGORIES: Record<string, string> = {
  "Feedback utilisateur": "Retour utilisateur",
};

/** Sujet de message contact : catégorie technique traduite, texte de membre laissé tel quel. */
export function contactSubjectLabel(subject: string | null | undefined): string {
  if (!subject) return "·";
  return CONTACT_SUBJECT_CATEGORIES[subject.trim()] ?? subject;
}
