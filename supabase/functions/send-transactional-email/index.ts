import { draftReminderStillRelevant, draftReminderHistoryFilter, draftReminderSendTimeBlock, draftReminderStageOfKey, isPromised, loadDraftReply } from '../_shared/draft-reminder-policy.ts'
import { firstDraftAsk, loadMissingDraftItems, draftReminderUrl } from '../_shared/sit-draft-missing.ts'
import { ownerHasPublished } from '../_shared/published-sit.ts'
import * as React from 'npm:react@18.3.1'
// render synchrone, jamais renderAsync : la version en flux découpe la
// sortie en morceaux et corrompt tout caractère accentué à cheval sur deux
// morceaux (reproductible, observé le 20/08/2026 sur « Proposée »).
import { render } from 'npm:@react-email/components@0.0.22'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { TEMPLATES } from '../_shared/transactional-email-templates/registry.ts'
import { getEmailCategory, type EmailCategory } from '../_shared/email-categories.ts'
import { bypassesSuppression } from '../_shared/email-suppression.ts'
import { checkNotificationPreference, notificationPreferenceFor, readNotificationPreferencesByEmail } from '../_shared/notification-preferences.ts'
import { evaluateSitAlert, isSitStatusGuardedTemplate } from '../_shared/sit-alert-guard.ts'
import { REPLY_TO_ADDRESS, personSenderFrom, transactionalSender } from '../_shared/sender-address.ts'
import { wrapEmailLink } from '../_shared/email-link-wrap.ts'
// Prénom affiché : nettoyage et capitalisation, source unique partagée.
import { normalizeEmailFirstNames } from '../_shared/email-first-name.ts'
import { authorizeApplicationEmail, isApplicationEmail } from '../_shared/application-email-authorization.ts'
import { authorizeSitEventEmail } from '../_shared/sit-event-email-authorization.ts'
import { authorizeDeferredMemberEmail, EMAIL_ORIGIN_FIELD, MEMBER_EMAIL_TEMPLATES, type EmailOrigin } from '../_shared/deferred-member-email-authorization.ts'
import { acquireMemberSendClaim, finishMemberSendClaim, memberSendOutcome, type SendClaim } from '../_shared/member-email-send-claim.ts'

const SITE_URL = 'https://guardiens.fr'
// Lot W0 : gabarits qui affichent un lien de désinscription à jeton dans leur corps.
const UNSUBSCRIBE_LINK_TEMPLATES: ReadonlySet<string> = new Set(['owner-no-sit-j21'])
// Lot SORT4 : l'alerte « nouvelle sortie » a son propre budget, tenu par la
// base (une par semaine et par membre). Elle reste hors du compteur partagé de
// la catégorie alert, qui sert les récapitulatifs de gardes, et son bouton de
// désinscription en un geste coupe les seules alertes sorties.
const OUTING_ALERT_TEMPLATE = 'outing-alert'
// Lot ASSO-5c : appel d'une association, avec son propre arrêt (association_calls_stop_by_token).
const ASSOCIATION_CALL_TEMPLATE = 'association-call'
// Lot PER4 : rappels et messages d'un groupe, avec leur propre arrêt (group_news_set_by_token).
const GROUP_NEWS_TEMPLATE = 'group-news'

// Trace d'un refus d'autorisation : sans elle, un 403 ou un 503 disparaissait
// sans laisser d'occurrence agrégeable. Aucune adresse email n'est écrite,
// seulement le modèle, le motif, la clé canonique et l'entité visée.
const AUTHORIZATION_LOG_SOURCE = 'send-transactional-email/authorization'

function authorizationRefusalReason(status: 403 | 503): string {
  return status === 403 ? 'event_not_authorized' : 'authorization_read_unavailable'
}

function locatorEntityId(idempotencyKey: unknown): string | null {
  if (typeof idempotencyKey !== 'string') return null
  const match = idempotencyKey.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)
  return match ? match[0] : null
}

async function traceAuthorizationRefusal(
  db: { from: (table: string) => any },
  input: { templateName: string; status: 403 | 503; idempotencyKey: unknown; callerUserId: string | null },
): Promise<void> {
  const reason = authorizationRefusalReason(input.status)
  const entityId = locatorEntityId(input.idempotencyKey)
  const context = {
    template: input.templateName,
    status: input.status,
    reason,
    idempotency_key: typeof input.idempotencyKey === 'string' ? input.idempotencyKey : null,
    entity_id: entityId,
    caller_id: input.callerUserId,
  }
  console.warn(JSON.stringify({ event: 'transactional_email_authorization_refused', ...context }))
  try {
    await db.from('error_logs').insert({
      source: AUTHORIZATION_LOG_SOURCE,
      severity: 'warning',
      message: `Notification refusée à l'autorisation (${input.templateName}, ${reason}).`,
      fingerprint: `${AUTHORIZATION_LOG_SOURCE}:${input.templateName}:${reason}`,
      context,
    })
  } catch {
    // Une trace manquante ne doit jamais changer la décision d'autorisation.
  }
}


// Configuration baked in at scaffold time — do NOT change these manually.
// To update, re-run the email domain setup flow.
const SITE_NAME = "Guardiens"
// SENDER_DOMAIN is the verified sender subdomain FQDN (e.g., "notify.example.com").
// It MUST match the subdomain delegated to Lovable's nameservers — never the root domain.
// The email API looks up this exact domain; a mismatch causes "No email domain record found".
const SENDER_DOMAIN = "notify.guardiens.fr"
// FROM_DOMAIN is the domain shown in the From: header (e.g., "example.com").
// When display_from_root is enabled, this can be the root domain for cleaner branding,
// even though actual sending uses the subdomain above.
const FROM_DOMAIN = "guardiens.fr"

// Lot EML1 (14/11/2026) : gabarits envoyés sans le suivi du prestataire.
const PROVIDER_TRACKING_OFF: ReadonlySet<string> = new Set(['outing-update', 'group-update'])

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    // Lot REL9 : en-têtes ajoutés par supabase-js 2.108 ; sans eux le navigateur bloque l'appel de l'admin (« Envoyer un test »).
    'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

/**
 * Identifiant stable au format uuid derive d'une cle texte. Sert de cle
 * d'idempotence pour les signaux admin, dont l'index unique porte sur
 * (signal_type, entity_id) tant que le signal n'est pas resolu.
 */
