import { massOpenPixelHtml, withOpenPixel } from "../_shared/open-pixel.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { isNear, nearBox } from "../_shared/near-place.ts";
import { resendFetch } from "../_shared/resend-guard.ts";
import { SENDER_FROM, REPLY_TO_ADDRESS } from "../_shared/sender-address.ts";
import { HELPS_WITH_TOKEN_DAYS, lineUrlForToken } from "../_shared/ma-ligne-logic.ts";
import { entraideCardData } from "../_shared/entraide-card-data.ts";
import { loadAnsweredIds, mintDepartureTokens, periodBaseUrl, splitDepartureAudience } from "../_shared/owner-departure-audience.ts";
import { DEPARTURE_TEMPLATE } from "../_shared/owner-departure-logic.ts";
import { loadRecentEmailCounts } from "../_shared/owner-campaign-pressure.ts";
import { expectedCountMismatch, loadReceivedForKey, resolveDedupeKey, splitReceived } from "../_shared/mass-email-dedupe.ts";
import { buildResponderData, loadLatestIntents, splitNoelV2Audience, type NoelResponderPeriod } from "../_shared/owner-noel-v2.ts";
import {
  OWNER_NOEL_TEMPLATE,
  applyNoelPressure,
  buildNoelDataFor,
  loadFounderFollowupIds,
  loadPublishedOwnerIds,
  loadSitterPool,
  type NoelTemplateData,
} from "../_shared/owner-noel-audience.ts";
import { isAccountBlockedForMarketing } from "../_shared/account-email-block.ts";
import { NOEL_EMAIL_GROUP, NOEL_V3_CAMPAIGN, NOEL_V3_RELANCE_TEMPLATE, noelV3Variant } from "../_shared/owner-noel-v3.ts";
import {
  buildNoelV3DataFor,
  loadDepartureHolds,
  loadOwnerNoelFacts,
  loadReceivedTemplates,
  loadRelanceTargets,
  loadSeasonalNoelReceived,
  noelV3TemplateFor,
  relanceTooEarly,
  splitNoelV3Audience,
} from "../_shared/owner-noel-v3-audience.ts";
// Lot LANC1 : nom du gabarit (sans importer le gabarit et ses dépendances React ici).
const LANCEMENT_CLES_TEMPLATE = "lancement-les-cles";
// Lot ENQ2 : annonce de l'enquête des premiers membres.
const ENQUETE_TEMPLATE = "enquete-premiers-membres";
const ENQUETE_SURVEY_ID = "premiers_membres_2026";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface MassEmailFilters {
  postal_prefix?: string;
  city?: string;
  /** Lot OUT3 : autour d'une commune, à km kilomètres au plus. */
  near?: { label?: string; lat: number; lng: number; km: number };
  abonnes_actifs?: boolean;
  id_verifiee?: boolean;
  onboarding_complete?: boolean;
  profile_completion_min?: number;
  profile_completion_max?: number;
  has_completed_sits?: "any" | "yes" | "no";
  inscrits_depuis_jours?: number;
  inscrits_avant_jours?: number;
  fondateur_only?: boolean;
  min_completed_sits?: number;
  no_signin_since_days?: number;
  no_application_ever?: boolean;
  no_sit_published_ever?: boolean;
  no_conversation_ever?: boolean;
  no_mission_ever?: boolean;
  respect_product_optout?: boolean;
  exclude_user_ids?: string[];
  /** Lot VOEUX2 : seulement ces membres. Une liste vide n'envoie à personne. */
  only_user_ids?: string[];
  // Entraide (lot « deux emails Entraide »)
  comptes_actifs?: boolean;
  available_for_help?: boolean;
  helps_with_empty?: boolean;
  exclude_admins?: boolean;
  /** Lot A8 : fenêtre de répétition, admise seulement si le préréglage la déclare. */
  repeat_after_days?: number;
  /** Lot A8 : clé anti-doublon des emails libres, persistée avec la campagne. */
  utm_campaign?: string;
  /** Garde de vivier : refuse l'envoi tant que moins de N profils ont renseigné helps_with. */
  min_helps_with_profiles?: number;
  /** Gabarit transactionnel utilisé pour le rendu, sans effet sur le ciblage. */
  template_name?: string;
  /** Lot ENQ2 : vus sur le site depuis N jours au plus (profiles.last_seen_at). */
  seen_within_days?: number;
  /** Lot ENQ2 : écarte les membres qui ont déjà commencé l'enquête des premiers membres. */
  exclude_survey_started?: boolean;
  /** Relance : seulement les destinataires d'une campagne donnée. */
  received_mass_email_id?: string;
  /** Relance : ceux qui ont ouvert la campagne passent en tête. */
  prioritize_opened?: boolean;
  // Lot N3, Noël 2026
  /**
   * Exclut les comptes suspendus. Depuis le lot W0, l'exclusion des comptes
   * suspendus ou inactifs s'applique toujours ; le drapeau reste accepté pour
   * les préréglages enregistrés.
   */
  exclude_suspended?: boolean;
  /** Jamais publié : aucune annonce avec published_at (définition unique, lot W0). */
  never_published_sit?: boolean;
  /** Lot N7 : a déjà publié au moins une annonce, aucune annonce publiée à venir. */
  past_published_no_upcoming?: boolean;
  /** Exclut les membres suivis à la main par un fondateur (conversation récente ou réponse). */
  exclude_founder_followup?: boolean;
  /** Ouvreurs récents (90 jours, toutes campagnes) en tête de file. */
  prioritize_recent_openers?: boolean;
  // Lot N4, question de départ
  /** Exclut le groupe témoin owner v2 (10 %, md5 déterministe). */
  exclude_owner_v2_holdout?: boolean;
  /** Exclut les membres ayant déjà répondu à « Vous partez quand ? ». */
  exclude_departure_answered?: boolean;
  // Lot N6, Noël 2026 en J+7 de la séquence v2
  /** Témoin exclu, printemps/été/plus tard exclus, noel et hiver en mode répondant. */
  noel_v2_split?: boolean;
  // Lot V1, email de Noël v3
  /**
   * Audience v3 : témoin exclu, réponse de départ lointaine récente exclue,
   * un seul email de Noël par personne, pression. Avec template_name
   * « owner-noel-v3 », le gabarit réel est choisi par destinataire
   * (owner-noel-v3-pret, -photo ou -logement).
   */
  noel_v3?: boolean;
  /** Relance J+3 : identifiant de la campagne v3 du J0 (ouvreurs sans clic, page jamais ouverte). */
  noel_v3_relance_of?: string;
}

const isNoelV3Template = (t?: string) => t === NOEL_V3_CAMPAIGN || t === NOEL_V3_RELANCE_TEMPLATE;

type DepartureFiltered<T> = { rows: T[]; holdout: number | null; answered: number | null; pressure: number | null; otherPeriod?: number; responders?: Map<string, NoelResponderPeriod>; alreadyReceived?: number | null; admins?: number; departureHold?: number; noelReceived?: number; relanceTargets?: number };

/**
 * Filtres propriétaires, puis (lot A8) admins toujours exclus et anti-doublon
 * global par gabarit ou utm_campaign, sur tout l'historique non annulé.
 */
async function applyDepartureFilters<T extends { id: string; email?: string | null }>(
  // deno-lint-ignore no-explicit-any
  serviceClient: any, rows: T[], filters: MassEmailFilters,
  opts: { utmCampaign?: string | null; ctaUrl?: string | null; excludeDedupeKey?: string | null } = {},
): Promise<DepartureFiltered<T>> {
  const { data: adminRows, error: adminErr } = await serviceClient.from("user_roles").select("user_id").eq("role", "admin");
  if (adminErr) throw new Error(`Admin exclusion failed: ${adminErr.message}`);
  const adminIds = new Set(((adminRows ?? []) as { user_id: string }[]).map((r) => r.user_id));
  const nonAdmin = rows.filter((r) => !adminIds.has(r.id));
  const admins = rows.length - nonAdmin.length;
  const base = await applyDepartureFiltersBase(serviceClient, nonAdmin, filters);
  const key = resolveDedupeKey({ template_name: filters.template_name, utm_campaign: opts.utmCampaign, cta_url: opts.ctaUrl });
  if (!key) return { ...base, alreadyReceived: null, admins };
  const received = await loadReceivedForKey(serviceClient, key, {
    repeatAfterDays: filters.repeat_after_days ?? null,
    excludeDedupeKey: opts.excludeDedupeKey ?? null,
  });
  const split = splitReceived(base.rows, received);
  return { ...base, rows: split.rows, alreadyReceived: split.alreadyReceived, admins };
}

