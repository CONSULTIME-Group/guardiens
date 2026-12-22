/**
 * Regroupement d'affichage des signaux admin : libellés français, noms
 * d'entités pour les compteurs, fonctions de relance de masse et liens
 * vers les pages admin concernées.
 *
 * Le regroupement est purement visuel : aucune ligne n'est fusionnée ou
 * supprimée en base.
 */

import { SIGNAL_TYPES, QUEUE_GROUP_LABELS } from "../../../../supabase/functions/_shared/admin-signal-config.ts";

export interface AdminSignalBase {
  id: string;
  signal_type: string;
  severity: "critical" | "warning" | "info";
  entity_type: string;
  entity_id: string;
  detected_at: string;
  metadata: Record<string, unknown>;
}

/**
 * Libellés lisibles par signal_type, dérivés de la configuration unique
 * (supabase/functions/_shared/admin-signal-config.ts). Les types dépréciés
 * n'ont plus de libellé à l'écran.
 */
export const SIGNAL_TYPE_LABELS: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(SIGNAL_TYPES)
      .filter(([, c]) => !c.deprecated)
      .map(([t, c]) => [t, c.label]),
  ),
  ...Object.fromEntries(
    Object.entries(QUEUE_GROUP_LABELS).map(([g, l]) => [`group:${g}`, l]),
  ),
};

/**
 * Libellé lisible d'un signal. Un type inconnu n'emprunte jamais le libellé
 * d'un autre type : il est annoncé explicitement, type brut inclus.
 */
export const signalTypeLabel = (type: string): string =>
  SIGNAL_TYPE_LABELS[type] ?? `Signal inconnu : ${type}`;

// Lot ADM2 : « Relancer les N » est retiré. Appelée sans cible, chaque
// fonction de relance tournait en mode détection et n'envoyait aucun email
// (26 signaux clos « relancés » sur 30 jours, 0 email). La relance se fait
// carte par carte, depuis le détail du groupe, en mode manuel.

const ENTITY_NOUNS: Record<string, { one: string; many: string }> = {
  profile: { one: "membre", many: "membres" },
  sit: { one: "annonce", many: "annonces" },
  application: { one: "candidature", many: "candidatures" },
  mission: { one: "mission", many: "missions" },
  review: { one: "avis", many: "avis" },
  message: { one: "message", many: "messages" },
  report: { one: "signalement", many: "signalements" },
};

/** Nom d'entité accordé au nombre de signaux du groupe ("8 membres"). */
export const entityNoun = (signals: AdminSignalBase[]): string => {
  const types = new Set(signals.map((s) => s.entity_type));
  const n = signals.length;
  if (types.size === 1) {
    const nouns = ENTITY_NOUNS[[...types][0]];
    if (nouns) return n > 1 ? nouns.many : nouns.one;
  }
  return n > 1 ? "éléments" : "élément";
};

/** Liste admin du type d'entité (carte groupée : plusieurs éléments). */
export function signalListLink(s: AdminSignalBase): string {
  switch (s.entity_type) {
    case "sit":
    case "application":
      return "/admin/listings";
    case "mission":
    case "small_mission":
      return "/admin/small-missions";
    case "outing":
      return "/admin/small-missions?tab=sorties";
    case "profile":
      return "/admin/users";
    case "review":
      return "/admin/reviews";
    case "report":
      return "/admin/reports";
    case "message":
      return "/admin/messages";
    // Lot VE-3 : un signal de contenu mène aux articles, une ville à ses pages, jamais à la page d'où l'on vient.
    case "content":
      return "/admin/articles";
    case "city":
      return "/admin/city-pages";
    default:
      return "/admin";
  }
}

/**
 * Lien vers l'élément même (lot ADM16, lot A V4 et E5) : l'annonce
 * (?sit=), le besoin (?mission=), la fiche du membre (?user=, qui ouvre la
 * fiche), le fil (?conversation=). Sans identifiant, la liste du type.
 */
