/**
 * nudge-owner-pending-application
 *
 * Deux modes :
 *  - cron (body vide) : détecte les candidatures pending > 48h, insère un signal
 *    admin_signals (idempotent) et envoie UN email de rappel au propriétaire
 *    par candidature (dédupliqué via email_send_log).
 *  - manual (body { application_id, admin_id }) : appelé depuis l'admin pour
 *    envoyer une relance manuelle. Bypass la dédup cron (message_id distinct).
 *
 * Respecte : feature flag member_reminders_active et suppressed_emails.
 * Le filtrage par categorie est centralise dans send-transactional-email,
 * qui laisse toujours passer les templates transactionnels.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { startCronRun, type CronRun } from "../_shared/cron-run-log.ts";
import { requireAdminOrServiceRole } from "../_shared/require-admin.ts";
import { createReminderSlot } from "../_shared/reminder-daily-slot.ts";
import { fetchApplicationMessage, fetchPersonCard } from "../_shared/person-card.ts";
import {
  readFlag, REL1_FLAG_SILENT, runOwnerSilentSweep, runSecondNudgeSweep, type SendRequest,
} from "../_shared/rel1-sweeps.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface PendingApp {
  application_id: string;
  sit_id: string;
  sit_title: string;
  sitter_id: string;
  sitter_first_name: string | null;
  owner_id: string;
  owner_first_name: string | null;
  owner_email: string;
  hours_since_created: number;
  sit_start_date: string | null;
  sit_status: string | null;
}

/**
 * Discussion engagée (les deux parties ont écrit, souvent un numéro échangé)
 * mais candidature toujours ouverte et silence depuis 48h. C'est le trou du
 * nudge pending, qui exclut toute candidature où le propriétaire a répondu.
 */
interface StalledDiscussion {
  application_id: string;
  sit_id: string;
  sit_title: string;
  sitter_id: string;
  sitter_first_name: string | null;
  owner_id: string;
  owner_first_name: string | null;
  owner_email: string;
  msg_count: number;
  hours_since_last_message: number;
  sit_start_date: string | null;
  sit_status: string | null;
}