/** Témoin, déjà répondu (lot N4), autre période (lot N6) et pression (lot N4b), avec compteurs. */
async function applyDepartureFiltersBase<T extends { id: string; email?: string | null }>(
  // deno-lint-ignore no-explicit-any
  serviceClient: any, rows: T[], filters: MassEmailFilters,
) {
  // Lot V1 : un seul email de Noël, l'ancien gabarit owner-noel-2026 écarte
  // qui a déjà reçu la v3.
  if (filters.template_name === OWNER_NOEL_TEMPLATE) {
    const v3 = await loadReceivedTemplates(serviceClient, rows.map((r) => r.email ?? ""), NOEL_EMAIL_GROUP.filter((t) => t !== OWNER_NOEL_TEMPLATE));
    const kept = rows.filter((r) => !v3.has((r.email ?? "").trim().toLowerCase()));
    const r = await applyDepartureFiltersInner(serviceClient, kept, filters);
    return { ...r, noelReceived: rows.length - kept.length };
  }
  return applyDepartureFiltersInner(serviceClient, rows, filters);
}

async function applyDepartureFiltersInner<T extends { id: string; email?: string | null }>(
  // deno-lint-ignore no-explicit-any
  serviceClient: any, rows: T[], filters: MassEmailFilters,
): Promise<{ rows: T[]; holdout: number | null; answered: number | null; pressure: number | null; otherPeriod?: number; responders?: Map<string, NoelResponderPeriod>; departureHold?: number; noelReceived?: number; relanceTargets?: number }> {
  const isOwnerCampaign = filters.template_name === OWNER_NOEL_TEMPLATE || filters.template_name === DEPARTURE_TEMPLATE
    || isNoelV3Template(filters.template_name);
  const counts = isOwnerCampaign ? await loadRecentEmailCounts(serviceClient, rows.map((r) => r.email ?? "")) : new Map<string, number>();
  // Lot V1 : email de Noël v3 et sa relance J+3.
  if (filters.noel_v3) {
    let pool = rows;
    let relanceTargets: number | undefined;
    const relance = filters.template_name === NOEL_V3_RELANCE_TEMPLATE;
    if (relance) {
      if (!filters.noel_v3_relance_of) throw new Error("noel_v3_relance_of requis pour la relance");
      const emailToId = new Map(rows.map((r) => [(r.email ?? "").trim().toLowerCase(), r.id] as [string, string]));
      const targets = await loadRelanceTargets(serviceClient, filters.noel_v3_relance_of, emailToId);
      relanceTargets = targets.size;
      pool = rows.filter((r) => targets.has((r.email ?? "").trim().toLowerCase()));
    }
    const holds = await loadDepartureHolds(serviceClient, pool.map((r) => r.id));
    // J0 : un seul email de Noël par personne. Relance : une seule relance.
    const emails = pool.map((r) => r.email ?? "");
    const received = await loadReceivedTemplates(serviceClient, emails, relance ? [NOEL_V3_RELANCE_TEMPLATE] : NOEL_EMAIL_GROUP);
    if (!relance) for (const e of await loadSeasonalNoelReceived(serviceClient, emails)) received.add(e);
    const split = splitNoelV3Audience(pool, { holds, received, recentCounts: counts });
    return {
      rows: split.rows, holdout: split.holdoutExcluded, answered: null, pressure: split.pressureExcluded,
      departureHold: split.departureHoldExcluded, noelReceived: split.alreadyReceived, relanceTargets,
    };
  }
  if (filters.noel_v2_split) {
    const split = splitNoelV2Audience(rows, await loadLatestIntents(serviceClient, rows.map((r) => r.id)), counts);
    return { rows: split.rows, holdout: split.holdoutExcluded, answered: null, pressure: split.pressureExcluded, otherPeriod: split.otherPeriodExcluded, responders: split.responders };
  }
  if (!filters.exclude_owner_v2_holdout && !filters.exclude_departure_answered) {
    if (!isOwnerCampaign) return { rows, holdout: null, answered: null, pressure: null };
    const p = applyNoelPressure(rows, counts);
    return { rows: p.rows, holdout: null, answered: null, pressure: p.pressureExcluded };
  }
  const answeredIds = filters.exclude_departure_answered ? await loadAnsweredIds(serviceClient, rows.map((r) => r.id)) : new Set<string>();
  if (filters.exclude_owner_v2_holdout) {
    const split = splitDepartureAudience(rows, answeredIds, counts);
    return { rows: split.rows, holdout: split.holdoutExcluded, answered: split.alreadyAnswered, pressure: isOwnerCampaign ? split.pressureExcluded : null };
  }
  const notAnswered = rows.filter((r) => !answeredIds.has(r.id));
  const p = applyNoelPressure(notAnswered, counts);
  return { rows: p.rows, holdout: null, answered: rows.length - notAnswered.length, pressure: isOwnerCampaign ? p.pressureExcluded : null };
}

/** Gabarits dont le bouton porte un lien à jeton vers /ma-ligne/:token. */
const LINE_TOKEN_TEMPLATES: Record<string, string> = {
  "entraide-ligne-helps-with": "entraide_ligne",
  "entraide-ligne-relance": "entraide_ligne_relance",
};


const UNSUB_TOKEN_PLACEHOLDER = "__UNSUB_TOKEN__";
const DEDUPE_WINDOW_MINUTES = 5;
/** Lot IMP1 : mêmes valeurs que la contrainte mass_emails_goal_known et que src/lib/admin/emailImpact.ts. */
const MASS_EMAIL_GOALS = new Set(["apply", "publish", "reply", "help", "visit", "survey", "inform"]);

// Generate a cryptographically random 32-byte hex token (aligned with send-transactional-email)
function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Empreinte stable pour anti double-envoi. Sérialisation JSON canonique
// (clés triées) puis SHA-256 hex.
function canonicalStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalStringify).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(obj[k])}`).join(",")}}`;
}