export function signalAdminLink(s: AdminSignalBase): string {
  // Lot J1 : lien exact vers la fiche membre quand le signal le porte.
  if (typeof s.metadata?.profile_id === "string") return `/admin/users?user=${s.metadata.profile_id}`;
  const id = typeof s.entity_id === "string" && s.entity_id ? encodeURIComponent(s.entity_id) : null;
  const sitId = typeof s.metadata?.sit_id === "string" ? encodeURIComponent(s.metadata.sit_id) : null;
  switch (s.entity_type) {
    case "sit":
      return id ? `/admin/listings?sit=${id}` : "/admin/listings";
    case "application":
      return sitId ? `/admin/listings?sit=${sitId}` : "/admin/listings";
    case "mission":
    case "small_mission":
      return id ? `/admin/small-missions?mission=${id}` : "/admin/small-missions";
    case "outing":
      return id ? `/admin/small-missions?tab=sorties&sortie=${id}` : "/admin/small-missions?tab=sorties";
    case "profile":
      return id ? `/admin/users?user=${id}` : "/admin/users";
    case "message":
      return s.metadata?.conversation_id
        ? `/admin/messages?conversation=${s.metadata.conversation_id as string}`
        : "/admin/messages";
    default:
      return signalListLink(s);
  }
}

/** Dès 2 signaux non résolus du même type, une seule carte groupée. */
export const GROUP_THRESHOLD = 2;

export interface SignalGroup {
  signalType: string;
  items: AdminSignalBase[];
  severity: "critical" | "warning";
}

/** Regroupe par signal_type en conservant l'ordre de première apparition. */
export function groupSignals(signals: AdminSignalBase[]): SignalGroup[] {
  const byType = new Map<string, AdminSignalBase[]>();
  for (const s of signals) {
    const list = byType.get(s.signal_type) ?? [];
    list.push(s);
    byType.set(s.signal_type, list);
  }
  return [...byType.entries()].map(([signalType, items]) => ({
    signalType,
    items,
    severity: items.some((s) => s.severity === "critical") ? "critical" : "warning",
  }));
}

/** Échelle de priorité unifiée de la file "À traiter" (signaux et IA). */
export type QueuePriority = "haute" | "moyenne" | "basse";

/** Gravité d'un signal projetée sur l'échelle unifiée. */
export const severityToPriority = (severity: AdminSignalBase["severity"]): QueuePriority =>
  severity === "critical" ? "haute" : "moyenne";

/**
 * Sujet métier porté par chaque type de signal. Sert à écarter les
 * suggestions IA qui traitent du même sujet qu'un signal visible, même
 * quand les liens diffèrent (par exemple relance de masse vers
 * /admin/envois-groupes contre signal pointant vers /admin/users).
 */
export const SIGNAL_TOPIC: Record<string, string> = {
  dormant_sitter: "gardiens_dormants",
  dormant_top_sitter: "gardiens_dormants",
  affinity_onboarding_stale: "onboarding_affinite",
  owner_sit_unconfirmed: "gardes_non_confirmees",
  pending_application: "candidatures_sans_reponse",
  stalled_discussion: "candidatures_sans_reponse",
  "group:sit": "candidatures_sans_reponse",
  "group:digest_queue": "deliverabilite_email",
  no_applications: "liquidite_annonces",
  stale_draft: "liquidite_annonces",
  
  city_coverage_gap: "liquidite_annonces",
  city_seo_tension: "liquidite_annonces",
  email_delivery_low: "deliverabilite_email",
  digest_queue_stalled: "deliverabilite_email",
  digest_queue_morning_backlog: "deliverabilite_email",
  notification_delivery_failed: "deliverabilite_email",
  nurturing_run_anomaly: "deliverabilite_email",
  stale_verification: "verifications_identite",
  identity_needs_review: "verifications_identite",
  identity_orphan_documents: "verifications_identite",
  repeated_cancellations: "retention_membres",
  repeated_republish: "retention_membres",
  pro_pending_review: "annuaire_pros",
  prerender_monthly_budget_reached: "rendu_seo",
};

