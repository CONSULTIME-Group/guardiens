// Audit admin du 10/10/2026 : lecture humaine de l'état d'une annonce de garde
// et d'une demande d'entraide. Chaque situation sépare la visibilité,
// l'avancement et le résultat déclaré. Rien n'est déduit d'une absence :
// un acteur ou un motif inconnu est dit inconnu.

import { isTeamWithdrawn, UNPUBLISH_REASON_ADMIN_LABELS, unpublishReasonAdminLabel } from "@/lib/unpublishReason";

export type SituationTone = "default" | "secondary" | "outline" | "destructive";

export interface Situation {
  /** Situation en une phrase courte. */
  label: string;
  /** Précision factuelle, ou null. */
  detail: string | null;
  /** Fiche consultable publiquement aujourd'hui (liste ou lien direct). */
  visible: boolean;
  /** Libellé de visibilité, séparé de l'avancement. */
  visibility?: string;
  /** Résultat déclaré par un membre, ou null si rien n'est déclaré. */
  declaredOutcome: string | null;
  tone: SituationTone;
  bucket: SitBucket | MissionBucket;
}

// ---------------------------------------------------------------- Annonces

export type SitBucket =
  | "preparing" | "withdrawn" | "seeking" | "confirmed" | "in_progress"
  | "completed" | "expired" | "archived" | "hidden" | "cancelled" | "unknown";

export interface SitLike {
  status?: string | null;
  user_id?: string | null;
  unpublished_at?: string | null;
  last_unpublished_reason?: string | null;
  hidden_by?: string | null;
  hidden_at?: string | null;
  cancelled_by?: string | null;
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
}

/** Résultat déclaré par le propriétaire au retrait (codes connus seulement). */
const WITHDRAW_OUTCOME: Record<string, string> = {
  found_offline: "Solution trouvée ailleurs",
  found_onplatform: "Gardien trouvé via Guardiens",
  plans_changed: "Dates ou plans changés",
  no_relevant_apps: "Aucune candidature adaptée",
};

export function sitBucket(s: SitLike): SitBucket {
  switch (s.status) {
    case "draft": return s.unpublished_at ? "withdrawn" : "preparing";
    case "published": return "seeking";
    case "confirmed": return "confirmed";
    case "in_progress": return "in_progress";
    case "completed": return "completed";
    case "expired": return "expired";
    case "archived": return "archived";
    case "cancelled": return s.hidden_by ? "hidden" : "cancelled";
    default: return "unknown";
  }
}

export const ARCHIVED_REASON_LABEL = "Retrait / archivage enregistré";
/** Lot SUPPR1 : « Supprimer l'annonce » avec candidatures, candidats prévenus. */
export const DELETED_BY_OWNER_LABEL = "Supprimée par le propriétaire";
/** Confirmées, en cours, terminées, archivées : HTTP 200, noindex (PublicSitDetail). */
const CONSULTABLE = { visible: true, visibility: "Fiche consultable publiquement" };

export function sitSituation(s: SitLike): Situation {
  const bucket = sitBucket(s);
  const base = { visible: false, declaredOutcome: null as string | null, bucket };
  switch (bucket) {
    case "preparing":
      return { ...base, label: "En préparation", detail: "Brouillon, aucun retrait enregistré, non visible", tone: "outline" };
    case "withdrawn": {
      if (isTeamWithdrawn(s.last_unpublished_reason)) {
        return { ...base, label: "Retirée par l'équipe", detail: "Propriétaire sans réponse, candidatures conservées", tone: "secondary" };
      }
      const r = s.last_unpublished_reason;
      const outcome = r ? WITHDRAW_OUTCOME[r] ?? (r in UNPUBLISH_REASON_ADMIN_LABELS ? null : unpublishReasonAdminLabel(r)) : null;
      return {
        ...base,
        label: "Retirée par le propriétaire",
        detail: outcome ?? "Motif non renseigné",
        declaredOutcome: outcome,
        tone: "secondary",
      };
    }
    case "seeking":
      return { ...base, visible: true, label: "Cherche un gardien", detail: "En ligne", tone: "default" };
    case "confirmed":
      return { ...base, ...CONSULTABLE, label: "Gardien confirmé", detail: "Garde à venir", tone: "secondary" };
    case "in_progress":
      return { ...base, ...CONSULTABLE, label: "Garde en cours", detail: null, tone: "default" };
    case "completed":
      return { ...base, ...CONSULTABLE, label: "Garde terminée", detail: null, tone: "secondary" };
    case "expired":
      return { ...base, label: "Expirée", detail: "Dates passées, annonce close automatiquement", tone: "outline" };
    case "archived":
      return { ...base, ...CONSULTABLE, label: "Archivée", detail: "Retirée des listes", tone: "secondary" };
    case "hidden":
      return { ...base, label: "Masquée par l'équipe", detail: s.hidden_at ? null : "Date de masquage non renseignée", tone: "destructive" };
    case "cancelled": {
      const reason = s.cancellation_reason?.trim() || null;
      let who: string | null = null;
      if (s.cancelled_by && s.user_id && s.cancelled_by === s.user_id) who = "par le propriétaire";
      else if (s.cancelled_by) who = "par un compte autre que le propriétaire";
      if (!who && !reason) return { ...base, label: "Annulée, motif non renseigné", detail: null, tone: "outline" };
      const actor = who ? `Action ${who}` : "Acteur non enregistré";
      if (reason === "archived") {
        // Code enregistré tel quel : on n'en déduit ni annulation réelle ni rôle.
        return { ...base, label: ARCHIVED_REASON_LABEL, detail: actor, tone: "outline" };
      }
      if (reason === "deleted_by_owner") {
        return { ...base, label: DELETED_BY_OWNER_LABEL, detail: "Candidats prévenus, annonce retirée de ses listes", tone: "outline" };
      }
      return { ...base, label: who ? `Annulée ${who}` : "Annulée", detail: reason ? (who ? `Motif : ${reason}` : `Motif : ${reason}, acteur non enregistré`) : "Motif non renseigné", tone: "outline" };
    }
    default:
      return { ...base, label: `Statut inconnu : ${s.status ?? "non renseigné"}`, detail: null, tone: "destructive" };
  }
}