async function computeDedupeKey(input: {
  sent_by: string;
  segment: string;
  filters: unknown;
  subject: string;
  body: string;
  cta_label?: string | null;
  cta_url?: string | null;
}): Promise<string> {
  const canonical = canonicalStringify({
    sent_by: input.sent_by,
    segment: input.segment,
    filters: input.filters ?? {},
    subject: input.subject,
    body: input.body,
    cta_label: input.cta_label ?? null,
    cta_url: input.cta_url ?? null,
  });
  const bytes = new TextEncoder().encode(canonical);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function buildHtml(subject: string, body: string, ctaLabel?: string, ctaUrl?: string): string {
  // Brand : --primary 153 42% 30% ≈ #2C6E49 (vert forêt) ; --background ≈ #FAF9F6
  const ctaBlock = ctaLabel && ctaUrl
    ? `<tr><td align="center" style="padding:32px 0 8px">
<a href="${ctaUrl}" style="display:inline-block;padding:14px 32px;background-color:#2C6E49;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;font-size:16px;box-shadow:0 4px 12px rgba(44,110,73,0.25)">${ctaLabel}</a>
</td></tr>`
    : "";

  // Le lien de désinscription contient un placeholder remplacé par le token
  // propre à chaque destinataire avant l'envoi (RGPD + RFC 8058).
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background-color:#FAF9F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF9F6;padding:32px 16px">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.04)">
<tr><td style="padding:0;background:linear-gradient(135deg,#2C6E49 0%,#3a8a5d 100%);height:6px;line-height:6px;font-size:0">&nbsp;</td></tr>
<tr><td style="padding:32px 40px 8px;text-align:center;background-color:#ffffff">
<img src="https://guardiens.fr/logo-guardiens.png" alt="Guardiens" width="120" style="display:block;margin:0 auto;height:auto"/>
</td></tr>
<tr><td style="padding:24px 40px 8px">
<h1 style="margin:0 0 20px;font-size:24px;line-height:1.3;color:#1a1a1a;font-weight:700">${subject}</h1>
<div style="margin:0;font-size:15px;line-height:1.75;color:#3a3a3a;white-space:pre-line">${body}</div>
</td></tr>
${ctaBlock}
<tr><td style="padding:24px 40px 32px"></td></tr>
<tr><td style="padding:20px 40px;border-top:1px solid #eee;background-color:#FAF9F6;text-align:center">
<p style="margin:0 0 6px;font-size:13px;color:#555;font-weight:600">Guardiens</p>
<p style="margin:0;font-size:12px;color:#888;line-height:1.6">L'entraide locale entre propriétaires et gardiens d'animaux.</p>
<p style="margin:14px 0 0;font-size:11px;color:#aaa">
<a href="https://guardiens.fr" style="color:#aaa;text-decoration:none">guardiens.fr</a>
&nbsp;·&nbsp;
<a href="https://guardiens.fr/unsubscribe?token=${UNSUB_TOKEN_PLACEHOLDER}" style="color:#aaa;text-decoration:underline">Se désinscrire</a>
</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

/**
 * Filtres RGPD/délivrabilité obligatoires, non désactivables :
 *   - exclusion des emails dans `suppressed_emails` (fail-closed)
 *   - exclusion des users avec `email_preferences.product_emails = false`
 * Throw si une requête échoue → l'appelant doit ABORTER l'envoi (500).
 */
/** Taille max des listes passées dans un .in() (URL PostgREST, casse vers 390 UUID). Les insertions en corps POST gardent 500. */
export const IN_CHUNK = 150;
export { lookupActiveLineTokens, LINE_TOKEN_CHUNK } from "./lineTokens.ts";
import { lookupActiveLineTokens } from "./lineTokens.ts";

async function applyMandatoryComplianceFilters<T extends { id: string; email: string }>(
  // deno-lint-ignore no-explicit-any
  serviceClient: any,
  profiles: T[],
): Promise<T[]> {
  if (profiles.length === 0) return profiles;

  const lowerEmails = Array.from(new Set(profiles.map((p) => p.email.toLowerCase())));
  const userIds = Array.from(new Set(profiles.map((p) => p.id)));
  // Chunk agressif : les user_id (UUID 36c) explosent la longueur d'URL PostgREST (>16 Ko => "error sending request").
  const CHUNK = IN_CHUNK;

  // 1. Suppression list — fail-closed
  const suppressedSet = new Set<string>();
  for (let i = 0; i < lowerEmails.length; i += CHUNK) {
    const chunk = lowerEmails.slice(i, i + CHUNK);
    const { data, error } = await serviceClient
      .from("suppressed_emails")
      .select("email")
      .in("email", chunk);
    if (error) throw new Error(`Suppression check failed: ${error.message}`);
    for (const row of (data || []) as any[]) {
      if (row.email) suppressedSet.add(String(row.email).toLowerCase());
    }
  }

  // 2. Opt-out produit (obligatoire pour les campagnes de masse — catégorie 'product')
  const optedOutIds = new Set<string>();
  for (let i = 0; i < userIds.length; i += CHUNK) {
    const chunk = userIds.slice(i, i + CHUNK);
    const { data, error } = await serviceClient
      .from("email_preferences")
      .select("user_id")
      .eq("product_emails", false)
      .in("user_id", chunk);
    if (error) throw new Error(`Product opt-out check failed: ${error.message}`);
    for (const row of (data || []) as any[]) {
      if (row.user_id) optedOutIds.add(row.user_id);
    }
  }

  return profiles.filter(
    (p) => !suppressedSet.has(p.email.toLowerCase()) && !optedOutIds.has(p.id),
  );
}

/**
 * Récupère ou crée les tokens de désinscription (une ligne par email).
 * Retourne une map lowerEmail → token. Throw si une requête échoue.
 */
async function ensureUnsubscribeTokens(
  // deno-lint-ignore no-explicit-any
  serviceClient: any,
  emails: string[],
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const lowerEmails = Array.from(new Set(emails.map((e) => e.toLowerCase())));
  if (lowerEmails.length === 0) return map;

  const INS_CHUNK = 500; // upsert en corps POST uniquement

  for (let i = 0; i < lowerEmails.length; i += IN_CHUNK) {
    const chunk = lowerEmails.slice(i, i + IN_CHUNK);
    const { data, error } = await serviceClient
      .from("email_unsubscribe_tokens")
      .select("email, token")
      .in("email", chunk);
    if (error) throw new Error(`Token lookup failed: ${error.message}`);
    for (const row of (data || []) as any[]) {
      if (row.email && row.token) map.set(String(row.email).toLowerCase(), row.token);
    }
  }

  const missing = lowerEmails.filter((e) => !map.has(e));
  if (missing.length > 0) {
    const rows = missing.map((email) => ({ email, token: generateToken() }));
    for (let i = 0; i < rows.length; i += INS_CHUNK) {
      const chunk = rows.slice(i, i + INS_CHUNK);
      const { error } = await serviceClient
        .from("email_unsubscribe_tokens")
        .upsert(chunk, { onConflict: "email", ignoreDuplicates: true });
      if (error) throw new Error(`Token upsert failed: ${error.message}`);
    }
    // Re-read pour récupérer le token effectif (gère les races concurrentes)
    for (let i = 0; i < missing.length; i += IN_CHUNK) {
      const chunk = missing.slice(i, i + IN_CHUNK);
      const { data, error } = await serviceClient
        .from("email_unsubscribe_tokens")
        .select("email, token")
        .in("email", chunk);
      if (error) throw new Error(`Token re-read failed: ${error.message}`);
      for (const row of (data || []) as any[]) {
        if (row.email && row.token) map.set(String(row.email).toLowerCase(), row.token);
      }
    }
  }

  return map;
}

/**
 * Applique tous les filtres et retourne la liste de profils correspondants {id, email}.
 * Logique côté serveur — utilise le service-role client.
 */

/**
 * Lot MAIL1 (14/11/2026) : lecture complète d'une table d'exclusion, par pages
 * de 1 000 lignes triées. Une lecture sans pagination s'arrête à 1 000 lignes :
 * au-delà, un filtre « aucune candidature jamais » laisserait passer des
 * membres qui ont candidaté. Une erreur arrête l'envoi plutôt que d'élargir
 * l'audience.
 */
export async function readAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>,
  label: string,
  size = 1000,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += size) {
    const { data, error } = await page(from, from + size - 1);
    if (error) throw new Error(`${label} read failed: ${error.message}`);
    const chunk = (data ?? []) as T[];
    rows.push(...chunk);
    if (chunk.length < size) break;
  }
  return rows;
}