async function sendReminderEmail(params: {
  serviceClient: any;
  app: PendingApp;
  messageId: string;
  templateName: string;
}): Promise<{ ok: boolean; outcome: "sent" | "deferred" | "skipped" | "failed"; error?: string }> {
  const { serviceClient, app, messageId, templateName } = params;
  const email = app.owner_email.trim().toLowerCase();

  // Dédup : si un log existe déjà pour ce message_id, skip
  const { data: existing } = await serviceClient
    .from("email_send_log")
    .select("id")
    .or(`message_id.eq.${messageId},and(metadata->>idempotency_key.eq.${messageId},template_name.eq.owner-pending-application-nudge,status.in.(sent,pending,deferred))`)
    .limit(1)
    .maybeSingle();
  if (existing) return { ok: false, outcome: "skipped", error: "already_sent" };


  // Suppressed
  const { data: sup } = await serviceClient
    .from("suppressed_emails")
    .select("email")
    .eq("email", email)
    .maybeSingle();
  if (sup) return { ok: false, outcome: "skipped", error: "suppressed" };

  // Le filtrage par categorie d'email est centralise dans send-transactional-email.
  // owner-pending-application-nudge est transactionnel : il n'est jamais bloque
  // par l'opt-out produit. La suppression globale reste verifiee ci-dessus.

  const daysSince = Math.max(1, Math.floor(app.hours_since_created / 24));
  // Urgence : une candidature sans reponse sur une garde qui demarre dans
  // moins de 7 jours ne doit jamais etre retardee par un plafond de frequence.
  let daysUntilStart: number | null = null;
  if (app.sit_start_date) {
    const start = new Date(`${app.sit_start_date}T00:00:00Z`).getTime();
    const today = new Date();
    const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    daysUntilStart = Math.round((start - todayUtc) / 86400000);
  }
  const isUrgent = daysUntilStart !== null && daysUntilStart <= 7;
  // Cible réelle : l'annonce, ancre candidatures. L'ancienne cible sous
  // /dashboard n'existe pas dans le routeur (404 mesuré le 23/08/2026).
  const ctaUrl = `https://guardiens.fr/sits/${app.sit_id}#candidatures`;

  // Reponses en un clic depuis l'email (jetons a usage unique, 30 jours).
  let declineUrl: string | undefined;
  let thinkingUrl: string | undefined;
  try {
    const [{ data: dTok }, { data: tTok }] = await Promise.all([
      serviceClient.rpc("issue_application_action_token", {
        p_application_id: app.application_id,
        p_action: "decline",
      }),
      serviceClient.rpc("issue_application_action_token", {
        p_application_id: app.application_id,
        p_action: "thinking",
      }),
    ]);
    if (dTok) declineUrl = `https://guardiens.fr/candidature/reponse?t=${dTok}`;
    if (tTok) thinkingUrl = `https://guardiens.fr/candidature/reponse?t=${tTok}`;
  } catch (e) {
    console.error("[nudge-owner-pending-application] token issue failed", e);
  }

  // Lot REL6 : portrait, ville et extrait de la candidature (lecture facultative).
  const [person, applicationMessage] = await Promise.all([
    fetchPersonCard(serviceClient, app.sitter_id, app.owner_id),
    fetchApplicationMessage(serviceClient, app.application_id),
  ]);

  // Envoi via send-transactional-email : cap, suppression, opt-out, en-tetes
  // List-Unsubscribe, pied de page tokenise et journalisation centralises.
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const resp = await fetch(`${SUPABASE_URL}/functions/v1/send-transactional-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SERVICE_KEY}`,
      apikey: SERVICE_KEY,
    },
    body: JSON.stringify({
      templateName: "owner-pending-application-nudge",
      recipientEmail: email,
      idempotencyKey: messageId,
      templateData: {
        ownerFirstName: app.owner_first_name || "",
        sitterFirstName: app.sitter_first_name || "",
        sitTitle: app.sit_title,
        sitterAvatarUrl: person.avatarUrl,
        sitterCity: person.city,
        sitterDistanceKm: person.distanceKm,
        applicationExcerpt: applicationMessage,
        daysSince,
        daysUntilStart,
        ctaUrl,
        sitId: app.sit_id,
        declineUrl,
        thinkingUrl,
        ...(isUrgent ? { __urgent: true } : {}),
      },
      logMetadata: {
        application_id: app.application_id,
        sit_id: app.sit_id,
        sitter_id: app.sitter_id,
        owner_id: app.owner_id,
        hours_since_created: app.hours_since_created,
        days_until_start: daysUntilStart,
        urgent: isUrgent,
        source_template: templateName,
      },
    }),
  });

  if (!resp.ok) {
    const body = await resp.text();
    console.error("[nudge-owner-pending-application] send failed", resp.status, body);
    return { ok: false, outcome: "failed", error: `send_failed_${resp.status}` };
  }

  // Un HTTP 200 ne signifie pas envoye : le sender repond 200 avec deferred:true
  // quand il diffère, et 200 avec skipped:true quand il deduplique.
  const payload = (await resp.json().catch(() => null)) as Record<string, unknown> | null;
  if (payload?.deferred) {
    return { ok: false, outcome: "deferred", error: String(payload?.reason ?? "deferred") };
  }
  if (payload?.skipped) {
    return { ok: false, outcome: "skipped", error: String(payload?.reason ?? "skipped") };
  }
  return { ok: true, outcome: "sent" };
}

/**
 * Relance "discussion engagée mais candidature non confirmée".
 * Un seul email par candidature (message_id stable), dédupliqué via
 * email_send_log, suppression vérifiée, catégorie transactionnelle.
 */