/** Ordre et libellés de la répartition. Principaux d'abord, secondaires repliés. */
export const SIT_BUCKETS_PRIMARY: { key: SitBucket; label: string }[] = [
  { key: "seeking", label: "Cherchent un gardien" },
  { key: "preparing", label: "En préparation" },
  { key: "withdrawn", label: "Retirées du site" },
  { key: "confirmed", label: "Gardien confirmé" },
  { key: "in_progress", label: "Gardes en cours" },
];
export const SIT_BUCKETS_SECONDARY: { key: SitBucket; label: string }[] = [
  { key: "completed", label: "Terminées" },
  { key: "expired", label: "Expirées" },
  { key: "archived", label: "Archivées" },
  { key: "hidden", label: "Masquées par l'équipe" },
  { key: "cancelled", label: "Annulées" },
  { key: "unknown", label: "Statut inconnu" },
];

export function sitDistribution(rows: SitLike[]): { total: number; counts: Record<SitBucket, number> } {
  const counts = Object.fromEntries(
    [...SIT_BUCKETS_PRIMARY, ...SIT_BUCKETS_SECONDARY].map((b) => [b.key, 0]),
  ) as Record<SitBucket, number>;
  for (const r of rows) counts[sitBucket(r)] += 1;
  return { total: rows.length, counts };
}

/** Ville affichée : celle de l'annonce, sinon celle du profil, signalée comme telle. */
export function listingCity(l: { city?: string | null; owner?: { city?: string | null } | null }): { city: string | null; fromOwner: boolean } {
  const own = l.city?.trim();
  if (own) return { city: own, fromOwner: false };
  const fallback = l.owner?.city?.trim();
  return fallback ? { city: fallback, fromOwner: true } : { city: null, fromOwner: false };
}

/** Filtres de la page Annonces. Les anciens identifiants restent valides. */
export const LISTING_FILTERS = [
  "published", "recent", "waiting_long", "departure_soon", "to_staff", "awaiting_reply", "started_waiting", "owner_absent_waiting", "ready", "preparing", "withdrawn", "draft", "closed", "hidden", "cancelled_only", "cancelled", "no_draft", "all",
] as const;
export type ListingFilter = typeof LISTING_FILTERS[number];

export const LISTING_FILTER_LABELS: Record<ListingFilter, string> = {
  published: "En ligne, cherchent un gardien",
  recent: "Publiées depuis 7 jours",
  to_staff: "Sans candidature depuis 48 h",
  waiting_long: "Candidats en attente depuis plus de 7 jours",
  departure_soon: "Départ sous 14 jours, gardien à confirmer",
  awaiting_reply: "Candidatures sans réponse, garde à venir",
  started_waiting: "Commencées, candidats en attente",
  owner_absent_waiting: "Propriétaire absent, candidats à prévenir",
  ready: "Brouillons prêts à publier",
  preparing: "En préparation",
  withdrawn: "Retirées du site",
  draft: "En préparation et retirées",
  closed: "Confirmées, terminées, expirées, archivées",
  hidden: "Masquées par l'équipe",
  cancelled_only: "Annulées",
  cancelled: "Masquées et annulées",
  no_draft: "Tout sauf préparation et retirées",
  all: "Tous les états",
};

/**
 * Lot ANN-3 (16/11/2026) : la liste déroulante propose 8 choix. Les filtres
 * d'urgence passent par les compteurs en tête de page ; les autres
 * identifiants restent valides dans l'adresse (?filter=).
 */
export const LISTING_FILTER_MENU = [
  "published", "recent", "ready", "preparing", "withdrawn", "closed", "cancelled", "all",
] as const satisfies readonly ListingFilter[];