async function fetchTargetedProfiles(
  // deno-lint-ignore no-explicit-any
  serviceClient: any,
  segment: string,
  filters: MassEmailFilters,
): Promise<{ id: string; email: string; first_name: string | null }[]> {
  let query = serviceClient
    .from("profiles")
    .select("id, email, first_name, postal_code, city, avatar_url, identity_verified, profile_completion, completed_sits_count, is_founder, created_at, role, account_status, available_for_help, helps_with, suspended_at, suspended_until, latitude, longitude");

  // Comptes actifs uniquement
  if (filters.comptes_actifs) query = query.eq("account_status", "active");

  // Disponible pour un coup de main
  if (filters.available_for_help) query = query.eq("available_for_help", true);

  // Segment
  if (segment === "gardiens") query = query.in("role", ["sitter", "both"]);
  else if (segment === "proprios") query = query.in("role", ["owner", "both"]);
  else if (segment === "fondateurs") query = query.eq("is_founder", true);

  // Géo
  if (filters.postal_prefix) {
    query = query.like("postal_code", `${filters.postal_prefix}%`);
  }
  if (filters.city) {
    query = query.ilike("city", `%${filters.city}%`);
  }
  // Lot OUT3 : cadre autour du lieu dans la requête, distance exacte plus bas.
  const near = nearBox(filters.near);
  if (near) {
    query = query.gte("latitude", near.south).lte("latitude", near.north).gte("longitude", near.west).lte("longitude", near.east);
  }

  // ID vérifiée
  if (filters.id_verifiee) query = query.eq("identity_verified", true);

  // Complétion min
  if (filters.profile_completion_min && filters.profile_completion_min > 0) {
    query = query.gte("profile_completion", filters.profile_completion_min);
  }

  // Complétion max — cibler profils peu remplis
  if (filters.profile_completion_max !== undefined && filters.profile_completion_max < 100) {
    query = query.lte("profile_completion", filters.profile_completion_max);
  }

  // Onboarding complete (≥ 80%)
  if (filters.onboarding_complete) query = query.gte("profile_completion", 80);

  // Fondateur
  if (filters.fondateur_only) query = query.eq("is_founder", true);

  // Min completed sits
  if (filters.min_completed_sits && filters.min_completed_sits > 0) {
    query = query.gte("completed_sits_count", filters.min_completed_sits);
  }

  // Cycle de vie : inscrits depuis < N jours (nouveaux)
  if (filters.inscrits_depuis_jours && filters.inscrits_depuis_jours > 0) {
    const since = new Date(Date.now() - filters.inscrits_depuis_jours * 86400000).toISOString();
    query = query.gte("created_at", since);
  }
  // Cycle de vie : inscrits avant > N jours (anciens)
  if (filters.inscrits_avant_jours && filters.inscrits_avant_jours > 0) {
    const before = new Date(Date.now() - filters.inscrits_avant_jours * 86400000).toISOString();
    query = query.lte("created_at", before);
  }

  // Lot ENQ2b : vus sur le site depuis N jours au plus. Filtré dans la requête :
  // les lignes retenues plus bas ne gardent que id, email et prénom.
  if (filters.seen_within_days && filters.seen_within_days > 0) {
    query = query.gte("last_seen_at", new Date(Date.now() - filters.seen_within_days * 86400000).toISOString());
  }

  // has_completed_sits
  if (filters.has_completed_sits === "yes") {
    query = query.gt("completed_sits_count", 0);
  } else if (filters.has_completed_sits === "no") {
    query = query.or("completed_sits_count.is.null,completed_sits_count.eq.0");
  }

  // Pagination — Supabase limite à 1000 par défaut, on récupère tout
  const all: { id: string; email: string; first_name: string | null }[] = [];
  const PAGE = 1000;
  let from = 0;
  while (true) {
    const { data, error } = await query.range(from, from + PAGE - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    for (const p of data as any[]) {
      if (!p.email) continue;
      if (near && !isNear(filters.near!, p.latitude, p.longitude)) continue;
      // Ligne d'entraide non renseignée (null, vide ou espaces)
      if (filters.helps_with_empty && String(p.helps_with ?? "").trim().length > 0) continue;
      // Lot W0 (point 7) : compte suspendu (sans échéance ou échéance future)
      // ou inactif, toujours exclu, quel que soit le préréglage.
      if (isAccountBlockedForMarketing(p)) continue;
      all.push({ id: p.id, email: p.email, first_name: p.first_name ?? null });
    }
    if (data.length < PAGE) break;
    from += PAGE;
  }

  // Filtre abonnés actifs (cross-table)
  let result: { id: string; email: string; first_name: string | null }[] = all;

  // Relance : destinataires d'une campagne précise, ouvreurs en tête.
  if (filters.received_mass_email_id) {
    const opened = new Set<string>();
    const received = new Set<string>();
    for (let from = 0; ; from += 1000) {
      const { data, error } = await serviceClient
        .from("mass_email_sends")
        .select("recipient_email, first_opened_at")
        .eq("mass_email_id", filters.received_mass_email_id)
        .range(from, from + 999);
      if (error) throw new Error(`received filter failed: ${error.message}`);
      for (const row of (data ?? []) as any[]) {
        const e = String(row.recipient_email ?? "").toLowerCase();
        received.add(e);
        if (row.first_opened_at) opened.add(e);
      }
      if (!data || data.length < 1000) break;
    }
    result = result.filter((p) => received.has(p.email.toLowerCase()));
    if (filters.prioritize_opened) {
      result = [...result].sort((a, b) =>
        Number(opened.has(b.email.toLowerCase())) - Number(opened.has(a.email.toLowerCase())));
    }
  }

  // Exclusion des comptes administrateurs
  if (filters.exclude_admins) {
    const { data: admins, error: adminErr } = await serviceClient
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");
    if (adminErr) throw new Error(`Admin exclusion failed: ${adminErr.message}`);
    const adminIds = new Set((admins || []).map((r: any) => r.user_id));
    result = result.filter((p) => !adminIds.has(p.id));
  }

  if (filters.abonnes_actifs) {
    const subs = await readAll<{ user_id: string }>((from, to) => serviceClient
      .from("subscriptions")
      .select("user_id")
      .in("status", ["active", "trial"])
      .order("user_id", { ascending: true })
      .range(from, to), "subscriptions");
    const activeIds = new Set(subs.map((s) => s.user_id));
    result = result.filter((p) => activeIds.has(p.id));
  }

  // === Filtres dormants/inactifs (cross-table) ===

  // Aucune candidature jamais envoyée
  if (filters.no_application_ever) {
    const appSitters = await readAll<{ sitter_id: string }>((from, to) => serviceClient
      .from("applications")
      .select("sitter_id")
      .order("id", { ascending: true })
      .range(from, to), "applications");
    const withApp = new Set(appSitters.map((a) => a.sitter_id));
    result = result.filter((p) => !withApp.has(p.id));
  }

  // Aucune annonce jamais publiée. Lot W0 : même définition que
  // never_published_sit (published_at renseigné, un brouillon ne compte pas),
  // les deux clés restent acceptées pour les préréglages enregistrés.
  if (filters.no_sit_published_ever || filters.never_published_sit) {
    const published = await loadPublishedOwnerIds(serviceClient);
    result = result.filter((p) => !published.has(p.id));
  }

  // Aucune conversation jamais (ni owner ni sitter)
  if (filters.no_conversation_ever) {
    const convs = await readAll<{ owner_id: string | null; sitter_id: string | null }>((from, to) => serviceClient
      .from("conversations")
      .select("owner_id, sitter_id")
      .order("id", { ascending: true })
      .range(from, to), "conversations");
    const withConv = new Set<string>();
    for (const c of convs) {
      if (c.owner_id) withConv.add(c.owner_id);
      if (c.sitter_id) withConv.add(c.sitter_id);
    }
    result = result.filter((p) => !withConv.has(p.id));
  }

  // Pas connecté depuis N jours (auth.users via admin API)
  if (filters.no_signin_since_days && filters.no_signin_since_days > 0) {
    const cutoff = Date.now() - filters.no_signin_since_days * 86400000;
    // listUsers paginé — on récupère tout
    const inactiveIds = new Set<string>();
    let page = 1;
    const perPage = 1000;
    while (true) {
      const { data: usersPage, error: uErr } = await (serviceClient.auth as any).admin.listUsers({
        page, perPage,
      });
      if (uErr) {
        console.error("listUsers error:", uErr);
        break;
      }
      const users = usersPage?.users || [];
      for (const u of users) {
        const lastSignIn = u.last_sign_in_at ? new Date(u.last_sign_in_at).getTime() : null;
        // Inactif si jamais connecté OU dernière connexion antérieure au cutoff
        if (lastSignIn === null || lastSignIn < cutoff) {
          inactiveIds.add(u.id);
        }
      }
      if (users.length < perPage) break;
      page++;
      if (page > 50) break; // garde-fou : max 50k users
    }
    result = result.filter((p) => inactiveIds.has(p.id));
  }

  // Aucune petite mission (coup de main) publiée
  if (filters.no_mission_ever) {
    const missionAuthors = await readAll<{ user_id: string }>((from, to) => serviceClient
      .from("small_missions")
      .select("user_id")
      .order("id", { ascending: true })
      .range(from, to), "small_missions");
    const withMission = new Set(missionAuthors.map((m) => m.user_id));
    result = result.filter((p) => !withMission.has(p.id));
  }

  // Respect opt-out catégorie "product" (conseils / accompagnement)
  if (filters.respect_product_optout) {
    const optOuts = await readAll<{ user_id: string }>((from, to) => serviceClient
      .from("email_preferences")
      .select("user_id")
      .eq("product_emails", false)
      .order("user_id", { ascending: true })
      .range(from, to), "email_preferences");
    const optedOut = new Set(optOuts.map((p) => p.user_id));
    result = result.filter((p) => !optedOut.has(p.id));
  }



  // Exclusion explicite par user_id (ex: ne pas envoyer au propriétaire d'une annonce mise en avant)
  if (filters.exclude_user_ids && filters.exclude_user_ids.length > 0) {
    const excluded = new Set(filters.exclude_user_ids);
    result = result.filter((p) => !excluded.has(p.id));
  }


  // Lot VOEUX2 : liste précise de membres. Les autres filtres s'appliquent aussi
  // (désinscrits, suspendus, admins). Liste vide ou illisible : personne.
  if (filters.only_user_ids !== undefined) {
    const only = new Set(Array.isArray(filters.only_user_ids) ? filters.only_user_ids : []);
    result = result.filter((p) => only.has(p.id));
  }

  // Anciens publiants (lot N7) : déjà publié, rien de publié à venir.
  if (filters.past_published_no_upcoming) {
    const published = await loadPublishedOwnerIds(serviceClient);
    const todayParis = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
    const upcoming = new Set<string>();
    for (let from = 0; ; from += 1000) {
      const { data, error } = await serviceClient.from("sits").select("user_id")
        .eq("status", "published").or(`end_date.is.null,end_date.gte.${todayParis}`)
        .order("id", { ascending: true }).range(from, from + 999);
      if (error) throw new Error(`upcoming sits lookup failed: ${error.message}`);
      for (const r of data ?? []) upcoming.add((r as { user_id: string }).user_id);
      if (!data || data.length < 1000) break;
    }
    result = result.filter((p) => published.has(p.id) && !upcoming.has(p.id));
  }

  // Lot ENQ2 : enquête pas encore commencée (« vus récemment » est filtré dans la requête, plus haut).
  if (filters.exclude_survey_started) {
    const started = new Set<string>();
    for (let from = 0; ; from += 1000) {
      const { data, error } = await serviceClient.from("member_survey_runs").select("user_id")
        .eq("survey", ENQUETE_SURVEY_ID).order("user_id", { ascending: true }).range(from, from + 999);
      if (error) throw new Error(`member_survey_runs lookup failed: ${error.message}`);
      for (const r of data ?? []) started.add((r as { user_id: string }).user_id);
      if (!data || data.length < 1000) break;
    }
    result = result.filter((p) => !started.has(p.id));
  }

  // Suivi fondateur (lot N3)
  if (filters.exclude_founder_followup) {
    const followed = await loadFounderFollowupIds(serviceClient);
    result = result.filter((p) => !followed.has(p.id));
  }

  // Ouvreurs récents en tête (lot N3) : ordre de mise en file, rien n'est exclu.
  if (filters.prioritize_recent_openers) {
    const since = new Date(Date.now() - 90 * 86400000).toISOString();
    const lastOpen = new Map<string, number>();
    for (let from = 0; ; from += 1000) {
      const { data, error } = await serviceClient
        .from("mass_email_sends")
        .select("recipient_email, first_opened_at")
        .gte("first_opened_at", since)
        .order("id", { ascending: true })
        .range(from, from + 999);
      if (error) throw new Error(`recent openers failed: ${error.message}`);
      for (const row of (data ?? []) as any[]) {
        const e = String(row.recipient_email ?? "").toLowerCase();
        const t = new Date(row.first_opened_at).getTime();
        if (t > (lastOpen.get(e) ?? 0)) lastOpen.set(e, t);
      }
      if (!data || data.length < 1000) break;
    }
    result = [...result].sort((a, b) =>
      (lastOpen.get(b.email.toLowerCase()) ?? 0) - (lastOpen.get(a.email.toLowerCase()) ?? 0));
  }

  return result;
}

/** Données Noël par destinataire, coordonnées relues côté serveur (jamais transmises). */
async function noelDataByProfile(
  // deno-lint-ignore no-explicit-any
  serviceClient: any,
  ids: string[],
): Promise<Map<string, NoelTemplateData>> {
  const owners: any[] = [];
  for (let i = 0; i < ids.length; i += IN_CHUNK) {
    const { data, error } = await serviceClient
      .from("profiles")
      .select("id, first_name, city, latitude, longitude")
      .in("id", ids.slice(i, i + IN_CHUNK));
    if (error) throw new Error(`noel owners lookup failed: ${error.message}`);
    owners.push(...(data ?? []));
  }
  return buildNoelDataFor(serviceClient, owners);
}

/**
 * Nombre de profils ayant renseigné leur ligne d'entraide (`helps_with`).
 * Sert de garde de vivier : un email qui renvoie vers la page Entraide n'a de
 * sens que si cette page montre assez de personnes.
 */
async function countHelpsWithProfiles(
  // deno-lint-ignore no-explicit-any
  serviceClient: any,
): Promise<number> {
  const { count, error } = await serviceClient
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .not("helps_with", "is", null)
    .neq("helps_with", "");
  if (error) throw new Error(`helps_with count failed: ${error.message}`);
  return count ?? 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = user.id;

    // Admin check
    const serviceClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: roleData } = await serviceClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleData) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload = await req.json();
    const mode: "count" | "send" = payload.mode || "send";
    const segment: string = payload.segment || "tous";
    const filters: MassEmailFilters = payload.filters || {};
    // Lot IMP1 : ce que l'équipe attend de cet envoi. Une valeur inconnue s'enregistre vide, l'envoi part quand même.
    const goal = typeof payload.goal === "string" && MASS_EMAIL_GOALS.has(payload.goal) ? payload.goal : null;

    // Lot V1 : relance J+3 sans campagne désignée, la dernière campagne v3 non annulée.
    if (filters.noel_v3 && filters.template_name === NOEL_V3_RELANCE_TEMPLATE && !filters.noel_v3_relance_of) {
      const id = (await loadNoelV3Campaign(serviceClient, null))?.id;
      if (!id) {
        return new Response(JSON.stringify({ error: "Aucune campagne owner-noel-v3 envoyée : la relance attend l'email de Noël." }), {
          status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      filters.noel_v3_relance_of = id;
    }

    // Mode COUNT — estimation réelle : applique aussi les filtres obligatoires
    // (suppression list + opt-out produit) pour ne pas surestimer.
    if (mode === "count") {
      const departure = await applyDepartureFilters(serviceClient, await fetchTargetedProfiles(serviceClient, segment, filters), filters, { utmCampaign: payload.utm_campaign ?? null });
      const profiles = departure.rows;
      let compliant: { id: string; email: string }[];
      try {
        compliant = await applyMandatoryComplianceFilters(serviceClient, profiles);
      } catch (e) {
        console.error("Compliance filter failed in count mode:", e);
        return new Response(JSON.stringify({ error: "Failed to verify compliance filters" }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const uniqueEmails = new Set(compliant.map((p) => p.email));
      let helpsWithCount: number | null = null;
      if (filters.min_helps_with_profiles && filters.min_helps_with_profiles > 0) {
        try {
          helpsWithCount = await countHelpsWithProfiles(serviceClient);
        } catch (e) {
          console.error("helps_with count failed in count mode:", e);
        }
      }
      let variantA: number | null = null;
      let variantB: number | null = null;
      let respondersNoel = 0, respondersHiver = 0;
      if (filters.template_name === OWNER_NOEL_TEMPLATE) {
        const seen = new Set<string>();
        const ids = compliant.filter((p) => !seen.has(p.email) && seen.add(p.email)).map((p) => p.id);
        const noel = await noelDataByProfile(serviceClient, ids);
        variantA = 0; variantB = 0;
        for (const id of ids) {
          const r = departure.responders?.get(id);
          if (r === "noel") respondersNoel++;
          else if (r === "hiver") respondersHiver++;
          else (noel.get(id)?.variant === "A" ? variantA++ : variantB++);
        }
      }
      // Lot V1 : répartition par variante, lecture seule (aucun jeton créé en estimation).
      let v3Counts: Record<string, number> | null = null;
      if (filters.noel_v3) {
        const seen = new Set<string>();
        const ids = compliant.filter((p) => !seen.has(p.email) && seen.add(p.email)).map((p) => p.id);
        const facts = await loadOwnerNoelFacts(serviceClient, ids);
        v3Counts = { pret: 0, photo: 0, logement: 0 };
        for (const id of ids) {
          const f = facts.get(id);
          v3Counts[noelV3Variant({ hasProperty: !!f?.property, photoCount: f?.photoCount ?? 0 })]++;
        }
      }
      // Lot OUT3 : ce que ces personnes ont déjà reçu cette semaine, pour information.
      const { data: recent, error: recentErr } = uniqueEmails.size > 0
        ? await serviceClient.rpc("recipients_recent_emails", { p_emails: [...uniqueEmails] })
        : { data: null, error: null };
      if (recentErr) console.error("recipients_recent_emails:", recentErr.message);
      return new Response(JSON.stringify({
        count: uniqueEmails.size,
        recent: recent ?? null,
        ...(v3Counts ? {
          noel_v3_variants: v3Counts,
          departure_hold_excluded: departure.departureHold ?? 0,
          noel_already_received: departure.noelReceived ?? 0,
          ...(departure.relanceTargets !== undefined ? { relance_targets: departure.relanceTargets } : {}),
        } : {}),
        variant_a: variantA,
        variant_b: variantB,
        holdout_excluded: departure.holdout,
        already_answered: departure.answered,
        pressure_excluded: departure.pressure,
        already_received: departure.alreadyReceived ?? null,
        admins_excluded: departure.admins ?? 0,
        ...(filters.noel_v2_split ? {
          responders_noel: respondersNoel,
          responders_hiver: respondersHiver,
          other_period_excluded: departure.otherPeriod ?? 0,
        } : {}),
        helps_with_count: helpsWithCount,
        helps_with_required: filters.min_helps_with_profiles ?? null,
      }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Mode SEND
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");
    const { subject, body, cta_label, cta_url } = payload;
    if (!subject || !body) {
      return new Response(JSON.stringify({ error: "Missing subject/body" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Garde de vivier : l'envoi refuse de partir tant que la page Entraide
    // n'affiche pas assez de personnes.
    if (filters.min_helps_with_profiles && filters.min_helps_with_profiles > 0) {
      let helpsWithCount: number;
      try {
        helpsWithCount = await countHelpsWithProfiles(serviceClient);
      } catch (e) {
        console.error("helps_with guard failed:", e);
        return new Response(JSON.stringify({ error: "Failed to verify the mutual aid pool" }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (helpsWithCount < filters.min_helps_with_profiles) {
        return new Response(JSON.stringify({
          error: `Envoi bloqué : ${helpsWithCount} profils ont renseigné leur ligne d'entraide, le minimum requis est ${filters.min_helps_with_profiles}. Relancez le segment A d'abord.`,
          helps_with_count: helpsWithCount,
          helps_with_required: filters.min_helps_with_profiles,
        }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Lot A8 : la clé utm des emails libres est persistée dans les filtres.
    if (!filters.template_name && typeof payload.utm_campaign === "string" && payload.utm_campaign.trim()) {
      filters.utm_campaign = payload.utm_campaign.trim().slice(0, 80);
    }
    const dedupeKey = await computeDedupeKey({
      sent_by: userId,
      segment,
      filters,
      subject,
      body,
      cta_label,
      cta_url,
    });
    // La reprise d'une même campagne (même empreinte) ne se compte pas comme doublon.
    const departureSend = await applyDepartureFilters(serviceClient, await fetchTargetedProfiles(serviceClient, segment, filters), filters, {
      utmCampaign: filters.utm_campaign ?? null, ctaUrl: cta_url ?? null, excludeDedupeKey: dedupeKey,
    });
    const rawProfiles = departureSend.rows;

    // Filtres RGPD/délivrabilité obligatoires (non désactivables) —
    // fail-closed : si la vérif échoue, on n'envoie RIEN.
    let profiles: { id: string; email: string; first_name: string | null }[];
    try {
      profiles = await applyMandatoryComplianceFilters(serviceClient, rawProfiles);
    } catch (e) {
      console.error("Compliance filter failed — aborting send:", e);
      return new Response(JSON.stringify({ error: "Failed to verify compliance filters" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const recipients = [...new Set(profiles.map((p) => p.email))];

    // Lot A8 : le nombre saisi par l'admin à la confirmation doit être exact.
    {
      if (expectedCountMismatch(payload.expected_count, recipients.length)) {
        return new Response(JSON.stringify({
          error: `Le nombre confirmé (${payload.expected_count}) ne correspond pas à l'audience réelle (${recipients.length}). Rien n'est parti.`,
          count: recipients.length,
          expected_count: payload.expected_count,
        }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }
    const expectedRecipientCount = Number(payload.expected_recipient_count);
    const maxRecipients = Number(payload.max_recipients);
    if (
      (Number.isFinite(expectedRecipientCount) && recipients.length !== expectedRecipientCount)
      || (Number.isFinite(maxRecipients) && recipients.length > maxRecipients)
    ) {
      return new Response(JSON.stringify({
        error: "Recipient safety check failed",
        count: recipients.length,
        expected_recipient_count: Number.isFinite(expectedRecipientCount) ? expectedRecipientCount : null,
        max_recipients: Number.isFinite(maxRecipients) ? maxRecipients : null,
      }), {
        status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (recipients.length === 0) {
      return new Response(JSON.stringify({ error: "No recipients found" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Lot V1 : la relance J+3 vise une campagne v3 envoyée il y a 72 heures au moins.
    if (filters.noel_v3 && filters.template_name === NOEL_V3_RELANCE_TEMPLATE) {
      const j0 = await loadNoelV3Campaign(serviceClient, filters.noel_v3_relance_of ?? "");
      if (!j0) {
        return new Response(JSON.stringify({ error: "La relance vise une campagne owner-noel-v3 existante. Rien n'est parti." }), {
          status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (relanceTooEarly(j0.created_at)) {
        return new Response(JSON.stringify({ error: "La relance part 72 heures après l'email de Noël, pas avant. Rien n'est parti." }), {
          status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Garde-fou gabarit : un template_name part uniquement par la file, qui rend
    // le gabarit réel. Le chemin synchrone enverrait le corps générique du
    // préréglage. Vérifié AVANT toute création de ligne mass_emails.
    if (filters.template_name) {
      const { data: qState } = await serviceClient
        .from("email_send_state")
        .select("mass_email_use_queue")
        .eq("id", 1)
        .maybeSingle();
      if (!(qState as { mass_email_use_queue?: boolean } | null)?.mass_email_use_queue) {
        return new Response(JSON.stringify({
          error: "Ce gabarit part uniquement par la file d'envoi. Activez la file avant de lancer.",
        }), {
          status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // === Anti double-envoi (fingerprint) =====================================
    // Empêche double-clic / rejeu sur timeout : si une campagne équivalente
    // (même auteur + segment + filtres + contenu) a été créée dans les 5
    // dernières minutes, on la RÉUTILISE au lieu d'en créer une nouvelle.
    const dedupeCutoff = new Date(Date.now() - DEDUPE_WINDOW_MINUTES * 60_000).toISOString();

    let campaignId: string;
    let resumed = false;
    {
      const { data: existing, error: exErr } = await serviceClient
        .from("mass_emails")
        .select("id, status")
        .eq("dedupe_key", dedupeKey)
        .gte("created_at", dedupeCutoff)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (exErr) throw new Error(`Dedupe lookup failed: ${exErr.message}`);

      if (existing?.id) {
        campaignId = existing.id as string;
        resumed = true;
        // Reprend le verrou / heartbeat pour indiquer qu'un envoi est en cours
        await serviceClient
          .from("mass_emails")
          .update({ status: "sending", locked_at: new Date().toISOString(), heartbeat_at: new Date().toISOString() })
          .eq("id", campaignId);
      } else {
        const nowIso = new Date().toISOString();
        const { data: campaign, error: campErr } = await serviceClient
          .from("mass_emails")
          .insert({
            segment,
            filters: filters as any,
            subject,
            body,
            goal,
            cta_label: cta_label || null,
            cta_url: cta_url || null,
            recipients_count: 0, // sera mis à jour après envoi
            status: "sending",
            sent_by: userId,
            dedupe_key: dedupeKey,
            locked_at: nowIso,
            heartbeat_at: nowIso,
          })
          .select("id")
          .single();
        if (campErr || !campaign) {
          throw new Error(`Failed to create campaign row: ${campErr?.message}`);
        }
        campaignId = campaign.id as string;
      }
    }

    // === Reprise : exclure les destinataires déjà envoyés pour cette campagne
    let remainingRecipients = recipients;
    if (resumed) {
      const alreadySent = new Set<string>();
      const LOOK_CHUNK = IN_CHUNK;
      for (let i = 0; i < recipients.length; i += LOOK_CHUNK) {
        const chunk = recipients.slice(i, i + LOOK_CHUNK);
        const { data, error } = await serviceClient
          .from("mass_email_sends")
          .select("recipient_email")
          .eq("mass_email_id", campaignId)
          .eq("status", "sent")
          .in("recipient_email", chunk);
        if (error) throw new Error(`Resume lookup failed: ${error.message}`);
        for (const row of (data || []) as any[]) {
          if (row.recipient_email) alreadySent.add(row.recipient_email);
        }
      }
      remainingRecipients = recipients.filter((e) => !alreadySent.has(e));
      if (remainingRecipients.length === 0) {
        await serviceClient
          .from("mass_emails")
          .update({
            status: "sent",
            heartbeat_at: new Date().toISOString(),
          })
          .eq("id", campaignId);
        return new Response(
          JSON.stringify({ sent: 0, errors: 0, resumed: true, campaign_id: campaignId, note: "already delivered" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    // Tokens de désinscription par destinataire (RGPD + List-Unsubscribe)
    let tokenMap: Map<string, string>;
    try {
      tokenMap = await ensureUnsubscribeTokens(serviceClient, remainingRecipients);
    } catch (e) {
      console.error("Unsubscribe token provisioning failed — aborting send:", e);
      return new Response(JSON.stringify({ error: "Failed to prepare unsubscribe tokens" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // === FLAG : bascule enqueue-only ========================================
    // Défaut = false = ancien chemin synchrone Resend inchangé (Phase 1).
    // Toggle : UPDATE public.email_send_state SET mass_email_use_queue = true WHERE id = 1;
    let useQueue = false;
    {
      const { data: state } = await serviceClient
        .from("email_send_state")
        .select("mass_email_use_queue")
        .eq("id", 1)
        .maybeSingle();
      useQueue = !!(state as { mass_email_use_queue?: boolean } | null)?.mass_email_use_queue;
    }

    if (useQueue) {
      // Chemin queue : insère lignes `queued`, pousse 1 message pgmq / destinataire,
      // renvoie immédiatement. Le worker `process-mass-email-queue` fera l'envoi.
      const queuedRows = remainingRecipients.map((email) => ({
        mass_email_id: campaignId,
        recipient_email: email,
        resend_id: null as string | null,
        status: "queued",
        error_message: null as string | null,
      }));
      const INS_CHUNK = 500;
      for (let i = 0; i < queuedRows.length; i += INS_CHUNK) {
        const chunk = queuedRows.slice(i, i + INS_CHUNK);
        const { error } = await serviceClient
          .from("mass_email_sends")
          .upsert(chunk, {
            onConflict: "mass_email_id,recipient_email",
            ignoreDuplicates: true,
          });
        if (error) console.error(`queued upsert error (chunk ${i}):`, error);
      }

      const firstNameByEmail = new Map<string, string>();
      const idByEmail = new Map<string, string>();
      const cardByEmail = new Map<string, { city?: string; avatarUrl?: string }>();
      for (const profile of profiles) {
        firstNameByEmail.set(profile.email.toLowerCase(), (profile.first_name ?? "").trim());
        cardByEmail.set(profile.email.toLowerCase(), entraideCardData(profile as any));
        idByEmail.set(profile.email.toLowerCase(), profile.id);
      }

      // Lien à jeton /ma-ligne/:token, 30 jours, réutilisable, un par destinataire.
      const lineCampaign = filters.template_name ? LINE_TOKEN_TEMPLATES[filters.template_name] : undefined;
      const lineUrlByEmail = new Map<string, string>();
      if (lineCampaign) {
        const expires = new Date(Date.now() + HELPS_WITH_TOKEN_DAYS * 86400000).toISOString();
        const profileIds = [...new Set(remainingRecipients
          .map((email) => idByEmail.get(email.toLowerCase()))
          .filter((id): id is string => !!id))];
        // Un seul jeton actif par profil : réutiliser le jeton valide existant.
        // Arrêt explicite avant tout envoi si la lecture échoue durablement.
        const activeByProfile = await lookupActiveLineTokens(serviceClient as any, profileIds, new Date().toISOString());
        const rows: Array<{ token: string; profile_id: string; expires_at: string }> = [];
        for (const email of remainingRecipients) {
          const profileId = idByEmail.get(email.toLowerCase());
          if (!profileId) continue;
          let token = activeByProfile.get(profileId);
          if (!token) {
            token = generateToken();
            activeByProfile.set(profileId, token);
            rows.push({ token, profile_id: profileId, expires_at: expires });
          }
          lineUrlByEmail.set(email.toLowerCase(), lineUrlForToken(token, lineCampaign));
        }
        for (let i = 0; i < rows.length; i += 500) {
          const { error } = await serviceClient.from("helps_line_tokens").insert(rows.slice(i, i + 500));
          if (error) throw new Error(`line token mint failed: ${error.message}`);
        }
      }

      // Noël 2026 : données calculées au lancement, sans coordonnées.
      let noelByProfile: Map<string, NoelTemplateData> | null = null;
      if (filters.template_name === OWNER_NOEL_TEMPLATE) {
        const ids = remainingRecipients
          .map((email) => idByEmail.get(email.toLowerCase()))
          .filter((id): id is string => !!id);
        noelByProfile = await noelDataByProfile(serviceClient, ids);
        // Lot N6 : répondants noel/hiver en mode répondant, les autres reçoivent les boutons de période.
        if (filters.noel_v2_split) {
          const responders = departureSend.responders ?? new Map<string, NoelResponderPeriod>();
          const others = ids.filter((id) => !responders.has(id));
          const tokens = await mintDepartureTokens(serviceClient, others);
          const pool = responders.size > 0 ? await loadSitterPool(serviceClient) : undefined;
          for (const id of ids) {
            const base = noelByProfile.get(id) ?? { firstName: "", variant: "B" as const };
            const period = responders.get(id);
            if (period) noelByProfile.set(id, await buildResponderData(serviceClient, id, period, base, pool));
            else {
              const t = tokens.get(id);
              noelByProfile.set(id, { ...base, ...(t ? { periodBaseUrl: periodBaseUrl(t) } : {}) } as NoelTemplateData);
            }
          }
        }
      }

      // Lot V1 : email de Noël v3, gabarit et données par destinataire (jetons
      // de page et de période créés ici, au lancement).
      let noelV3ByProfile: Map<string, Record<string, unknown>> | null = null;
      if (filters.noel_v3 && isNoelV3Template(filters.template_name)) {
        const ids = remainingRecipients
          .map((email) => idByEmail.get(email.toLowerCase()))
          .filter((id): id is string => !!id);
        noelV3ByProfile = await buildNoelV3DataFor(serviceClient, ids) as unknown as Map<string, Record<string, unknown>>;
      }
      const relanceV3 = filters.template_name === NOEL_V3_RELANCE_TEMPLATE;

      // Lot LANC1 : email d'annonce du centre de récompenses, grade et points
      // de chaque destinataire lus au lancement (keys_grade_stats ; absent du
      // registre = Nouvelle tête, 0 point).
      let launchByProfile: Map<string, { level: number; points: number }> | null = null;
      if (filters.template_name === LANCEMENT_CLES_TEMPLATE) {
        const ids = remainingRecipients.map((e) => idByEmail.get(e.toLowerCase())).filter((id): id is string => !!id);
        launchByProfile = new Map();
        // Lots de IN_CHUNK : au-delà, l'adresse de la requête dépasse la limite de PostgREST.
        for (let i = 0; i < ids.length; i += IN_CHUNK) {
          const { data, error } = await serviceClient.from("keys_grade_stats").select("user_id, level, points").in("user_id", ids.slice(i, i + IN_CHUNK));
          if (error) throw new Error(`keys_grade_stats read failed: ${error.message}`);
          for (const r of (data ?? []) as Array<{ user_id: string; level: number | null; points: number | null }>) {
            launchByProfile.set(r.user_id, { level: Math.max(1, Number(r.level) || 1), points: Math.max(0, Number(r.points) || 0) });
          }
        }
      }

      // Lot ENQ2 : nombre de membres actifs lu une fois au lancement (même compte que le site).
      let enqueteMemberCount: number | null = null;
      if (filters.template_name === ENQUETE_TEMPLATE) {
        const { count, error } = await serviceClient.from("profiles").select("id", { count: "exact", head: true }).eq("account_status", "active");
        if (error) throw new Error(`member count failed: ${error.message}`);
        enqueteMemberCount = typeof count === "number" ? count : null;
      }

      // Question de départ (lot N4) : un lien à jeton /ma-periode par destinataire.
      const periodUrlByEmail = new Map<string, string>();
      if (filters.template_name === DEPARTURE_TEMPLATE) {
        const ids = remainingRecipients.map((e) => idByEmail.get(e.toLowerCase())).filter((id): id is string => !!id);
        const tokens = await mintDepartureTokens(serviceClient, ids);
        for (const e of remainingRecipients) {
          const t = tokens.get(idByEmail.get(e.toLowerCase()) ?? "");
          if (t) periodUrlByEmail.set(e.toLowerCase(), periodBaseUrl(t));
        }
      }

      let enqueued = 0;
      let v3Missing = 0;
      for (const email of remainingRecipients) {
        let templateName = filters.template_name;
        let v3Data: Record<string, unknown> | null = null;
        if (noelV3ByProfile) {
          v3Data = noelV3ByProfile.get(idByEmail.get(email.toLowerCase()) ?? "") ?? null;
          if (!v3Data) {
            // Sans données, aucun envoi : jamais un gabarit v3 à moitié rempli.
            v3Missing++;
            await serviceClient.from("mass_email_sends").update({ status: "skipped", last_error: "noel_v3_data_missing" })
              .eq("mass_email_id", campaignId).eq("recipient_email", email).eq("status", "queued");
            continue;
          }
          templateName = noelV3TemplateFor(v3Data as { variant: "pret" | "photo" | "logement" }, relanceV3);
        }
        const { error } = await serviceClient.rpc("enqueue_email", {
          queue_name: "mass_emails",
          payload: {
            campaign_id: campaignId,
            recipient_email: email,
            template_name: templateName,
            idempotency_key: `mass-${campaignId}-${email.toLowerCase()}`,
            template_data: v3Data
              ? v3Data
              : templateName
              ? {
                  firstName: firstNameByEmail.get(email.toLowerCase()) ?? "",
                  ...(lineUrlByEmail.has(email.toLowerCase()) ? { lineUrl: lineUrlByEmail.get(email.toLowerCase()) } : {}),
                  ...(templateName === "entraide-ligne-relance" ? (cardByEmail.get(email.toLowerCase()) ?? {}) : {}),
                  ...(periodUrlByEmail.has(email.toLowerCase()) ? { periodBaseUrl: periodUrlByEmail.get(email.toLowerCase()) } : {}),
                  ...(noelByProfile ? ((noelByProfile.get(idByEmail.get(email.toLowerCase()) ?? "") ?? { variant: "B" }) as unknown as Record<string, unknown>) : {}),
                  ...(launchByProfile ? (launchByProfile.get(idByEmail.get(email.toLowerCase()) ?? "") ?? { level: 1, points: 0 }) : {}),
                  ...(enqueteMemberCount !== null ? { memberCount: enqueteMemberCount } : {}),
                }
              : {},
          } as any,
        });
        if (error) {
          console.error("enqueue_email failed:", error, { email });
        } else {
          enqueued++;
        }
      }

      await serviceClient
        .from("mass_emails")
        .update({
          status: "sending",
          enqueued_count: enqueued,
          heartbeat_at: new Date().toISOString(),
        })
        .eq("id", campaignId);

      return new Response(
        JSON.stringify({ queued: enqueued, campaign_id: campaignId, mode: "queue", resumed, ...(noelV3ByProfile ? { noel_v3_missing: v3Missing } : {}) }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const htmlTemplate = buildHtml(subject, body, cta_label, cta_url);
    let sent = 0;
    let errors = 0;
    const BATCH_SIZE = 100;

    // Personnalisation {prénom} / {prenom} par destinataire.
    // Fallback « Bonjour » quand le prénom est vide/null : évite un « Bonjour  , »
    // vide côté destinataire et préserve une amorce polie côté objet et corps.
    const firstNameByEmail = new Map<string, string>();
    for (const p of profiles) {
      firstNameByEmail.set(p.email.toLowerCase(), (p.first_name ?? "").trim());
    }
    const FIRST_NAME_RE = /\{pr[ée]nom\}/gi;
    const personalize = (text: string, firstName: string): string => {
      const name = (firstName || "").trim();
      const replaced = text.replace(FIRST_NAME_RE, name);
      if (name) return replaced;
      // First name absent : évite "Bonjour Bonjour," / "Bonjour ,"
      return replaced
        .replace(/Bonjour\s+([,.!?;:])/gi, "Bonjour$1")
        .replace(/[ \t]{2,}/g, " ");
    };

    // Un objet email par destinataire : lien de désinscription + headers
    // List-Unsubscribe (RFC 8058, one-click) personnalisés au token.
    const unsubApiBase = `${SUPABASE_URL}/functions/v1/handle-email-unsubscribe`;
    const emailObjects = remainingRecipients.map((email) => {
      const token = tokenMap.get(email.toLowerCase()) ?? "";
      const oneClick = `${unsubApiBase}?token=${token}`;
      const uiUrl = `https://guardiens.fr/unsubscribe?token=${token}`;
      const firstName = firstNameByEmail.get(email.toLowerCase()) ?? "";
      const personalizedSubject = personalize(subject, firstName);
      const personalizedHtml = withOpenPixel(
        personalize(htmlTemplate.replaceAll(UNSUB_TOKEN_PLACEHOLDER, token), firstName),
        massOpenPixelHtml(SUPABASE_URL, campaignId, { token }),
      );
      return {
        from: SENDER_FROM,
        reply_to: REPLY_TO_ADDRESS,
        to: [email],
        subject: personalizedSubject,
        html: personalizedHtml,
        tracking: { opens: false, clicks: true },
        tags: [{ name: "campaign_id", value: campaignId }],
        headers: {
          "List-Unsubscribe": `<${oneClick}>, <${uiUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      };
    });

    let cancelled = false;
    for (let i = 0; i < emailObjects.length; i += BATCH_SIZE) {
      // Relit le statut avant chaque batch : si un admin a cliqué « Annuler »
      // via cancel-mass-email (UPDATE status='cancelled'), on stoppe la boucle
      // pour ne pas continuer à envoyer les batches restants.
      const { data: statusRow } = await serviceClient
        .from("mass_emails")
        .select("status")
        .eq("id", campaignId)
        .maybeSingle();
      if (statusRow?.status === "cancelled") {
        console.log(`send-mass-email: campaign ${campaignId} cancelled, stopping at batch ${i}`);
        cancelled = true;
        break;
      }
      const batch = emailObjects.slice(i, i + BATCH_SIZE);
      const batchEmails = remainingRecipients.slice(i, i + BATCH_SIZE);
      const batchRows: Array<{
        mass_email_id: string;
        recipient_email: string;
        resend_id: string | null;
        status: string;
        error_message: string | null;
      }> = [];

      try {
        const res = await resendFetch("https://api.resend.com/emails/batch", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify(batch),
        }, { functionName: "send-mass-email" });
        const resBody = await res.text();
        if (res.ok) {
          sent += batch.length;
          // Parse la réponse — Resend renvoie { data: [{ id }, ...] } dans l'ordre d'envoi
          let ids: string[] = [];
          try {
            const parsed = JSON.parse(resBody);
            ids = (parsed?.data || []).map((d: any) => d?.id || null);
          } catch {
            // pas grave, on stocke sans id
          }
          batchEmails.forEach((email, idx) => {
            batchRows.push({
              mass_email_id: campaignId,
              recipient_email: email,
              resend_id: ids[idx] || null,
              status: "sent",
              error_message: null,
            });
          });
        } else {
          console.error(`Batch failed (${i}): ${res.status} ${resBody}`);
          errors += batch.length;
          batchEmails.forEach((email) => {
            batchRows.push({
              mass_email_id: campaignId,
              recipient_email: email,
              resend_id: null,
              status: "failed",
              error_message: `${res.status}: ${resBody.slice(0, 200)}`,
            });
          });
        }
      } catch (e) {
        console.error(`Batch error (${i}):`, e);
        errors += batch.length;
        batchEmails.forEach((email) => {
          batchRows.push({
            mass_email_id: campaignId,
            recipient_email: email,
            resend_id: null,
            status: "failed",
            error_message: String(e).slice(0, 200),
          });
        });
      }

      // Upsert idempotent : (mass_email_id, recipient_email) est UNIQUE.
      // ignoreDuplicates → si une ligne existe déjà pour ce destinataire
      // (rejeu, race avec un autre run), on ne l'écrase pas.
      if (batchRows.length > 0) {
        const { error: insErr } = await serviceClient
          .from("mass_email_sends")
          .upsert(batchRows, {
            onConflict: "mass_email_id,recipient_email",
            ignoreDuplicates: true,
          });
        if (insErr) console.error(`mass_email_sends upsert error (chunk ${i}):`, insErr);
      }

      // Heartbeat à chaque lot (le watchdog considère silence > 5 min)
      await serviceClient
        .from("mass_emails")
        .update({ heartbeat_at: new Date().toISOString() })
        .eq("id", campaignId);

      if (i + BATCH_SIZE < emailObjects.length) {
        await new Promise((r) => setTimeout(r, 1000));
      }
    }

    // Recompte le nombre total d'envois « sent » (couvre la reprise + l'existant)
    const { count: sentTotal } = await serviceClient
      .from("mass_email_sends")
      .select("id", { count: "exact", head: true })
      .eq("mass_email_id", campaignId)
      .eq("status", "sent");

    // Met à jour la campagne avec le compte final — sans écraser un statut
    // 'cancelled' posé par cancel-mass-email pendant la boucle.
    await serviceClient
      .from("mass_emails")
      .update({
        recipients_count: sentTotal ?? sent,
        status: cancelled ? "cancelled" : (errors > 0 && sent === 0 ? "error" : "sent"),
        heartbeat_at: new Date().toISOString(),
      })
      .eq("id", campaignId)
      .neq("status", "cancelled");

    return new Response(JSON.stringify({ sent, errors, resumed, cancelled, campaign_id: campaignId }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("send-mass-email error:", err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

/**
 * Lot V1 : campagne owner-noel-v3 visée par la relance (identifiant donné),
 * ou la dernière non annulée (identifiant null). Lecture seule.
 */
async function loadNoelV3Campaign(
  // deno-lint-ignore no-explicit-any
  serviceClient: any,
  id: string | null,
): Promise<{ id: string; created_at: string } | null> {
  let q = serviceClient.from("mass_emails").select("id, created_at, status, filters")
    .eq("filters->>template_name", NOEL_V3_CAMPAIGN).neq("status", "cancelled");
  if (id !== null) q = q.eq("id", id);
  const { data, error } = await q.order("created_at", { ascending: false }).limit(1);
  if (error) throw new Error(`noel v3 campaign lookup failed: ${error.message}`);
  const row = (data ?? [])[0] as { id: string; created_at: string } | undefined;
  return row ?? null;
}