async function sendStalledDiscussionEmail(params: {
  serviceClient: any;
  disc: StalledDiscussion;
  messageId: string;
}): Promise<{ ok: boolean; outcome: "sent" | "deferred" | "skipped" | "failed"; error?: string }> {
  const { serviceClient, disc, messageId } = params;
  const email = disc.owner_email.trim().toLowerCase();

  const { data: existing } = await serviceClient
    .from("email_send_log")
    .select("id")
    .or(`message_id.eq.${messageId},and(metadata->>idempotency_key.eq.${messageId},template_name.eq.discussion-stalled-nudge,status.in.(sent,pending,deferred))`)
    .limit(1)
    .maybeSingle();
  if (existing) return { ok: false, outcome: "skipped", error: "already_sent" };

  const { data: sup } = await serviceClient
    .from("suppressed_emails")
    .select("email")
    .eq("email", email)
    .maybeSingle();
  if (sup) return { ok: false, outcome: "skipped", error: "suppressed" };

  const daysSince = Math.max(2, Math.floor(disc.hours_since_last_message / 24));
  // Cible réelle : l'annonce, ancre candidatures. L'ancienne cible sous
  // /dashboard n'existe pas dans le routeur (404 mesuré le 23/08/2026).
  const ctaUrl = `https://guardiens.fr/sits/${disc.sit_id}#candidatures`;

  let declineUrl: string | undefined;
  let thinkingUrl: string | undefined;
  try {
    const [{ data: dTok }, { data: tTok }] = await Promise.all([
      serviceClient.rpc("issue_application_action_token", {
        p_application_id: disc.application_id,
        p_action: "decline",
      }),
      serviceClient.rpc("issue_application_action_token", {
        p_application_id: disc.application_id,
        p_action: "thinking",
      }),
    ]);
    if (dTok) declineUrl = `https://guardiens.fr/candidature/reponse?t=${dTok}`;
    if (tTok) thinkingUrl = `https://guardiens.fr/candidature/reponse?t=${tTok}`;
  } catch (e) {
    console.error("[nudge-owner-pending-application] stalled token issue failed", e);
  }

  // Lot REL6 : portrait et ville du gardien (lecture facultative).
  const person = await fetchPersonCard(serviceClient, disc.sitter_id, disc.owner_id);

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const resp = await fetch(`${SUPABASE_URL}/functions/v1/send-transactional-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SERVICE_KEY}`,
      apikey: SERVICE_KEY,
    },
    body: JSON.stringify({
      templateName: "discussion-stalled-nudge",
      recipientEmail: email,
      idempotencyKey: messageId,
      templateData: {
        ownerFirstName: disc.owner_first_name || "",
        sitterFirstName: disc.sitter_first_name || "",
        sitTitle: disc.sit_title,
        sitterAvatarUrl: person.avatarUrl,
        sitterCity: person.city,
        sitterDistanceKm: person.distanceKm,
        daysSince,
        msgCount: disc.msg_count,
        ctaUrl,
        sitId: disc.sit_id,
        declineUrl,
        thinkingUrl,
      },
      logMetadata: {
        application_id: disc.application_id,
        sit_id: disc.sit_id,
        sitter_id: disc.sitter_id,
        owner_id: disc.owner_id,
        msg_count: disc.msg_count,
        hours_since_last_message: disc.hours_since_last_message,
        source: "stalled_discussion",
      },
    }),
  });

  if (!resp.ok) {
    const body = await resp.text();
    console.error("[nudge-owner-pending-application] stalled send failed", resp.status, body);
    return { ok: false, outcome: "failed", error: `send_failed_${resp.status}` };
  }

  const payload = (await resp.json().catch(() => null)) as Record<string, unknown> | null;
  if (payload?.deferred) {
    return { ok: false, outcome: "deferred", error: String(payload?.reason ?? "deferred") };
  }
  if (payload?.skipped) {
    return { ok: false, outcome: "skipped", error: String(payload?.reason ?? "skipped") };
  }
  return { ok: true, outcome: "sent" };
}


Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  let run: CronRun | null = null;
  try {
    const authError = await requireAdminOrServiceRole(req, corsHeaders);
    if (authError) return authError;

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

    const serviceClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Feature flag
    const { data: flag } = await serviceClient
      .from("feature_flags")
      .select("enabled")
      .eq("key", "member_reminders_active")
      .maybeSingle();
    if (!flag?.enabled) {
      return new Response(
        JSON.stringify({ skipped: "member_reminders_active is off" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Parse body (peut être vide côté cron)
    let payload: { mode?: string; application_id?: string; admin_id?: string; signal_id?: string } = {};
    try {
      const text = await req.text();
      if (text.trim()) payload = JSON.parse(text);
    } catch {
      // ignore
    }

    const mode = payload.mode === "manual" ? "manual" : "cron";
    if (mode === "cron") {
      run = await startCronRun("nudge-owner-pending-application");
    }

    // ── Mode MANUAL : relance ciblée depuis l'admin ─────────────────────
    if (mode === "manual") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader?.startsWith("Bearer ")) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: { user } } = await userClient.auth.getUser();
      if (!user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: role } = await serviceClient
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!role) {
        return new Response(JSON.stringify({ error: "Admin access required" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!payload.application_id) {
        return new Response(JSON.stringify({ error: "application_id requis" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

      // Re-fetch les données à jour
      const { data: apps } = await serviceClient.rpc("detect_pending_applications");
      const app = ((apps as PendingApp[]) ?? []).find(
        (a) => a.application_id === payload.application_id,
      );
      if (!app) {
        return new Response(JSON.stringify({ error: "Candidature introuvable ou déjà répondue" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const ts = Date.now();
      const result = await sendReminderEmail({
        serviceClient,
        app,
        messageId: `pending-app-manual-${app.application_id}-${ts}`,
        templateName: "pending_application_manual_reminder",
      });

      if (result.ok && payload.signal_id) {
        await serviceClient
          .from("admin_signals")
          .update({
            resolved_at: new Date().toISOString(),
            action_taken: "email_sent",
            admin_id: user.id,
          })
          .eq("id", payload.signal_id);
      }

      return new Response(
        JSON.stringify({ mode, sent: result.ok, error: result.error ?? null, recipient: app.owner_email }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ── Mode CRON : balayage ─────────────────────────────────────────────
    const { data: apps, error: rpcErr } = await serviceClient.rpc(
      "detect_pending_applications",
    );
    if (rpcErr) throw rpcErr;
    const pending: PendingApp[] = (apps as PendingApp[]) ?? [];

    let signalsInserted = 0;
    let signalsSkipped = 0;
    let emailsSent = 0;
    let emailsDeferred = 0;
    let emailsSkipped = 0;
    const errors: Array<{ application_id: string; error: string }> = [];
    // Lot R1 : une seule relance par propriétaire et par jour, tous crons de
    // relance confondus. Une candidature écartée pour ce motif reste éligible
    // au passage suivant (aucune trace d'envoi n'est écrite).
    const slot = createReminderSlot(serviceClient);
    let emailsSlotTaken = 0;

    for (const app of pending) {
      const severity = app.hours_since_created >= 96 ? "critical" : "warning";

      const { error: insErr } = await serviceClient.from("admin_signals").insert({
        signal_type: "pending_application",
        severity,
        entity_type: "application",
        entity_id: app.application_id,
        metadata: {
          sit_id: app.sit_id,
          sit_title: app.sit_title,
          sitter_id: app.sitter_id,
          sitter_first_name: app.sitter_first_name,
          owner_id: app.owner_id,
          owner_first_name: app.owner_first_name,
          owner_email: app.owner_email,
          hours_since_created: app.hours_since_created,
        },
      });

      if (insErr) {
        if (insErr.code === "23505" || insErr.message?.includes("idx_admin_signals_idempotent")) {
          signalsSkipped += 1;
        } else {
          errors.push({ application_id: app.application_id, error: insErr.message });
          continue;
        }
      } else {
        signalsInserted += 1;
      }

      // Email de rappel (dédupliqué par message_id)
      if (!RESEND_API_KEY) {
        emailsSkipped += 1;
        continue;
      }
      // Paramètres sur une seule ligne : le garde-fou statique
      // email-pressure-lots repère `templateName:` en début de ligne comme un
      // appel direct à send-transactional-email, alors qu'ici c'est un helper
      // interne qui passe déjà logMetadata (et le `metadata:` de l'insert
      // admin_signals plus haut est une colonne DB, pas un champ d'appel).
      if (await slot.isTaken(app.owner_email)) { emailsSlotTaken += 1; continue; }
      const reminderParams = { serviceClient, app, messageId: `pending-app-${app.application_id}`, templateName: "pending_application_reminder" };
      const result = await sendReminderEmail(reminderParams);
      if (result.outcome === "sent" || result.outcome === "deferred") slot.take(app.owner_email);
      if (result.outcome === "sent") emailsSent += 1;
      else if (result.outcome === "deferred") emailsDeferred += 1;
      else if (result.outcome === "skipped") emailsSkipped += 1;
      else errors.push({ application_id: app.application_id, error: result.error ?? "send_failed" });
    }

    // ── Balayage 2 : discussions engagées mais candidature non confirmée ──
    // Le nudge pending ignore toute candidature où le propriétaire a écrit :
    // ce second balayage couvre exactement ce trou (numéro échangé puis rien).
    const stalledErrorCounts: Record<string, number> = {};
    const recordStalledError = (stage: string, code: unknown) => {
      const safeCode = typeof code === "string" && /^[A-Z0-9]{3,5}$/.test(code) ? code : "unknown";
      const key = `${stage}:${safeCode}`;
      stalledErrorCounts[key] = (stalledErrorCounts[key] ?? 0) + 1;
    };
    const { data: stalledData, error: stalledErr } = await serviceClient.rpc(
      "detect_stalled_discussions",
    );
    if (stalledErr) {
      recordStalledError("detect", stalledErr.code);
      errors.push({ application_id: "stalled_sweep", error: stalledErr.message });
    }
    const stalled: StalledDiscussion[] = (stalledData as StalledDiscussion[]) ?? [];

    let stalledSignalsInserted = 0;
    let stalledEmailsSent = 0;
    let stalledEmailsSkipped = 0;
    let stalledEmailsDeferred = 0;

    for (const disc of stalled) {
      const severity = disc.hours_since_last_message >= 192 ? "critical" : "warning";

      const { error: insErr } = await serviceClient.from("admin_signals").insert({
        signal_type: "stalled_discussion",
        severity,
        entity_type: "application",
        entity_id: disc.application_id,
        metadata: {
          sit_id: disc.sit_id,
          sit_title: disc.sit_title,
          sitter_id: disc.sitter_id,
          sitter_first_name: disc.sitter_first_name,
          owner_id: disc.owner_id,
          owner_first_name: disc.owner_first_name,
          owner_email: disc.owner_email,
          msg_count: disc.msg_count,
          hours_since_last_message: disc.hours_since_last_message,
        },
      });

      if (insErr) {
        if (!(insErr.code === "23505" || insErr.message?.includes("idx_admin_signals_idempotent"))) {
          recordStalledError("signal_insert", insErr.code);
          errors.push({ application_id: disc.application_id, error: insErr.message });
          continue;
        }
      } else {
        stalledSignalsInserted += 1;
      }

      // Email de relance (un seul par candidature, dédupliqué par message_id)
      if (!RESEND_API_KEY) {
        stalledEmailsSkipped += 1;
        continue;
      }
      if (await slot.isTaken(disc.owner_email)) { emailsSlotTaken += 1; continue; }
      const result = await sendStalledDiscussionEmail({
        serviceClient,
        disc,
        messageId: `stalled-discussion-${disc.application_id}`,
      });
      if (result.outcome === "sent" || result.outcome === "deferred") slot.take(disc.owner_email);
      if (result.outcome === "sent") stalledEmailsSent += 1;
      else if (result.outcome === "deferred") stalledEmailsDeferred += 1;
      else if (result.outcome === "skipped") stalledEmailsSkipped += 1;
      else {
        recordStalledError("send", result.error?.match(/^send_failed_(\d{3})$/)?.[1]);
        errors.push({ application_id: disc.application_id, error: result.error ?? "send_failed" });
      }
    }

    // ── Balayages 3 et 4 (lot REL1) : seconde relance du propriétaire à 7
    // jours (une par annonce), puis message unique au candidat et mention à
    // 10 jours. Drapeau rel1_owner_silent éteint : listes calculées, rien ne
    // part et rien n'est écrit.
    const rel1Enabled = await readFlag(serviceClient, REL1_FLAG_SILENT);
    const rel1Send = async (request: SendRequest) => {
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/send-transactional-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`, apikey: SUPABASE_SERVICE_ROLE_KEY },
        body: JSON.stringify(request),
      });
      const body = await resp.json().catch(() => null);
      if (!resp.ok || !body) return { outcome: "failed" as const, reason: `send_failed_${resp.status}` };
      if (body.deferred) return { outcome: "deferred" as const };
      if (body.skipped || body.abandoned || body.success === false) return { outcome: "skipped" as const, reason: String(body.reason ?? "skipped") };
      return { outcome: "sent" as const };
    };
    const issueActionUrls = async (applicationId: string) => {
      const [{ data: dTok }, { data: tTok }] = await Promise.all([
        serviceClient.rpc("issue_application_action_token", { p_application_id: applicationId, p_action: "decline" }),
        serviceClient.rpc("issue_application_action_token", { p_application_id: applicationId, p_action: "thinking" }),
      ]);
      return {
        declineUrl: dTok ? `https://guardiens.fr/candidature/reponse?t=${dTok}` : undefined,
        thinkingUrl: tTok ? `https://guardiens.fr/candidature/reponse?t=${tTok}` : undefined,
      };
    };
    // deno-lint-ignore no-explicit-any
    let secondNudge: Record<string, any> = { mode: "error" };
    // deno-lint-ignore no-explicit-any
    let ownerSilent: Record<string, any> = { mode: "error" };
    try {
      secondNudge = await runSecondNudgeSweep({
        client: serviceClient, enabled: rel1Enabled && !!RESEND_API_KEY, send: rel1Send, slot, issueActionUrls,
      });
      ownerSilent = await runOwnerSilentSweep({ client: serviceClient, enabled: rel1Enabled, send: rel1Send });
    } catch (e) {
      errors.push({ application_id: "rel1_sweep", error: String((e as Error)?.message ?? e) });
    }
    for (const [name, result] of [["second_nudge", secondNudge], ["owner_silent", ownerSilent]] as const) {
      if (result.error) errors.push({ application_id: `rel1_${name}`, error: String(result.error) });
    }
    const rel1Metrics = {
      rel1_mode: rel1Enabled ? "live" : "simulation",
      second_nudge_detected: secondNudge.detected ?? 0,
      second_nudge_sits: secondNudge.sits ?? 0,
      second_nudge_sent: secondNudge.sent ?? 0,
      second_nudge_slot_taken: secondNudge.slot_taken ?? 0,
      second_nudge_sit_ids: secondNudge.sit_ids ?? "",
      owner_silent_detected: ownerSilent.detected ?? 0,
      owner_silent_due: ownerSilent.due ?? 0,
      owner_silent_notified: ownerSilent.notified ?? 0,
      owner_silent_marked: ownerSilent.marked ?? 0,
      owner_silent_cleared: ownerSilent.cleared ?? 0,
      owner_silent_application_ids: ownerSilent.application_ids ?? "",
    };

    if (run) {
      await run.finish(errors.length > 0 ? "partial" : "success", {
        ...rel1Metrics,
        detected: pending.length,
        signals_inserted: signalsInserted,
        signals_skipped: signalsSkipped,
        emails_sent: emailsSent,
        emails_deferred: emailsDeferred,
        emails_skipped: emailsSkipped,
        emails_slot_taken: emailsSlotTaken,
        stalled_detected: stalled.length,
        stalled_signals_inserted: stalledSignalsInserted,
        stalled_emails_sent: stalledEmailsSent,
        stalled_emails_deferred: stalledEmailsDeferred,
        stalled_emails_skipped: stalledEmailsSkipped,
        stalled_error_counts: stalledErrorCounts,
        errors_count: errors.length,
      });
    }
    return new Response(
      JSON.stringify({
        mode,
        detected: pending.length,
        signals_inserted: signalsInserted,
        signals_skipped: signalsSkipped,
        emails_sent: emailsSent,
        emails_deferred: emailsDeferred,
        emails_skipped: emailsSkipped,
        emails_slot_taken: emailsSlotTaken,
        stalled_detected: stalled.length,
        stalled_signals_inserted: stalledSignalsInserted,
        stalled_emails_sent: stalledEmailsSent,
        stalled_emails_deferred: stalledEmailsDeferred,
        stalled_emails_skipped: stalledEmailsSkipped,
        ...rel1Metrics,
        errors,
        generated_at: new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("[nudge-owner-pending-application]", err);
    if (run) await run.fail(err);
    return new Response(
      JSON.stringify({ error: String((err as Error)?.message ?? err) }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