async function md5Uuid(key: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))
  const hex = Array.from(bytes.slice(0, 16)).map((b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}


// === Frequency cap & quiet hours ===
// Pure logic lives in _shared/email-cap.ts so it can be unit-tested.
import { resendFetch } from "../_shared/resend-guard.ts";
import { isAccountBlockedForMarketing, type AccountStatusRow } from "../_shared/account-email-block.ts";
import {
  BYPASS_TEMPLATES,
  DATED_TEMPLATES,
  decideDeferral,
  resolveDeferral,
  NEARBY_SIT_ALERT_TEMPLATES,
  MUTUAL_AID_ALERT_TEMPLATES,

  isQuietAt,
  nextQuietEndFrom,
} from '../_shared/email-cap.ts'
import { applicationDeepLinkPath, withApplicationIdFromKey } from '../_shared/application-page.ts'


// Alma persona (Pass 3 C2) : liste des templates signés visuellement par Alma
// (header + intro + signoff). Tout log/analytics de ces envois porte
// `alma_signed: true` pour permettre l'attribution ROI de la persona.
const ALMA_SIGNED_TEMPLATES = new Set<string>([
  'sitter-daily-digest',
  'mission-daily-digest',
  'owner-no-sit-j21',
])
export function isAlmaSigned(templateName: string): boolean {
  return ALMA_SIGNED_TEMPLATES.has(templateName)
}

function isQuietNow(): boolean {
  return isQuietAt(new Date())
}

function nextQuietEnd(): Date {
  return nextQuietEndFrom(new Date())
}

/**
 * Gabarits declenches par un message ou une candidature, pour lesquels le
 * bouton principal porte un lien profond authentifie vers le fil concerne.
 * Constat qui a motive l'ajout : cinq notifications ouvertes, zero clic. Le
 * cout du chemin de retour tuait la conversation.
 */
const DEEP_LINK_TEMPLATES = new Set<string>([
  'new-message',
  'new-application',
  'unread-messages-reminder',
  'owner-pending-application-nudge',
  'discussion-stalled-nudge',
  'first-application-received',
  'review-reminder',
  'review-received',
  'relance-cp-manquant',
  // Lot E23 : emails d'entraide reçus par l'auteur du besoin. Le bouton mène
  // à la fiche du besoin, où se lisent les réponses.
  'mission-response-received',
  'mission-response-waiting',
  'mission-wave-status',
  // Lot E24 : questions posées sur la fiche d'un besoin, et leur réponse.
  'mission-question-received',
  'mission-question-answered',
])

// Lot E23 : gabarits d'entraide dont la cible est la fiche du besoin
// (/petites-missions/{missionId}), lue dans templateData.missionId.
const MISSION_DEEP_LINK_TEMPLATES = new Set<string>([
  'mission-response-received',
  'mission-response-waiting',
  'mission-wave-status',
  'mission-question-received',
  'mission-question-answered',
])
// Lot ENT-MSG1 : gabarits d'entraide dont la cible est le fil ouvert par la
// réponse (templateData.conversationId), avant la fiche du besoin.
const MISSION_CONVERSATION_TEMPLATES = new Set<string>([
  'mission-response-received',
])
// Lot E24 : la cible de ces gabarits est le bloc Questions de la fiche, par
// ?bloc=questions (sans dièse : le lien de connexion ajoute ses jetons après
// « # », et une ancre devant eux empêche la session de s'ouvrir).
const MISSION_QUESTION_TEMPLATES = new Set<string>([
  'mission-question-received',
  'mission-question-answered',
])

// Lot Y1 (P4-06) : gabarits immédiats dont le bouton peut ouvrir une session,
// dans les 2 heures qui suivent l'envoi et sur un navigateur sans autre
// compte connecté (liste et fenêtre tenues par consume_email_deep_link, dont
// la définition en vigueur est drizzle/migrations/0108_e24_questions_besoin.sql). Les
// relances (unread-messages-reminder, owner-pending-application-nudge,
// discussion-stalled-nudge, review-reminder, relance-cp-manquant) gardent le
// lien direct vers la bonne page, derrière la connexion.
const DEEP_LINK_SESSION_TEMPLATES = new Set<string>([
  'new-message',
  'new-application',
  'first-application-received',
  'review-received',
  // Lot E23 : l'email immédiat « une réponse à votre besoin ». La relance à
  // 24 h (mission-response-waiting) et l'état de la vague (mission-wave-status,
  // envoyé par tâche planifiée, dont la variante « vivier épuisé » invite à
  // partager le besoin) gardent la règle Y1 : lien direct derrière la
  // connexion, puis retour sur la fiche.
  'mission-response-received',
  // Lot E24 : question reçue par l'auteur, réponse reçue par la personne qui
  // a posé la question ; emails immédiats, adressés à une seule personne.
  'mission-question-received',
  'mission-question-answered',
])
const DEEP_LINK_SESSION_NOTICE =
  'Le bouton de cet email vous connecte directement pendant 2 heures : gardez ce message pour vous.'

// Cibles forcees pour les gabarits dont la destination n'est ni un fil de
// conversation ni une annonce. La relance secteur depose la personne sur la
// page qui ne demande que le code postal et le rayon, session deja ouverte.
const DEEP_LINK_TARGET_OVERRIDES: Record<string, string> = {
  'relance-cp-manquant': '/mon-secteur',
}

// Gabarits dont la cible est le formulaire de dépôt d'avis, pas un fil de
// conversation. Le lien profond dépose la personne directement sur le
// formulaire, session ouverte, sans passer par la page de connexion.
const REVIEW_DEEP_LINK_TEMPLATES = new Set<string>([
  'review-reminder',
  'review-received',
])

// Generate a cryptographically random 32-byte hex token
function generateToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

// Auth: this function is deployed with verify_jwt = true in config.toml, so
// Supabase's gateway validates the caller's JWT (anon, authenticated user, or
// service_role) before the request reaches this code. Public anonymous calls
// without a valid JWT are blocked at the gateway.

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing required environment variables')
    return new Response(
      JSON.stringify({ error: 'Server configuration error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // Parse request body
  let templateName: string
  let recipientEmail: string
  let idempotencyKey: string
  let messageId: string
  let templateData: Record<string, any> = {}
  // logMetadata: métadonnées additionnelles fusionnées dans email_send_log.metadata.
  // Ex : notify-new-message y passe { conversation_id, recipient_id } pour que le
  // throttle « WHERE status='sent' AND metadata->>conversation_id » continue à
  // fonctionner sans nécessiter une seconde ligne de log dédiée (fix double-logging).
  let logMetadata: Record<string, any> = {}
  // sourceQueueId: id de la ligne email_deferred_queue en cours de retraitement par
  // flush-deferred-emails. Doit être exclu de la garde anti-doublon "already_queued"
  // ci-dessous, sinon la ligne se trouve elle-même et flush clôture silencieusement
  // l'envoi sans jamais le transmettre au provider.
  let sourceQueueId: string | null = null
  try {
    const body = await req.json()
    templateName = body.templateName || body.template_name
    recipientEmail = body.recipientEmail || body.recipient_email
    messageId = crypto.randomUUID()
    idempotencyKey = body.idempotencyKey || body.idempotency_key || messageId
    if (body.templateData && typeof body.templateData === 'object') {
      templateData = { ...body.templateData }
      // Only the server can create provenance; it is never a template prop.
      delete templateData[EMAIL_ORIGIN_FIELD]
    }
    // Lot L6b : la candidature des emails de candidature, lue dans la clé d'envoi.
    templateData = withApplicationIdFromKey(templateName, templateData, idempotencyKey)
    if (body.logMetadata && typeof body.logMetadata === 'object') {
      logMetadata = body.logMetadata
    }
    if (typeof body.sourceQueueId === 'string' && body.sourceQueueId.length > 0) {
      sourceQueueId = body.sourceQueueId
    } else if (typeof body.source_queue_id === 'string' && body.source_queue_id.length > 0) {
      sourceQueueId = body.source_queue_id
    }
  } catch {
    return new Response(
      JSON.stringify({ error: 'Invalid JSON in request body' }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  if (!templateName) {
    return new Response(
      JSON.stringify({ error: 'templateName is required' }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // 1. Look up template from registry (early — needed to resolve recipient)
  const template = TEMPLATES[templateName]

  if (!template) {
    console.error('Template not found in registry', { templateName })
    return new Response(
      JSON.stringify({
        error: `Template '${templateName}' not found. Available: ${Object.keys(TEMPLATES).join(', ')}`,
      }),
      {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // Resolve effective recipient: template-level `to` takes precedence over
  // the caller-provided recipientEmail. This allows notification templates
  // to always send to a fixed address (e.g., site owner from env var).
  // Normalisation : une adresse stockee avec des espaces ou sous la forme
  // "Prenom Nom <a@b.fr>" est refusee par Resend en 422. On nettoie ici, puis
  // on refuse proprement en 400 plutot que de laisser passer un 500.
  const rawRecipient = String(template.to || recipientEmail || '').trim()
  const bracketed = rawRecipient.match(/<\s*([^<>\s]+@[^<>\s]+)\s*>/)
  let effectiveRecipient = (bracketed ? bracketed[1] : rawRecipient).trim()

  if (!effectiveRecipient) {
    return new Response(
      JSON.stringify({
        error: 'recipientEmail is required (unless the template defines a fixed recipient)',
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // Create Supabase client with service role (bypasses RLS)
  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  const authHeader = req.headers.get('Authorization') ?? ''
  const callerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
  const isServiceRole = !!callerToken && callerToken === supabaseServiceKey

  // Legacy clients still expect a string from the notification RPC. Its
  // reference contains only a public user ID, never the member's address.
  const recipientReference = effectiveRecipient.match(
    /^user-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})@notification\.guardiens\.invalid$/i,
  )
  let verifiedReferenceCaller: { id: string; email?: string } | null = null
  if (recipientReference) {
    if (!isServiceRole) {
      if (callerToken) {
        const { data } = await supabase.auth.getUser(callerToken)
        verifiedReferenceCaller = data?.user ?? null
      }
      if (!verifiedReferenceCaller) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }
    // Only the service-role client can resolve this reference to an address.
    const { data: address, error: resolveError } = await supabase.rpc(
      'get_user_email_for_notification', { target_user_id: recipientReference[1] },
    )
    if (resolveError || typeof address !== 'string' || !address.trim()) {
      return new Response(JSON.stringify({ error: 'Recipient unavailable' }), {
        status: resolveError ? 500 : 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    effectiveRecipient = address.trim()
  }

  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(effectiveRecipient)) {
    console.error('recipient rejected before send', { templateName })
    return new Response(
      JSON.stringify({ success: false, reason: 'invalid_recipient_email' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  let memberDedupeKeys: string[] = []
  let emailOrigin: EmailOrigin = { version: 1, kind: 'trusted' }

  // === Caller authorization ===
  // Only the nine existing browser notification paths may be called by an
  // ordinary member. Every other registered template (including future ones)
  // requires a verified admin or the actual service key, even for self-send.
  // All nine member paths verify the persisted event and rebuild their
  // payload before business reads, writes or sending. A newly allowed member
  // template still needs an explicit event policy (default refusal).
  const MEMBER_TEMPLATES = MEMBER_EMAIL_TEMPLATES

  if (!isServiceRole) {
    let callerUserId: string | null = null
    let callerEmail: string | null = null
    let callerIsAdmin = false
    if (callerToken) {
      const { data: userData } = verifiedReferenceCaller
        ? { data: { user: verifiedReferenceCaller } }
        : await supabase.auth.getUser(callerToken)
      if (userData?.user) {
        callerUserId = userData.user.id
        callerEmail = (userData.user.email ?? '').toLowerCase() || null
        const { data: adminCheck, error: adminError } = await supabase.rpc('has_role', {
          _user_id: callerUserId,
          _role: 'admin',
        })
        callerIsAdmin = !adminError && adminCheck === true
      }
    }

    if (!callerUserId) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Queue identity and log attribution belong to trusted server workers.
    // Accepting them from a browser can bypass deferred-send deduplication,
    // update another queue entry, or overwrite server-generated metadata.
    if (sourceQueueId || Object.keys(logMetadata ?? {}).length > 0) {
      return new Response(
        JSON.stringify({ error: 'Forbidden: worker fields require service role' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!callerIsAdmin && !MEMBER_TEMPLATES.has(templateName)) {
      console.warn('[security] Non-admin caller attempted a restricted template', { templateName })
      return new Response(
        JSON.stringify({ error: 'Forbidden: this template requires a trusted caller' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Anti open-relay : un membre non admin ne peut jamais adresser un email
    // de marque à une adresse extérieure à la plateforme. Le destinataire doit
    // être sa propre adresse, ou celle d'un compte Guardiens existant (les
    // notifications inter-membres légitimes visent toujours un membre réel).
    if (!callerIsAdmin) {
      let recipientUserId = callerUserId
      const target = effectiveRecipient.toLowerCase()
      if (!callerEmail || target !== callerEmail) {
        const { data: recipientProfile, error: recipientError } = await supabase
          .from('profiles')
          .select('id,email')
          .ilike('email', target.replace(/[\\%_]/g, '\\$&'))
          .maybeSingle()
        if (recipientError) {
          return new Response(JSON.stringify({ error: 'Notification authorization unavailable' }), {
            status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        if (!recipientProfile || recipientProfile.email?.toLowerCase() !== target) {
          console.warn('[security] Non-admin caller attempted to send to a non-member address', {
            callerUserId,
            templateName,
          })
          return new Response(
            JSON.stringify({ error: 'Forbidden: recipient must be a Guardiens member' }),
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }
        recipientUserId = recipientProfile.id
      }
      if (MEMBER_TEMPLATES.has(templateName)) {
        const eventInput = { templateName, idempotencyKey, callerId: callerUserId, recipientId: recipientUserId }
        const decision = isApplicationEmail(templateName)
          ? await authorizeApplicationEmail(supabase, eventInput)
          : await authorizeSitEventEmail(supabase, { ...eventInput, templateData })
        if (!decision.ok) {
          await traceAuthorizationRefusal(supabase, {
            templateName, status: decision.status, idempotencyKey, callerUserId,
          })
          return new Response(JSON.stringify({ error: decision.status === 403
            ? 'Forbidden: notification not authorized for this event'
            : 'Notification authorization unavailable' }), {
            status: decision.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        emailOrigin = { version: 1, kind: 'member', callerId: callerUserId,
          recipientId: recipientUserId, eventKey: idempotencyKey }
        effectiveRecipient = target
        idempotencyKey = decision.idempotencyKey
        memberDedupeKeys = decision.dedupeKeys
        templateData = decision.templateData
      }
    }
  }

  // A worker's service key does not upgrade the original member's permissions.
  // Read the claimed row, revalidate its event and rebuild data before any send.
  if (isServiceRole && sourceQueueId && MEMBER_TEMPLATES.has(templateName)) {
    const decision = await authorizeDeferredMemberEmail(supabase, {
      sourceQueueId, templateName, recipientEmail: effectiveRecipient, idempotencyKey,
    })
    if (!decision.ok) {
      // The existing worker closes cancelled results without counting an email;
      // 503 follows its bounded retry/backoff path. No write is performed here.
      return new Response(JSON.stringify(decision.status === 403
        ? { success: false, cancelled: true, reason: 'event_no_longer_authorized' }
        : { error: 'Notification authorization unavailable' }), {
        status: decision.status === 403 ? 200 : 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    templateData = decision.templateData
    emailOrigin = decision.origin
    memberDedupeKeys = decision.dedupeKeys
    effectiveRecipient = effectiveRecipient.toLowerCase()
  }


  // 1b. Idempotency check — prevent duplicate sends for the same key
  // Une ligne 'deferred' est une intention d'envoi vivante : la compter evite
  // qu'un second appel double l'email. Exception : le drainage de la file
  // (sourceQueueId) porte la meme cle et doit pouvoir passer, sinon rien ne
  // partirait jamais.
  if (idempotencyKey && idempotencyKey !== messageId) {
    const statusFilter = sourceQueueId
      ? 'status.eq.sent,status.eq.pending'
      : 'status.eq.sent,status.eq.pending,status.eq.deferred'
    let existingSendQuery = supabase
      .from('email_send_log')
      .select('id,status')
      .eq('template_name', templateName)
      .or(statusFilter)
    existingSendQuery = memberDedupeKeys.length
      ? existingSendQuery.ilike('recipient_email', effectiveRecipient.replace(/[\\%_]/g, '\\$&'))
        .in('metadata->>idempotency_key', memberDedupeKeys)
      : existingSendQuery.eq('recipient_email', effectiveRecipient)
        .filter('metadata->>idempotency_key', 'eq', idempotencyKey)
    const { data: existingSend, error: idempotencyError } = await existingSendQuery.limit(1)
    if (memberDedupeKeys.length && idempotencyError) {
      return new Response(JSON.stringify({ error: 'Notification deduplication unavailable' }), {
        status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }


    if (existingSend && existingSend.length > 0) {
      if (memberDedupeKeys.length && existingSend[0].status === 'pending') {
        return new Response(JSON.stringify({ error: 'Notification send in progress' }), {
          status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      console.warn('[ALERT] Duplicate idempotency hit (duplicate_send)', { idempotencyKey, templateName, effectiveRecipient })
      // Métrique : insertion best-effort (n'échoue jamais l'appel)
      void supabase.from('email_idempotency_hits').insert({
        template_name: templateName,
        recipient_email: effectiveRecipient,
        idempotency_key: idempotencyKey,
        hit_type: 'duplicate_send',
      }).then(({ error }) => { if (error) console.error('Failed to record idempotency hit', error) })
      return new Response(
        JSON.stringify({ success: true, skipped: true, reason: 'duplicate_idempotency_key' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
  }

  // Relire le brouillon au moment réel de l'envoi, y compris après un report.
  // Une lecture impossible reporte l'envoi ; elle ne signifie jamais « complet ».
  if (templateName === 'sit-draft-reminder') {
    try {
      const sitId = templateData.sitId
      if (typeof sitId !== 'string' || !/^[0-9a-f-]{36}$/i.test(sitId)) throw new Error('draft_id_required')
      const { data: draft, error: draftError } = await supabase.from('sits')
        .select('id, user_id, status, published_at, unpublished_at, title, city, start_date, end_date, absence_reason, sitter_expectations, cover_photo_url')
        .eq('id', sitId).maybeSingle()
      if (draftError) throw draftError
      const reply = await loadDraftReply(supabase, sitId)
      const relevant = !!draft && draftReminderStillRelevant(draft, new Date().toISOString().slice(0, 10), reply)
        && (isPromised(reply) || !(await ownerHasPublished(supabase, draft.user_id)))
      // Nombre relu ici, quel que soit le chemin (tâche, admin, drainage d'un
      // report) : un seul rappel, ou un seul après la date choisie.
      let abandonReason: string | null = relevant ? null : 'draft_no_longer_relevant'
      if (!abandonReason) {
        const { data: history, error: historyError } = await supabase.from('email_send_log')
          .select('status, created_at, metadata').eq('template_name', templateName)
          .or(draftReminderHistoryFilter(sitId))
        if (historyError) throw historyError
        abandonReason = draftReminderSendTimeBlock(history ?? [], idempotencyKey, Date.now(), { reply })
      }
      if (abandonReason) {
        if (sourceQueueId) {
          const { error } = await supabase.from('email_deferred_queue')
            .update({ status: 'abandoned', last_error: abandonReason }).eq('id', sourceQueueId)
          if (error) throw error
        }
        const { error: abandonLogError } = await supabase.from('email_send_log').insert({
          message_id: messageId, template_name: templateName, recipient_email: effectiveRecipient,
          status: 'abandoned', metadata: { ...logMetadata, idempotency_key: idempotencyKey, sit_id: sitId, abandon_reason: abandonReason },
        })
        if (abandonLogError) console.error('email_send_log insert failed (draft abandoned)', { code: abandonLogError.code })
        return new Response(JSON.stringify({ success: true, skipped: true, abandoned: true, reason: abandonReason }), {
          status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      if (!draft) throw new Error('draft_missing')
      const { data: owner, error: ownerError } = await supabase.from('profiles').select('email').eq('id', draft.user_id).maybeSingle()
      if (ownerError) throw ownerError
      if (!owner?.email || owner.email.trim().toLowerCase() !== effectiveRecipient.toLowerCase()) throw new Error('draft_recipient_mismatch')
      const missingItems = await loadMissingDraftItems(supabase, draft)
      const stage = draftReminderStageOfKey(idempotencyKey)
      const ask = firstDraftAsk(missingItems)
      // Lot ALP1 : l'unique rappel porte ses réponses, avec un jeton créé à l'envoi.
      const { data: token, error: tokenError } = await supabase.rpc('draft_reply_token', { p_sit: sitId })
      if (tokenError || !token) throw tokenError ?? new Error('draft_reply_token_missing')
      const replyUrl = `https://guardiens.fr/brouillon/reponse?t=${token}`
      templateData = {
        ...templateData, title: draft.title, missingItems, fieldsRemaining: missingItems.length, reminderStage: stage, replyUrl,
        city: draft.city || templateData.city, startDate: draft.start_date, endDate: draft.end_date,
        resumeUrl: draftReminderUrl(sitId, ask ? [ask] : []),
      }
      logMetadata = { ...logMetadata, sit_id: sitId, owner_id: draft.user_id, reminder_stage: stage }
    } catch (error) {
      console.error('Draft reminder verification failed', error)
      return new Response(JSON.stringify({ error: 'draft_verification_unavailable' }), {
        status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
  }

  // Lot REL1 : un brouillon presque prêt se relit au moment réel de l'envoi
  // (report compris). Publié, supprimé ou date passée entre-temps : rien ne part.
  if (templateName === 'sit-draft-almost-ready') {
    try {
      const sitId = templateData.sitId
      if (typeof sitId !== 'string' || !/^[0-9a-f-]{36}$/i.test(sitId)) throw new Error('draft_id_required')
      const { data: draft, error: draftError } = await supabase.from('sits')
        .select('id, user_id, status, title, city, start_date, end_date, absence_reason, sitter_expectations, cover_photo_url')
        .eq('id', sitId).maybeSingle()
      if (draftError) throw draftError
      const today = new Date().toISOString().slice(0, 10)
      if (!draft || draft.status !== 'draft' || !draft.start_date || draft.start_date < today) {
        if (sourceQueueId) {
          const { error } = await supabase.from('email_deferred_queue')
            .update({ status: 'abandoned', last_error: 'draft_no_longer_relevant' }).eq('id', sourceQueueId)
          if (error) throw error
        }
        const { error: abandonLogError } = await supabase.from('email_send_log').insert({
          message_id: messageId, template_name: templateName, recipient_email: effectiveRecipient,
          status: 'abandoned', metadata: { ...logMetadata, idempotency_key: idempotencyKey, sit_id: sitId, abandon_reason: 'draft_no_longer_relevant' },
        })
        if (abandonLogError) console.error('email_send_log insert failed (almost ready abandoned)', { code: abandonLogError.code })
        return new Response(JSON.stringify({ success: true, skipped: true, abandoned: true, reason: 'draft_no_longer_relevant' }), {
          status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      const missingItems = await loadMissingDraftItems(supabase, draft)
      templateData = { ...templateData, title: draft.title, missingItems, resumeUrl: draftReminderUrl(sitId, missingItems) }
      logMetadata = { ...logMetadata, sit_id: sitId, owner_id: draft.user_id }
    } catch (error) {
      console.error('Almost ready draft verification failed', error)
      return new Response(JSON.stringify({ error: 'draft_verification_unavailable' }), {
        status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
  }

  // 1b-bis. Garde de statut d'annonce (alertes de proximité).
  // Entre l'enfilement et le drainage il peut s'écouler plus de 24 h : on relit
  // le statut réel avant d'expédier. Si l'annonce n'est plus publiée, rien ne
  // part et la ligne source de la file différée est close en `abandoned`.
  if (isSitStatusGuardedTemplate(templateName)) {
    const sitId = typeof templateData?.sitId === 'string'
      ? templateData.sitId
      : (typeof templateData?.sit_id === 'string' ? templateData.sit_id : null)
    if (sitId) {
      const { data: sitRow, error: sitErr } = await supabase
        .from('sits')
        .select('status')
        .eq('id', sitId)
        .maybeSingle()
      if (!sitErr) {
        const verdict = evaluateSitAlert(templateName, (sitRow as { status?: string } | null)?.status ?? null)
        if (verdict.block) {
          const reason = verdict.reason ?? 'annonce non publiée'
          if (sourceQueueId) {
            await supabase
              .from('email_deferred_queue')
              .update({ status: 'abandoned', last_error: reason })
              .eq('id', sourceQueueId)
          } else if (idempotencyKey && idempotencyKey !== messageId) {
            await supabase
              .from('email_deferred_queue')
              .update({ status: 'abandoned', last_error: reason })
              .eq('idempotency_key', idempotencyKey)
              .eq('template_name', templateName)
              .eq('status', 'pending')
          }
          const { error: logAbandonSitErr } = await supabase.from('email_send_log').insert({
            message_id: messageId,
            template_name: templateName,
            recipient_email: effectiveRecipient,
            status: 'abandoned',
            error_message: reason,
            metadata: { idempotency_key: idempotencyKey, sit_id: sitId, skip_reason: reason, abandon_reason: 'sit_not_published' },
          })
          if (logAbandonSitErr) {
            console.error('email_send_log insert failed (sit_not_published)', {
              templateName, idempotencyKey, error: logAbandonSitErr,
            })
          }
          console.log('Alerte annulée, annonce non publiée', { sitId, reason, templateName })
          return new Response(
            JSON.stringify({ success: true, skipped: true, abandoned: true, reason: 'sit_not_published', details: reason }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }
      } else {
        console.error('Lecture du statut annonce impossible, envoi maintenu', sitErr)
      }
    }
  }



  // Compute category once — used by gating, footer and List-Unsubscribe header
  const category: EmailCategory = getEmailCategory(templateName)

  // 1c. Category preference gating (transactional always passes)
  if (category !== 'transactional') {
    const { data: prefRow } = await supabase
      .rpc('get_email_preferences_by_email', { p_email: effectiveRecipient.toLowerCase() })
      .maybeSingle()

    if (prefRow) {
      const allowed =
        (category === 'product' && (prefRow as any).product_emails) ||
        (category === 'digest' && (prefRow as any).digest_emails) ||
        (category === 'alert' && (prefRow as any).alert_emails)
      if (!allowed) {
        const { error: logOptOutErr } = await supabase.from('email_send_log').insert({
          message_id: messageId,
          template_name: templateName,
          recipient_email: effectiveRecipient,
          status: 'unsubscribed_category',
          metadata: { idempotency_key: idempotencyKey, category },
        })
        if (logOptOutErr) {
          console.error('email_send_log insert failed (unsubscribed_category)', {
            templateName, category, error: logOptOutErr.message, code: logOptOutErr.code,
          })
        }
        console.log('Email blocked by category preference', { effectiveRecipient, category, templateName })
        return new Response(
          JSON.stringify({ success: false, reason: 'unsubscribed_category', category }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }
  }

  // 1c-bis. Lot X3c (13/10/2026) : interrupteurs « Notifications email » des
  // réglages (Nouvelles candidatures, Messages, Rappels de garde, délai
  // « Jamais »), lus par _shared/notification-preferences.ts. Ils valent aussi
  // pour ces emails transactionnels, puisque le membre les a coupés lui-même.
  // Lecture en échec : envoi maintenu et erreur journalisée, comme le lot C2.
  if (notificationPreferenceFor(templateName)) {
    const prefRead = await readNotificationPreferencesByEmail(supabase, effectiveRecipient)
    if (prefRead.error) {
      console.error('Lecture des réglages de notification impossible, envoi maintenu', { templateName, error: prefRead.error })
    } else {
      const verdict = checkNotificationPreference(templateName, prefRead.row)
      if (verdict.allowed === false) {
        const { error: logPrefErr } = await supabase.from('email_send_log').insert({
          message_id: messageId,
          template_name: templateName,
          recipient_email: effectiveRecipient,
          status: 'unsubscribed_category',
          metadata: { idempotency_key: idempotencyKey, category, notification_preference: verdict.preference, ...logMetadata },
        })
        if (logPrefErr) {
          console.error('email_send_log insert failed (notification_preference)', {
            templateName, error: logPrefErr.message, code: logPrefErr.code,
          })
        }
        console.log('Email blocked by notification preference', { templateName, preference: verdict.preference })
        return new Response(
          JSON.stringify({ success: false, reason: 'notification_preference', preference: verdict.preference }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }
  }

  // 1d. Lot C2 (11/10/2026) : compte suspendu ou inactif. Aucun email
  // marketing, recapitulatif ou alerte ne part vers lui ; les transactionnels
  // (moderation, compte, echanges en cours) restent autorises. Cas reel : un
  // compte suspendu jusqu'en 2036 recevait encore relances et recapitulatifs.
  // Lecture en echec : envoi maintenu (on ne bloque pas tout le site sur une
  // panne de lecture), l'erreur est journalisee.
  if (category !== 'transactional') {
    const lowered = effectiveRecipient.toLowerCase().trim()
    const pattern = lowered.replace(/[\\%_]/g, (c) => `\\${c}`)
    const { data: acct, error: acctErr } = await supabase
      .from('profiles')
      .select('account_status, suspended_at, suspended_until')
      .ilike('email', pattern)
      .limit(1)
      .maybeSingle()
    if (acctErr) {
      console.error('Lecture du statut de compte impossible, envoi maintenu', { error: acctErr.message })
    } else if (acct && isAccountBlockedForMarketing(acct as AccountStatusRow, new Date())) {
      const { error: logSuspErr } = await supabase.from('email_send_log').insert({
        message_id: messageId,
        template_name: templateName,
        recipient_email: effectiveRecipient,
        status: 'suppressed',
        metadata: { idempotency_key: idempotencyKey, category, suppressed_reason: 'account_suspended' },
      })
      if (logSuspErr) {
        console.error('email_send_log write failed', {
          status: 'suppressed', template_name: templateName, message_id: messageId,
          error: logSuspErr.message, code: logSuspErr.code,
        })
      }
      console.log('Email blocked, account suspended or inactive', { templateName, category })
      return new Response(
        JSON.stringify({ success: false, reason: 'account_suspended' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
  }

  // 2. Check suppression list (fail-closed: if we can't verify, don't send).
  // Exception : les templates légaux de la liste blanche (accusé RGPD, lien de
  // désinscription) franchissent la liste de suppression. Voir
  // docs/email-frequency-cap.md, section liste de suppression.
  const suppressionBypass = bypassesSuppression(templateName)
  if (!suppressionBypass) {
    const { data: suppressed, error: suppressionError } = await supabase
      .from('suppressed_emails')
      .select('id')
      .eq('email', effectiveRecipient.toLowerCase())
      .maybeSingle()

    if (suppressionError) {
      console.error('Suppression check failed, refusing to send', {
        error: suppressionError,
        effectiveRecipient,
      })
      return new Response(
        JSON.stringify({ error: 'Failed to verify suppression status' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    if (suppressed) {
      // Log the suppressed attempt
      const { error: logSuppErr } = await supabase.from('email_send_log').insert({
        message_id: messageId,
        template_name: templateName,
        recipient_email: effectiveRecipient,
        status: 'suppressed',
      })
      if (logSuppErr) {
        console.error('email_send_log write failed', {
          status: 'suppressed', template_name: templateName, message_id: messageId,
          error: logSuppErr.message, code: logSuppErr.code,
        })
      }

      console.log('Email suppressed', { effectiveRecipient, templateName })
      return new Response(
        JSON.stringify({ success: false, reason: 'email_suppressed' }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }
  } else {
    console.log('Suppression list bypassed (legal template)', { templateName, effectiveRecipient })
  }

  // 2b. Frequency cap & quiet hours (skipped for bypass templates and when caller marks urgent)
  const isUrgent = !!(templateData as any)?.__urgent
  const bypass = BYPASS_TEMPLATES.has(templateName) || isUrgent
  if (!bypass) {
    const recipientLower = effectiveRecipient.toLowerCase()
    const nowMs = Date.now()
    const oneHourAgo = new Date(nowMs - 3600_000).toISOString()
    const oneDayAgo = new Date(nowMs - 86400_000).toISOString()
    const oneWeekAgo = new Date(nowMs - 7 * 86400_000).toISOString()

    // Lot 6 : le plafond depend de la categorie. Les envois non transactionnels
    // (product / digest / alert) sont comptes ensemble : 1 / 24h et 3 / 7 jours.
    const NON_TX = ['product', 'digest', 'alert']
    const [{ data: hourRows }, { data: dayRows }, { data: nonTxWeekRows }] = await Promise.all([
      supabase
        .from('email_send_log')
        .select('created_at')
        .ilike('recipient_email', recipientLower)
        .eq('status', 'sent')
        .gte('created_at', oneHourAgo)
        .order('created_at', { ascending: true }),
      supabase
        .from('email_send_log')
        .select('created_at')
        .ilike('recipient_email', recipientLower)
        .eq('status', 'sent')
        .gte('created_at', oneDayAgo)
        .order('created_at', { ascending: true }),
      supabase
        .from('email_send_log')
        .select('created_at, template_name, metadata')
        .ilike('recipient_email', recipientLower)
        .eq('status', 'sent')
        .gte('created_at', oneWeekAgo)
        .in('metadata->>category', NON_TX)
        .order('created_at', { ascending: true }),
    ])

    const toIso = (rows: Array<{ created_at: string }> | null) =>
      (rows ?? []).map((r) => r.created_at as string)
    type CatRow = { created_at: string; template_name?: string | null; metadata?: { category?: string } | null }
    const nonTxRows = (nonTxWeekRows ?? []) as CatRow[]
    // ETAPE 2 : la categorie 'alert' a ses propres compteurs, elle ne consomme
    // plus le quota des emails produit et reciproquement.
    // CORRECTIF 06/08/2026 : l'alerte de nouvelle annonce sort en plus du
    // quota partage de la categorie 'alert'. Un recapitulatif ne peut donc
    // plus consommer le quota d'une alerte, ni l'inverse.
    const isNearby = (r: CatRow) => NEARBY_SIT_ALERT_TEMPLATES.has(r.template_name ?? '')
    const nearbySitWeek = nonTxRows.filter(isNearby).map((r) => r.created_at)
    // Lot ALR3 (14/11/2026) : la demande d'entraide a son propre compteur.
    const isMutualAid = (r: CatRow) => MUTUAL_AID_ALERT_TEMPLATES.has(r.template_name ?? '')
    const mutualAidWeek = nonTxRows.filter(isMutualAid).map((r) => r.created_at)
    const alertWeek = nonTxRows
      .filter((r) => r.metadata?.category === 'alert' && !isNearby(r) && !isMutualAid(r) && r.template_name !== OUTING_ALERT_TEMPLATE && r.template_name !== GROUP_NEWS_TEMPLATE)
      .map((r) => r.created_at)
    // CORRECTIF 07/08/2026 : la categorie 'digest' a ses propres compteurs.
    const digestWeek = nonTxRows
      .filter((r) => r.metadata?.category === 'digest' && !isNearby(r))
      .map((r) => r.created_at)
    const nonTxWeek = nonTxRows
      .filter((r) => r.metadata?.category !== 'alert' && r.metadata?.category !== 'digest' && !isNearby(r))
      .map((r) => r.created_at)
    const nonTxDay = nonTxWeek.filter((t) => t >= oneDayAgo)
    const alertDay = alertWeek.filter((t) => t >= oneDayAgo)
    const digestDay = digestWeek.filter((t) => t >= oneDayAgo)
    const nearbySitDay = nearbySitWeek.filter((t) => t >= oneDayAgo)
    const mutualAidDay = mutualAidWeek.filter((t) => t >= oneDayAgo)


    const decision = decideDeferral({
      now: new Date(nowMs),
      templateName,
      isUrgent,
      category,
      hourSentAt: toIso(hourRows as Array<{ created_at: string }> | null),
      daySentAt: toIso(dayRows as Array<{ created_at: string }> | null),
      nonTxDaySentAt: nonTxDay,
      nonTxWeekSentAt: nonTxWeek,
      alertDaySentAt: alertDay,
      alertWeekSentAt: alertWeek,
      nearbySitDaySentAt: nearbySitDay,
      nearbySitWeekSentAt: nearbySitWeek,
      mutualAidDaySentAt: mutualAidDay,
      mutualAidWeekSentAt: mutualAidWeek,
      digestDaySentAt: digestDay,
      digestWeekSentAt: digestWeek,

    })


    const deferReason: string | null = decision.action === 'defer' ? decision.reason : null
    // Jitter deterministe de 0 a 900 s applique cote appelant (decideDeferral
    // reste pure). Evite que deux emails differes au meme instant soient
    // reprogrammes a la seconde pres et se retapent mutuellement le cap.
    const jitterSeconds = (() => {
      const key = idempotencyKey || messageId || ''
      let h = 2166136261
      for (let i = 0; i < key.length; i++) {
        h ^= key.charCodeAt(i)
        h = Math.imul(h, 16777619)
      }
      return Math.abs(h) % 901
    })()
    const scheduledFor: Date | null = decision.action === 'defer'
      ? new Date(decision.scheduledFor.getTime() + jitterSeconds * 1000)
      : null

    if (deferReason && scheduledFor) {
      if (idempotencyKey && idempotencyKey !== messageId) {
        let existingQuery = supabase
          .from('email_deferred_queue')
          .select('id')
          .eq('idempotency_key', idempotencyKey)
          .eq('template_name', templateName)
          // Seule une ligne encore en attente doit bloquer un re-enfilement.
          // Une ligne 'sent' ou 'superseded' ne represente plus un envoi a venir.
          .eq('status', 'pending')
        // Exclut la ligne source (re-traitement flush) pour éviter que la garde
        // se déclenche sur elle-même et clôture silencieusement l'envoi.
        if (sourceQueueId) {
          existingQuery = existingQuery.neq('id', sourceQueueId)
        }
        const { data: existingDefer } = await existingQuery.limit(1)
        if (existingDefer && existingDefer.length > 0) {
          console.warn('[ALERT] Duplicate idempotency hit (already_queued)', { idempotencyKey, templateName, effectiveRecipient, deferReason })
          void supabase.from('email_idempotency_hits').insert({
            template_name: templateName,
            recipient_email: effectiveRecipient,
            idempotency_key: idempotencyKey,
            hit_type: 'already_queued',
            metadata: { defer_reason: deferReason },
          }).then(({ error }) => { if (error) console.error('Failed to record idempotency hit', error) })
          return new Response(
            JSON.stringify({ success: true, deferred: true, reason: 'already_queued' }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }
      }


      // Re-report depuis la file : on met a jour la ligne source au lieu d'en
      // creer une nouvelle. Sinon attempts repart a 0 et first_enqueued_at est
      // perdu, ce qui neutralise MAX_ATTEMPTS et le TTL (famine).
      let enqErr: { message?: string } | null = null
      let srcAttempts = 0
      let firstEnqueuedAt = new Date()
      if (sourceQueueId) {
        const { data: srcRow } = await supabase
          .from('email_deferred_queue')
          .select('attempts, first_enqueued_at')
          .eq('id', sourceQueueId)
          .maybeSingle()
        const row = srcRow as { attempts?: number; first_enqueued_at?: string } | null
        srcAttempts = row?.attempts ?? 0
        if (row?.first_enqueued_at) firstEnqueuedAt = new Date(row.first_enqueued_at)
      }

      // Etape 1 (05/08/2026) : on n'enfile plus jamais un report qui depasse
      // deja la TTL du gabarit. Si c'est le cas, on tranche tout de suite :
      // envoyer maintenant (notification legitime) ou annuler (contenu date).
      const resolution = resolveDeferral({
        templateName,
        reason: deferReason,
        scheduledFor,
        firstEnqueuedAt,
        // Lot C1 : un email marketing ne franchit jamais le plafond.
        category,
      })

      if (resolution.action === 'cancel') {
        const isNearbyAlert = NEARBY_SIT_ALERT_TEMPLATES.has(templateName)
        const isProductCap = category === 'product' && !DATED_TEMPLATES.has(templateName) && deferReason !== 'quiet_hours'
        // Motif lisible, destine au tableau de bord admin. Une alerte de
        // nouvelle annonce detruite doit etre comptable, pas silencieuse.
        const humanReason = isNearbyAlert
          ? `Alerte de nouvelle annonce detruite : report au ${scheduledFor.toISOString()} (motif ${deferReason}), au dela de la duree de vie du gabarit fixee au ${resolution.ttlDeadline.toISOString()}.`
          : isProductCap
          ? `Email marketing annule, plafond de frequence atteint : report au ${scheduledFor.toISOString()} (motif ${deferReason}), au dela de la duree de vie du gabarit fixee au ${resolution.ttlDeadline.toISOString()}.`
          : `Contenu date annule : report au ${scheduledFor.toISOString()} (motif ${deferReason}), au dela de la duree de vie du gabarit fixee au ${resolution.ttlDeadline.toISOString()}.`
        const cancelReason = `ttl_exceeded_cancelled (${deferReason}, report ${scheduledFor.toISOString()} > TTL ${resolution.ttlDeadline.toISOString()})`
        if (sourceQueueId) {
          await supabase
            .from('email_deferred_queue')
            .update({ status: 'cancelled', last_error: cancelReason })
            .eq('id', sourceQueueId)
        }
        const { error: logCancelErr } = await supabase.from('email_send_log').insert({
          message_id: messageId,
          template_name: templateName,
          recipient_email: effectiveRecipient,
          status: 'cancelled',
          error_message: humanReason,
          metadata: {
            idempotency_key: idempotencyKey,
            template_name: templateName,

            category,
            defer_reason: deferReason,
            cancel_reason: isNearbyAlert ? 'ttl_exceeded_nearby_sit_alert' : 'ttl_exceeded',
            is_nearby_sit_alert: isNearbyAlert,
            ttl_deadline: resolution.ttlDeadline.toISOString(),
            scheduled_for: scheduledFor.toISOString(),
            technical_reason: cancelReason,
          },
        })
        if (logCancelErr) {
          console.error('email_send_log insert failed (ttl_exceeded_cancelled)', {
            templateName, idempotencyKey, error: logCancelErr,
          })
        }
        // Un email detruit doit toujours remonter dans /admin. Une seule ligne
        // par gabarit tant qu'elle n'est pas resolue, grace a l'index
        // d'idempotence (signal_type, entity_id) sur les signaux non resolus.
        try {
          const { count: destroyed24h } = await supabase
            .from('email_send_log')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'cancelled')
            .gte('created_at', new Date(nowMs - 86400_000).toISOString())
          const entityId = await md5Uuid(`email_destroyed:${templateName}`)
          const signalMetadata = {
            template_name: templateName,
            recipient_email: effectiveRecipient,
            reason: humanReason,
            cancel_reason: isNearbyAlert ? 'ttl_exceeded_nearby_sit_alert' : 'ttl_exceeded',
            defer_reason: deferReason,
            destroyed_last_24h: destroyed24h ?? null,
            last_detected_at: new Date(nowMs).toISOString(),
          }
          const { data: openSignal } = await supabase
            .from('admin_signals')
            .select('id')
            .eq('signal_type', 'email_destroyed')
            .eq('entity_id', entityId)
            .is('resolved_at', null)
            .maybeSingle()
          if (openSignal?.id) {
            await supabase
              .from('admin_signals')
              .update({ metadata: signalMetadata, detected_at: new Date(nowMs).toISOString() })
              .eq('id', openSignal.id)
          } else {
            await supabase.from('admin_signals').insert({
              signal_type: 'email_destroyed',
              severity: 'warning',
              entity_type: 'email',
              entity_id: entityId,
              metadata: signalMetadata,
            })
          }
        } catch (signalErr) {
          console.error('admin_signals insert failed (email_destroyed)', signalErr)
        }

        console.warn('Email annule, contenu date et report au dela de la TTL', {
          templateName, recipientLower, deferReason, scheduledFor: scheduledFor.toISOString(),
        })


        return new Response(
          JSON.stringify({ success: false, status: 'cancelled', reason: 'ttl_exceeded', defer_reason: deferReason }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (resolution.action === 'send_now') {
        // Le plafond protege des relances marketing, pas des notifications
        // legitimes. Plutot que de condamner l'email, on l'envoie maintenant.
        if (sourceQueueId) {
          await supabase
            .from('email_deferred_queue')
            .update({ status: 'sent', last_error: null })
            .eq('id', sourceQueueId)
        }
        // ETAPE 2, reserve 1 : ce chemin franchit deliberement le plafond de
        // frequence. Il doit etre compte par gabarit, sinon on aura remplace
        // une perte silencieuse par une pression silencieuse.
        const { error: bypassErr } = await supabase.from('email_cap_bypass_log').insert({
          template_name: templateName,
          recipient_email: effectiveRecipient,
          category,
          defer_reason: deferReason,
          scheduled_for: scheduledFor.toISOString(),
          ttl_deadline: resolution.ttlDeadline.toISOString(),
        })
        if (bypassErr) {
          console.error('email_cap_bypass_log insert failed', { templateName, error: bypassErr.message })
        }
        console.warn('Report au dela de la TTL, envoi immediat plutot qu abandon', {
          templateName, recipientLower, deferReason,
          scheduledFor: scheduledFor.toISOString(),
          ttlDeadline: resolution.ttlDeadline.toISOString(),
        })
        // On tombe volontairement dans le flux d'envoi normal ci-dessous.
      } else {


      if (sourceQueueId) {
        const { error: updErr } = await supabase
          .from('email_deferred_queue')
          .update({
            status: 'pending',
            defer_reason: deferReason,
            scheduled_for: scheduledFor.toISOString(),
            attempts: srcAttempts + 1,
            ...(MEMBER_TEMPLATES.has(templateName) ? {
              template_data: { ...templateData, [EMAIL_ORIGIN_FIELD]: emailOrigin },
            } : {}),
          })
          .eq('id', sourceQueueId)
        enqErr = updErr
      } else {
        const { error: insErr } = await supabase.from('email_deferred_queue').insert({
          template_name: templateName,
          recipient_email: effectiveRecipient,
          template_data: MEMBER_TEMPLATES.has(templateName)
            ? { ...templateData, [EMAIL_ORIGIN_FIELD]: emailOrigin } : templateData,
          idempotency_key: idempotencyKey,
          defer_reason: deferReason,
          scheduled_for: scheduledFor.toISOString(),
        })
        enqErr = insErr
      }



      if (enqErr) {
        console.error('Failed to enqueue deferred email — falling open and sending', enqErr)
      } else {
        const { error: logDeferErr } = await supabase.from('email_send_log').insert({
          message_id: messageId,
          template_name: templateName,
          recipient_email: effectiveRecipient,
          status: 'deferred',
          metadata: { idempotency_key: idempotencyKey, category, defer_reason: deferReason, scheduled_for: scheduledFor.toISOString() },
        })
        if (logDeferErr) {
          console.error('email_send_log insert failed (deferred)', {
            templateName, deferReason, error: logDeferErr.message, code: logDeferErr.code,
          })
        }
        console.log('Email deferred', { templateName, recipientLower, deferReason, scheduledFor: scheduledFor.toISOString() })
        return new Response(
          JSON.stringify({ success: true, deferred: true, reason: deferReason, scheduled_for: scheduledFor.toISOString() }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
      }
    }

  }

  // 3. Get or create unsubscribe token (one token per email address)
  const normalizedEmail = effectiveRecipient.toLowerCase()
  let unsubscribeToken: string

  // Check for existing token for this email
  const { data: existingToken, error: tokenLookupError } = await supabase
    .from('email_unsubscribe_tokens')
    .select('token, used_at')
    .eq('email', normalizedEmail)
    .maybeSingle()

  if (tokenLookupError) {
    console.error('Token lookup failed', {
      error: tokenLookupError,
      email: normalizedEmail,
    })
    const { error: logTokenLookupErr } = await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: templateName,
      recipient_email: effectiveRecipient,
      status: 'failed',
      error_message: 'Failed to look up unsubscribe token',
    })
  if (logTokenLookupErr) {
    console.error('email_send_log write failed', {
      status: 'failed', template_name: templateName, message_id: messageId,
      error: logTokenLookupErr.message, code: logTokenLookupErr.code,
    })
  }
    return new Response(
      JSON.stringify({ error: 'Failed to prepare email' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  if (existingToken && !existingToken.used_at) {
    // Reuse existing unused token
    unsubscribeToken = existingToken.token
  } else if (!existingToken) {
    // Create new token — upsert handles concurrent inserts gracefully
    unsubscribeToken = generateToken()
    const { error: tokenError } = await supabase
      .from('email_unsubscribe_tokens')
      .upsert(
        { token: unsubscribeToken, email: normalizedEmail },
        { onConflict: 'email', ignoreDuplicates: true }
      )

    if (tokenError) {
      console.error('Failed to create unsubscribe token', {
        error: tokenError,
      })
      const { error: logTokenCreateErr } = await supabase.from('email_send_log').insert({
        message_id: messageId,
        template_name: templateName,
        recipient_email: effectiveRecipient,
        status: 'failed',
        error_message: 'Failed to create unsubscribe token',
      })
      if (logTokenCreateErr) {
        console.error('email_send_log write failed', {
          status: 'failed', template_name: templateName, message_id: messageId,
          error: logTokenCreateErr.message, code: logTokenCreateErr.code,
        })
      }
      return new Response(
        JSON.stringify({ error: 'Failed to prepare email' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // If another request raced us, our upsert was silently ignored.
    // Re-read to get the actual stored token.
    const { data: storedToken, error: reReadError } = await supabase
      .from('email_unsubscribe_tokens')
      .select('token')
      .eq('email', normalizedEmail)
      .maybeSingle()

    if (reReadError || !storedToken) {
      console.error('Failed to read back unsubscribe token after upsert', {
        error: reReadError,
        email: normalizedEmail,
      })
      const { error: logTokenReadErr } = await supabase.from('email_send_log').insert({
        message_id: messageId,
        template_name: templateName,
        recipient_email: effectiveRecipient,
        status: 'failed',
        error_message: 'Failed to confirm unsubscribe token storage',
      })
      if (logTokenReadErr) {
        console.error('email_send_log write failed', {
          status: 'failed', template_name: templateName, message_id: messageId,
          error: logTokenReadErr.message, code: logTokenReadErr.code,
        })
      }
      return new Response(
        JSON.stringify({ error: 'Failed to prepare email' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }
    unsubscribeToken = storedToken.token
  } else if (suppressionBypass) {
    // Templates légaux : le jeton déjà consommé est réutilisé tel quel, l'envoi
    // ne doit pas être bloqué (accusé RGPD, lien de désinscription).
    unsubscribeToken = existingToken.token
  } else {
    // Token exists but is already used, the email should have been caught by the
    // suppression check above. This is a safety fallback: log and skip sending.
    console.warn('Unsubscribe token already used but email not suppressed', {
      email: normalizedEmail,
    })
    const { error: logTokenUsedErr } = await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: templateName,
      recipient_email: effectiveRecipient,
      status: 'suppressed',
      error_message:
        'Unsubscribe token used but email missing from suppressed list',
    })
  if (logTokenUsedErr) {
    console.error('email_send_log write failed', {
      status: 'suppressed', template_name: templateName, message_id: messageId,
      error: logTokenUsedErr.message, code: logTokenUsedErr.code,
    })
  }
    return new Response(
      JSON.stringify({ success: false, reason: 'email_suppressed' }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }

  // 3 bis. Lien profond authentifie pour les emails declenches par un message
  // ou une candidature. Le bouton principal depose la personne directement
  // dans le fil concerne, deja connectee, ce qui supprime la friction du
  // chemin connexion, mot de passe oublie, recherche du bon fil. Le jeton est
  // a usage unique, valable 24 heures, lie au destinataire et, quand elle
  // existe, a la conversation ciblee. Il n'ouvre qu'une session normale, la
  // RLS s'applique integralement.
  // Lot Y1 (P4-06) : seul un email immédiat ouvre une session depuis son
  // bouton, et seulement dans les 2 heures (consume_email_deep_link). Le pied
  // de page le dit, pour que l'email reste entre les mains du destinataire.
  let deepLinkOpensSession = false
  if (DEEP_LINK_TEMPLATES.has(templateName)) {
    try {
      const conversationId =
        (typeof templateData?.conversationId === 'string' && templateData.conversationId) ||
        (typeof logMetadata?.conversation_id === 'string' && logMetadata.conversation_id) ||
        null
      const sitId = typeof templateData?.sitId === 'string' && templateData.sitId
        ? templateData.sitId
        : null
      const isUuid = (v: string) =>
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
      const missionId = typeof templateData?.missionId === 'string' && isUuid(templateData.missionId)
        ? templateData.missionId
        : null
      // Lot ENT-MSG1 : la réponse à un besoin ouvre un fil ; l'email de
      // l'auteur mène à ce fil quand il est connu, à la fiche sinon.
      const conversationFirst = MISSION_CONVERSATION_TEMPLATES.has(templateName)
        && !!conversationId && isUuid(conversationId)
      const missionPath = !conversationFirst && MISSION_DEEP_LINK_TEMPLATES.has(templateName)
        ? (missionId
          ? `/petites-missions/${missionId}${MISSION_QUESTION_TEMPLATES.has(templateName) ? '?bloc=questions' : ''}`
          : '/petites-missions')
        : null
      const targetPath = DEEP_LINK_TARGET_OVERRIDES[templateName]
        ?? missionPath
        ?? applicationDeepLinkPath(templateName, templateData?.applicationId)
        ?? (conversationId
          ? `/messages/${conversationId}`
          : (REVIEW_DEEP_LINK_TEMPLATES.has(templateName) && sitId
            ? `/review/${sitId}`
            : (sitId ? `/sits/${sitId}#candidatures` : '/messages')))
      const { data: deepToken, error: deepErr } = await supabase.rpc('create_email_deep_link', {
        p_email: effectiveRecipient,
        p_target_path: targetPath,
        p_conversation_id: conversationId && isUuid(conversationId) ? conversationId : null,
        p_template_name: templateName,
        p_message_id: messageId,
      })
      if (deepErr) {
        console.error('[deep-link] creation failed', deepErr.message)
      } else if (typeof deepToken === 'string' && deepToken.length > 0) {
        templateData = { ...templateData, deepLinkUrl: `${SITE_URL}/acces?t=${deepToken}` }
        deepLinkOpensSession = DEEP_LINK_SESSION_TEMPLATES.has(templateName)
      }
    } catch (e) {
      // Un echec de minting ne doit jamais empecher l'envoi : le gabarit
      // retombe sur son lien public habituel.
      console.error('[deep-link] unexpected', e)
    }
  }

  // 4. Render React Email template to HTML and plain text (synchrone,
  // voir la note d'import : renderAsync corrompt les accents).
  // Lot W0 : lien de désinscription à jeton mis à disposition du gabarit
  // (owner-no-sit-j21 seul), même jeton que le pied de page, toujours posé ici
  // et jamais repris de l'appelant. Les autres gabarits reçoivent leurs
  // données inchangées.
  if (UNSUBSCRIBE_LINK_TEMPLATES.has(templateName) || templateName === OUTING_ALERT_TEMPLATE || templateName === ASSOCIATION_CALL_TEMPLATE || templateName === GROUP_NEWS_TEMPLATE) {
    templateData = { ...templateData, unsubscribeAllUrl: `${SITE_URL}/unsubscribe?token=${unsubscribeToken}` }
  }
  templateData = normalizeEmailFirstNames(templateData)
  let html = render(
    React.createElement(template.component, templateData)
  )
  let plainText = render(
    React.createElement(template.component, templateData),
    { plainText: true }
  )

  // 4b. Append branded footer with preferences + unsubscribe links.
  // The token is per-recipient (one per email address) and used for one-click and category opt-out.
  const prefsUrl = `${SITE_URL}/email-preferences`
  const unsubUrl = `${SITE_URL}/unsubscribe?token=${unsubscribeToken}&category=${category}`
  const unsubAllUrl = `${SITE_URL}/unsubscribe?token=${unsubscribeToken}`

  // Different copy depending on whether opt-out is offered
  let footerHtml: string
  let footerText: string
  if (category === 'transactional') {
    footerHtml = `
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;border-top:1px solid #e7e1d8;padding-top:16px;font-family:Arial,sans-serif;">
        <tr><td style="font-size:11px;color:#999;line-height:1.6;text-align:center;">
          ${deepLinkOpensSession ? `${DEEP_LINK_SESSION_NOTICE}<br/>` : ''}Cet email essentiel est lié au fonctionnement de votre compte Guardiens.<br/>
          <a href="${prefsUrl}" style="color:#666;text-decoration:underline;">Gérer mes préférences email</a>
        </td></tr>
      </table>`
    footerText = `\n\n· · ·\n${deepLinkOpensSession ? `${DEEP_LINK_SESSION_NOTICE}\n` : ''}Cet email essentiel est lié au fonctionnement de votre compte Guardiens.\nGérer mes préférences : ${prefsUrl}\n`
  } else {
    footerHtml = `
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;border-top:1px solid #e7e1d8;padding-top:16px;font-family:Arial,sans-serif;">
        <tr><td style="font-size:11px;color:#999;line-height:1.6;text-align:center;">
          <a href="${prefsUrl}" style="color:#666;text-decoration:underline;">Gérer mes préférences</a>
          &nbsp;·&nbsp;
          <a href="${unsubUrl}" style="color:#666;text-decoration:underline;">Me désinscrire de cette catégorie</a>
          &nbsp;·&nbsp;
          <a href="${unsubAllUrl}" style="color:#666;text-decoration:underline;">Tout désinscrire</a>
        </td></tr>
      </table>`
    footerText = `\n\n· · ·\nGérer mes préférences : ${prefsUrl}\nMe désinscrire de cette catégorie : ${unsubUrl}\nTout désinscrire : ${unsubAllUrl}\n`
  }

  // Inject footer just before </body> (or append if not found)
  if (html.includes('</body>')) {
    html = html.replace('</body>', `${footerHtml}</body>`)
  } else {
    html = `${html}${footerHtml}`
  }
  plainText = `${plainText}${footerText}`

  // 4c. Engagement tracking : pixel d'ouverture + suivi de clic via une page
  // de l'app (guardiens.fr/go). Aucun lien visible vers un domaine tiers brut
  // (*.supabase.co), neutralisé par certains scanners de messagerie (Yahoo).
  {
    const trackBase = `${supabaseUrl}/functions/v1`
    const pixelUrl = `${trackBase}/track-email-pixel?mid=${messageId}`
    const pixelHtml = `<img src="${pixelUrl}" width="1" height="1" alt="" style="display:none;width:1px;height:1px;border:0;" />`

    html = html.replace(
      /href="([^"]+)"/g,
      (_m, href) => `href="${wrapEmailLink(href, messageId, SITE_URL)}"`,
    )

    if (html.includes('</body>')) {
      html = html.replace('</body>', `${pixelHtml}</body>`)
    } else {
      html = `${html}${pixelHtml}`
    }
  }


  // Resolve subject — supports static string or dynamic function
  const resolvedSubject =
    typeof template.subject === 'function'
      ? template.subject(templateData)
      : template.subject

  // 5. Send email directly via Resend
  const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
  if (!RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not configured')
    const { error: logNoKeyErr } = await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: templateName,
      recipient_email: effectiveRecipient,
      status: 'failed',
      error_message: 'RESEND_API_KEY not configured',
    })
  if (logNoKeyErr) {
    console.error('email_send_log write failed', {
      status: 'failed', template_name: templateName, message_id: messageId,
      error: logNoKeyErr.message, code: logNoKeyErr.code,
    })
  }
    return new Response(JSON.stringify({ error: 'Email service not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  let providerClaim: SendClaim | null = null
  if (emailOrigin.kind === 'member') {
    const acquisition = await acquireMemberSendClaim(supabase, { templateName, recipientEmail: effectiveRecipient, idempotencyKey })
    if (acquisition.status !== 'acquired') {
      return new Response(JSON.stringify(acquisition.status === 'sent'
        ? { success: true, skipped: true, reason: 'duplicate_idempotency_key' }
        : { error: acquisition.status === 'uncertain' ? 'Notification send outcome unknown' : 'Notification send unavailable' }), {
        status: acquisition.status === 'sent' ? 200 : 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    providerClaim = acquisition.claim
  }
  const finishClaim = async (outcome: 'sent' | 'retryable' | 'uncertain') => {
    if (providerClaim && !await finishMemberSendClaim(supabase, providerClaim, outcome)) {
      // Leave the reservation held on write failure; never unlock an unknown send.
      console.error('Member send claim finalization unavailable', { templateName, outcome })
    }
  }

  // Log pending — on capture l'id pour faire évoluer CETTE ligne vers
  // 'sent' ou 'failed' (UPDATE), au lieu d'insérer une seconde ligne.
  // Fix double-logging (vague 45) : ~1 pending orphelin par envoi historiquement.
  const { data: pendingRow, error: pendingErr } = await supabase
    .from('email_send_log')
    .insert({
      message_id: messageId,
      template_name: templateName,
      recipient_email: effectiveRecipient,
      status: 'pending',
      metadata: { idempotency_key: idempotencyKey, category, bypass, isUrgent, ...logMetadata },
    })
    .select('id')
    .single()
  if (pendingErr) {
    console.error('email_send_log insert failed (pending)', {
      templateName, error: pendingErr.message, code: pendingErr.code,
    })
  }
  const pendingRowId: string | null = (pendingRow as { id?: string } | null)?.id ?? null
  if (providerClaim && (pendingErr || !pendingRowId)) {
    await finishClaim('retryable') // Provider has not been called.
    return new Response(JSON.stringify({ error: 'Notification send logging unavailable' }), {
      status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // RFC 8058 List-Unsubscribe headers — Gmail/Apple Mail one-click unsubscribe.
  // Only meaningful for non-transactional emails. The unsubscribe handler accepts
  // POST with form body for one-click compliance.
  // Lot ALR6 (14/11/2026) : le clic de la messagerie coupe la famille de
  // l'email reçu (conseils, récapitulatifs ou alertes), jamais la messagerie
  // ni les emails de service.
  const oneClickScope = templateName === GROUP_NEWS_TEMPLATE ? '&scope=group' : templateName === ASSOCIATION_CALL_TEMPLATE ? '&scope=association' : templateName === OUTING_ALERT_TEMPLATE ? '&scope=outing' : `&category=${encodeURIComponent(String(category))}`
  const headers: Record<string, string> = {}
  if (category !== 'transactional') {
    const oneClickUrl = `https://${SENDER_DOMAIN.replace(/^notify\./, '')}`
    // Use the supabase function URL directly so one-click hits the API without a UI
    const apiBase = Deno.env.get('SUPABASE_URL') ?? `https://${SENDER_DOMAIN}`
    const oneClick = `${apiBase}/functions/v1/handle-email-unsubscribe?token=${unsubscribeToken}${oneClickScope}`
    headers['List-Unsubscribe'] = `<${oneClick}>, <${unsubAllUrl}>`
    headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click'
    void oneClickUrl
  }

  const sender = transactionalSender(templateName, SITE_NAME, FROM_DOMAIN)
  // Lot EML1 : l'inscription à une sortie part au nom de la personne.
  const personFrom = templateName === 'outing-update' && templateData?.kind === 'joined'
    ? personSenderFrom(templateData?.actor?.firstName, FROM_DOMAIN)
    : null
  const resendPayload: Record<string, unknown> = {
    from: personFrom ?? sender.from,
    to: [effectiveRecipient],
    subject: resolvedSubject,
    html,
    text: plainText,
    // Activation explicite du tracking Resend (pixel d'ouverture + réécriture des liens).
    // Sans cette clé, les envois transactionnels remontent 0 open / 0 click dans email_send_log
    // (le webhook resend-webhook ne reçoit alors que delivered / bounced / complained).
    // Lot EML1 : les emails d'une personne à une personne gardent le seul
    // suivi de Guardiens (pixel et /go). Le double suivi du prestataire
    // (second pixel, liens réécrits vers un domaine tiers) range l'email
    // parmi les promotions de Gmail.
    // Lot MAIL2 : ouvertures suivies par le seul pixel maison (track-email-pixel).
    tracking: PROVIDER_TRACKING_OFF.has(templateName) ? { opens: false, clicks: false } : { opens: false, clicks: true },
  }
  if (Object.keys(headers).length > 0) {
    resendPayload.headers = headers
  }

  // contact-reply et campagnes des fondateurs : réponse vers la boîte relevée.
  if (sender.reply_to) {
    resendPayload.reply_to = sender.reply_to
  }
  // Le gabarit d'avis invite explicitement à répondre (mot du fondateur) :
  // la promesse doit aboutir dans une boîte réellement relevée.
  // Même règle pour le retour après dépublication d'une annonce.
  if (templateName === 'review-reminder' || templateName === 'listing-unpublished-feedback') {
    resendPayload.reply_to = REPLY_TO_ADDRESS
  }

  try {
    // Resend plafonne a 10 requetes par seconde. Un envoi en rafale (digest,
    // vidage de file) prenait un 429 definitif et l'email etait perdu. On
    // retente avec attente, en respectant Retry-After quand il est fourni.
    const callResend = () => resendFetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify(resendPayload),
    }, { functionName: "send-transactional-email" })

    let resendRes = await callResend()
    const RETRY_DELAYS_MS = [600, 1500, 3000]
    for (let attempt = 0; attempt < RETRY_DELAYS_MS.length && resendRes.status === 429; attempt++) {
      const retryAfter = Number(resendRes.headers.get('retry-after'))
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(retryAfter * 1000, 5000)
        : RETRY_DELAYS_MS[attempt]
      console.warn('Resend 429, nouvelle tentative', { attempt: attempt + 1, waitMs, templateName })
      await new Promise((r) => setTimeout(r, waitMs))
      resendRes = await callResend()
    }

    const resendData = await resendRes.json()

    if (!resendRes.ok) {
      await finishClaim(memberSendOutcome(resendRes.status))
      console.error('Resend API error', { status: resendRes.status, data: resendData })
      // Fait évoluer la ligne pending -> failed (une seule ligne par envoi).
      let logResendErr: { message: string; code?: string } | null = null
      if (pendingRowId) {
        const { error } = await supabase.from('email_send_log').update({
          status: 'failed',
          error_message: `Resend ${resendRes.status}: ${resendData.message || 'Unknown error'}`,
        }).eq('id', pendingRowId)
        logResendErr = error
      } else {
        const { error } = await supabase.from('email_send_log').insert({
          message_id: messageId,
          template_name: templateName,
          recipient_email: effectiveRecipient,
          status: 'failed',
          error_message: `Resend ${resendRes.status}: ${resendData.message || 'Unknown error'}`,
          metadata: { idempotency_key: idempotencyKey, ...logMetadata },
        })
        logResendErr = error
      }
  if (logResendErr) {
    console.error('email_send_log write failed', {
      status: 'failed', template_name: templateName, message_id: messageId,
      error: logResendErr.message, code: logResendErr.code,
    })
  }
      // Un refus definitif du fournisseur ou de la barriere de securite (4xx,
      // hors 429) doit rester definitif : le renvoyer en 500 ferait rejouer
      // indefiniment le meme envoi cote parcours et file differee.
      const isPermanentClientError =
        resendRes.status >= 400 && resendRes.status < 500 && resendRes.status !== 429
      return new Response(JSON.stringify({
        error: 'Failed to send email',
        providerStatus: resendRes.status,
        // Provider errors can contain the resolved address. Keep it server-side.
        details: recipientReference ? null : (resendData?.message ?? null),
      }), {
        status: resendRes.status === 429 ? 429 : (isPermanentClientError ? resendRes.status : 500),
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (providerClaim && (typeof resendData?.id !== 'string' || !resendData.id)) {
      throw new Error('Provider acceptance could not be confirmed')
    }
    await finishClaim('sent')

    // Fait évoluer la ligne pending -> sent (une seule ligne par envoi).
    // Le throttle de notify-new-message lit WHERE status='sent' AND
    // metadata->>conversation_id : la métadata a été fusionnée dès l'insert
    // pending, donc l'UPDATE ci-dessous préserve le mécanisme.
    const sentMetadata = {
      idempotency_key: idempotencyKey,
      resend_id: resendData.id ?? null,
      category,
      bypass,
      isUrgent,
      alma_signed: isAlmaSigned(templateName),
      ...logMetadata,
    }
    let logSentErr: { message: string; code?: string } | null = null
    if (pendingRowId) {
      const { error } = await supabase.from('email_send_log').update({
        status: 'sent',
        resend_id: resendData.id ?? null,
        metadata: sentMetadata,
      }).eq('id', pendingRowId)
      logSentErr = error
    } else {
      // Fallback si la capture d'id a échoué (n'insère qu'une ligne).
      const { error } = await supabase.from('email_send_log').insert({
        message_id: messageId,
        template_name: templateName,
        recipient_email: effectiveRecipient,
        status: 'sent',
        resend_id: resendData.id ?? null,
        metadata: sentMetadata,
      })
      logSentErr = error
    }
  if (logSentErr) {
    console.error('email_send_log write failed', {
      status: 'sent', template_name: templateName, message_id: messageId,
      error: logSentErr.message, code: logSentErr.code,
    })
  }

    console.log('Transactional email sent via Resend', { templateName, effectiveRecipient, resendId: resendData.id })

    return new Response(
      JSON.stringify({ success: true, sent: true, resendId: resendData.id, messageId }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (sendError) {
    await finishClaim('uncertain')
    console.error('Resend fetch error', sendError)
    const errMsg = (sendError instanceof Error ? sendError.message : String(sendError)) || 'Network error sending via Resend'
    let logCatchErr: { message: string; code?: string } | null = null
    if (pendingRowId) {
      const { error } = await supabase.from('email_send_log').update({
        status: 'failed',
        error_message: errMsg,
      }).eq('id', pendingRowId)
      logCatchErr = error
    } else {
      const { error } = await supabase.from('email_send_log').insert({
        message_id: messageId,
        template_name: templateName,
        recipient_email: effectiveRecipient,
        status: 'failed',
        error_message: errMsg,
        metadata: { idempotency_key: idempotencyKey, ...logMetadata },
      })
      logCatchErr = error
    }
  if (logCatchErr) {
    console.error('email_send_log write failed', {
      status: 'failed', template_name: templateName, message_id: messageId,
      error: logCatchErr.message, code: logCatchErr.code,
    })
  }
    return new Response(JSON.stringify({ error: 'Failed to send email' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
