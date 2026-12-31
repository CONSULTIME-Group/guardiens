/**
 * Définition centralisée des filtres mass-email.
 * Ce fichier sert de contrat entre le frontend et l'edge function send-mass-email.
 */

export type Segment = "tous" | "gardiens" | "proprios" | "fondateurs";

export interface MassEmailFilters {
  // Géographique
  postal_prefix?: string;        // ex: "69" (département) ou "75001" (CP exact)
  city?: string;                 // recherche insensible à la casse
  /** Lot OUT3 : autour d'une commune, à km kilomètres au plus. */
  near?: { label: string; lat: number; lng: number; km: number };

  // Activité
  abonnes_actifs?: boolean;
  id_verifiee?: boolean;
  onboarding_complete?: boolean;
  profile_completion_min?: number; // 0-100 (≥)
  profile_completion_max?: number; // 0-100 (≤), cibler profils peu remplis
  has_completed_sits?: "any" | "yes" | "no"; // a déjà gardé / pas encore

  // Cycle de vie
  inscrits_depuis_jours?: number;     // < N jours (nouveaux)
  inscrits_avant_jours?: number;      // > N jours (anciens)

  // Réputation
  fondateur_only?: boolean;
  min_completed_sits?: number;        // ≥ N gardes terminées

  // Dormants / inactifs
  no_signin_since_days?: number;      // last_sign_in_at < now - N jours (ou null)
  no_application_ever?: boolean;      // gardien n'ayant jamais postulé
  no_sit_published_ever?: boolean;    // jamais publié : aucune annonce avec published_at (lot W0, même règle que never_published_sit)
  no_conversation_ever?: boolean;     // n'a jamais initié de conversation
  no_mission_ever?: boolean;          // n'a jamais publié de coup de main

  // Respect des préférences d'opt-out catégorie "product"
  respect_product_optout?: boolean;

  // Exclusions explicites, ex: ne pas envoyer au propriétaire d'une annonce mise en avant
  exclude_user_ids?: string[];
  /** Lot VOEUX2 : seulement ces membres. Liste vide : personne. */
  only_user_ids?: string[];

  // Entraide (lot « deux emails Entraide »)
  comptes_actifs?: boolean;          // account_status = 'active'
  available_for_help?: boolean;      // a coché « je veux bien donner un coup de main »
  helps_with_empty?: boolean;        // ligne d'entraide vide
  exclude_admins?: boolean;          // exclut les comptes administrateurs
  min_helps_with_profiles?: number;  // garde : refuse l'envoi sous ce vivier
  template_name?: string;            // gabarit transactionnel de référence
  seen_within_days?: number;         // lot ENQ2 : vus depuis N jours au plus
  exclude_survey_started?: boolean;  // lot ENQ2 : enquête des premiers membres déjà commencée
  received_mass_email_id?: string;   // relance : destinataires d'une campagne donnée
  prioritize_opened?: boolean;       // relance : ouvreurs en tête
  // Lot N3, Noël 2026
  exclude_suspended?: boolean;          // comptes suspendus exclus (toujours appliqué côté serveur depuis le lot W0)
  never_published_sit?: boolean;        // jamais publié : aucune annonce avec published_at (lot W0)
  past_published_no_upcoming?: boolean; // lot N7 : a publié, rien de publié à venir
  exclude_founder_followup?: boolean;   // membres suivis à la main par un fondateur
  prioritize_recent_openers?: boolean;  // ouvreurs des 90 derniers jours en tête
  /** Lot N4 : exclut le groupe témoin owner v2 (10 %). */
  exclude_owner_v2_holdout?: boolean;
  /** Lot N4 : exclut les membres ayant déjà répondu à la question de départ. */
  exclude_departure_answered?: boolean;
  /** Lot N6 : témoin exclu, printemps/été/plus tard exclus, noel et hiver en mode répondant. */
  noel_v2_split?: boolean;
  /** Lot V1 : email de Noël v3 (témoin, départ lointain, un seul email de Noël, pression). */
  noel_v3?: boolean;
  /** Lot V1 : campagne v3 du J0 visée par la relance (dernière campagne v3 si absent). */
  noel_v3_relance_of?: string;
}