export interface ListingQueryScope {
  /** Lot ADM3 : dernière publication dans les N derniers jours, tout statut. */
  publishedSinceDays?: number;
  status?: string;
  statusIn?: string[];
  statusNeq?: string;
  unpublished?: "null" | "not_null";
  hiddenBy?: "null" | "not_null";
}

/** Périmètre serveur exact de chaque filtre. */
export function listingFilterScope(f: ListingFilter): ListingQueryScope {
  switch (f) {
    case "published":
    case "to_staff":
    case "awaiting_reply":
    case "waiting_long":
    case "departure_soon":
    case "started_waiting":
    case "owner_absent_waiting": return { status: "published" };
    case "recent": return { publishedSinceDays: 7 };
    // Lot ADM3 : brouillons jamais retirés ; la complétude est jugée ensuite (draftReadiness).
    case "ready":
    case "preparing": return { status: "draft", unpublished: "null" };
    case "withdrawn": return { status: "draft", unpublished: "not_null" };
    case "draft": return { status: "draft" };
    case "closed": return { statusIn: ["confirmed", "in_progress", "completed", "expired", "archived"] };
    case "hidden": return { status: "cancelled", hiddenBy: "not_null" };
    case "cancelled_only": return { status: "cancelled", hiddenBy: "null" };
    case "cancelled": return { status: "cancelled" };
    case "no_draft": return { statusNeq: "draft" };
    case "all": return {};
  }
}

// --------------------------------------------------------------- Entraide

export type MissionBucket =
  | "open" | "open_past_date" | "chosen" | "closed_admin" | "closed_auto" | "closed_member"
  | "closed_unknown" | "migrated" | "hidden" | "expired" | "moderated" | "cancelled" | "unknown";

export interface MissionLike {
  status?: string | null;
  mission_type?: string | null;
  category?: string | null;
  close_reason?: string | null;
  closed_at?: string | null;
  hidden_by?: string | null;
  hidden_at?: string | null;
  date_needed?: string | null;
  end_date?: string | null;
}

/** Fin de journée de la date, en heure locale. */
const endOfDay = (iso: string) => { const d = new Date(iso); d.setHours(23, 59, 59, 999); return d.getTime(); };

/** Date d'échéance dépassée. Une offre sans échéance n'est jamais périmée. */
export function missionDatePassed(m: MissionLike, now = new Date()): boolean {
  const t = now.getTime();
  // Lot ADM16 (lot A E4) : une date de fin fait foi ; « du 5 au 11 » reste ouvert le 9.
  if (m.end_date) return endOfDay(m.end_date) < t;
  if (m.mission_type !== "offre" && m.date_needed && endOfDay(m.date_needed) < t) return true;
  return false;
}

export function missionSituation(m: MissionLike, now = new Date()): Situation {
  const base = { visible: false, declaredOutcome: null as string | null };
  const isOffer = m.mission_type === "offre";
  switch (m.status) {
    case "open":
      if (missionDatePassed(m, now)) {
        return { ...base, visible: true, bucket: "open_past_date", label: "Date dépassée, toujours ouverte", detail: "Aucune clôture enregistrée", tone: "outline" };
      }
      return { ...base, visible: true, bucket: "open", label: isOffer ? "Aide proposée" : "Cherche de l'aide", detail: "En ligne", tone: "default" };
    case "in_progress":
      return { ...base, visible: true, bucket: "chosen", label: "Personne retenue", detail: "En préparation avec un membre", tone: "secondary" };
    case "completed":
      if (m.close_reason === "manual_admin") return { ...base, bucket: "closed_admin", label: "Clôturée par l'équipe", detail: "Résultat non renseigné", tone: "outline" };
      if (m.close_reason === "auto_completed_after_date") return { ...base, bucket: "closed_auto", label: "Clôturée automatiquement après la date", detail: "Résultat non renseigné", tone: "outline" };
      if (m.close_reason === "migrated_to_profile") return { ...base, bucket: "migrated", label: "Transférée vers le profil du membre", detail: null, tone: "outline" };
      if (m.close_reason === "meetup_confirmed") {
        return { ...base, bucket: "closed_member", label: "Échange réalisé", detail: "Rencontre confirmée par le membre", declaredOutcome: "Rencontre confirmée par le membre", tone: "secondary" };
      }
      return { ...base, bucket: "closed_unknown", label: "Clôturée, résultat non renseigné", detail: null, tone: "outline" };
    case "cancelled":
      if (m.hidden_by) return { ...base, bucket: "hidden", label: "Masquée par l'équipe", detail: null, tone: "destructive" };
      if (m.close_reason === "expired") return { ...base, bucket: "expired", label: "Expirée", detail: "Close automatiquement, sans suite enregistrée", tone: "outline" };
      if (m.close_reason === "moderation") return { ...base, bucket: "moderated", label: "Retirée après signalement", detail: null, tone: "destructive" };
      return { ...base, bucket: "cancelled", label: "Annulée, motif non renseigné", detail: null, tone: "outline" };
    default:
      return { ...base, bucket: "unknown", label: `Statut inconnu : ${m.status ?? "non renseigné"}`, detail: null, tone: "destructive" };
  }
}