/** Présets rapides "dormants", un clic pour appliquer un combo de filtres. */
export interface DormantPreset {
  key: string;
  label: string;
  description: string;
  segment: Segment;
  filters: MassEmailFilters;
}

export const DORMANT_PRESETS: DormantPreset[] = [
  {
    key: "profil_incomplet",
    label: "Profils incomplets",
    description: "Profil rempli à moins de 30% (à relancer en priorité)",
    segment: "tous",
    filters: { profile_completion_max: 30 },
  },
  {
    key: "inactifs_30j",
    label: "Inactifs 30j",
    description: "N'ont pas ouvert l'app depuis 30 jours",
    segment: "tous",
    filters: { no_signin_since_days: 30 },
  },
  {
    key: "gardiens_jamais_postule",
    label: "Gardiens silencieux",
    description: "Inscrits comme gardiens mais n'ont jamais postulé",
    segment: "gardiens",
    filters: { no_application_ever: true },
  },
  {
    key: "proprios_sans_annonce",
    label: "Proprios sans annonce",
    description: "Inscrits comme proprios mais n'ont jamais publié de garde",
    segment: "proprios",
    filters: { no_sit_published_ever: true },
  },
  {
    key: "jamais_engage",
    label: "Jamais engagés",
    description: "N'ont jamais initié ni reçu de conversation",
    segment: "tous",
    filters: { no_conversation_ever: true },
  },
  {
    key: "fondateurs_dormants",
    label: "Fondateurs dormants",
    description: "Fondateurs sans aucune garde réalisée",
    segment: "fondateurs",
    filters: { has_completed_sits: "no" },
  },
  {

    key: "premier_coup_de_main",
    label: "Jamais posté de coup de main",
    description: "Toute la base, sauf ceux qui ont déjà publié un coup de main (respecte opt-out product)",
    segment: "tous",
    filters: { no_mission_ever: true, respect_product_optout: true },
  },
];


export const SEGMENT_OPTIONS: { value: Segment; label: string; description: string }[] = [
  { value: "tous", label: "Tous les inscrits", description: "Tous rôles confondus" },
  { value: "gardiens", label: "Gardiens", description: "Rôle gardien ou les deux" },
  { value: "proprios", label: "Proprios", description: "Rôle proprio ou les deux" },
  { value: "fondateurs", label: "Fondateurs", description: "Membres fondateurs uniquement" },
];

export const SEGMENT_LABELS: Record<string, string> = {
  tous: "Tous",
  gardiens: "Gardiens",
  proprios: "Proprios",
  fondateurs: "Fondateurs",
};

/** Compte le nombre de filtres actifs (autres que segment), pour affichage UI. */
export function countActiveFilters(f: MassEmailFilters): number {
  let n = 0;
  if (f.postal_prefix) n++;
  if (f.city) n++;
  if (f.near) n++;
  if (f.abonnes_actifs) n++;
  if (f.id_verifiee) n++;
  if (f.onboarding_complete) n++;
  if (f.profile_completion_min) n++;
  if (f.profile_completion_max !== undefined && f.profile_completion_max < 100) n++;
  if (f.has_completed_sits && f.has_completed_sits !== "any") n++;
  if (f.inscrits_depuis_jours) n++;
  if (f.inscrits_avant_jours) n++;
  if (f.fondateur_only) n++;
  if (f.min_completed_sits) n++;
  if (f.no_signin_since_days) n++;
  if (f.no_application_ever) n++;
  if (f.no_sit_published_ever) n++;
  if (f.no_conversation_ever) n++;
  if (f.no_mission_ever) n++;
  if (f.respect_product_optout) n++;
  if (f.exclude_user_ids && f.exclude_user_ids.length > 0) n++;
  if (f.only_user_ids) n++;
  if (f.comptes_actifs) n++;
  if (f.available_for_help) n++;
  if (f.helps_with_empty) n++;
  if (f.exclude_admins) n++;
  if (f.min_helps_with_profiles) n++;



  return n;
}
