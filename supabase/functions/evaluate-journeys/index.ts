// evaluate-journeys
// Cron worker: enrolls users into nurturing sequences based on declarative
// `enrollment_rule` (signup window, inactivity, behavioural conditions) and
// dispatches due steps via send-transactional-email.
import { alertedOn, holdForAlert, LISTING_ALERT_TEMPLATES, type AlertLogRow } from '../_shared/alert-same-day.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { startCronRun } from '../_shared/cron-run-log.ts'
import { ageWindow, sequencePriority } from '../_shared/nurturing-rules.ts'
import {
  fetchOpenSits,
  nearbySitsTemplateData,
  selectNearbyOpenSits,
  type OpenSitRow,
} from '../_shared/nearby-open-sits.ts'
import {
  fetchOpenMissions,
  fetchOpenOutings,
  selectNearbyMissions,
  selectNearbyOuting,
  type MissionRow,
  type OutingRow,
} from '../_shared/local-discovery.ts'
import {
  ANNONCE_NEAR_KM,
  buildAnnonces,
  countNewSince,
  fetchGuides,
  selectGuide,
  type GuideRow,
} from '../_shared/nearby-annonces.ts'
import { deferDecision } from '../_shared/journey-defer.ts'
import { ENVIES_TEMPLATE, loadAnsweredWithoutGuard } from '../_shared/envies.ts'
import { journeyIsOwner } from '../_shared/journey-audience.ts'
import { communityTotals } from '../_shared/community-totals.js'
import { loadPublishedOwnerIdSet, ownerHasPublished } from '../_shared/published-sit.ts'
import {
  loadOwnerSitterPool,
  ownerNearbyContext,
  ownerNearbyTemplateData,
  type SitterRow,
} from '../_shared/owner-nearby.ts'
import {
  ALREADY_SENT_STATUSES,
  decideStep,
  draftCoversStep,
  departureHoldsPublishAsk,
  draftResumeUrl,
  isNeverPublishedOwnerOnly,
  loadLastDepartureAnswer,
  ONCE_PER_PERSON_TEMPLATES,
  PUBLISH_ASK_TEMPLATES,
  SEQUENCES_EXCLUDING_NEVER_PUBLISHED_OWNER,
  SITTER_VOICE_TEMPLATES,
} from '../_shared/owner-sequence-rules.ts'

// Étapes dont l'envoi est conditionné à une annonce ouverte à portée.
// Seuil de candidature d'un gardien (profil à 30 %, décision du 29/12/2026, 40 avant).
const SITTER_APPLY_THRESHOLD = 30

// Lot NUR3 : le second email de la réactivation (J+60) reçoit les mêmes
// données que le premier (annonces proches pour un gardien, gardiens proches
// pour un propriétaire).
const REACTIVATION_TEMPLATES = new Set(['reactivation-d30', 'reactivation-d60'])

// Lot REL4 : gabarits gardien qui montrent des annonces mélangées.
const ANNONCES_TEMPLATES = new Set([
  'onboarding-j1',
  'availability-nudge',
  'sitter-encourage-candidature',
  'reactivation-d30',
  'reactivation-d60',
])

const NEARBY_CONDITIONED_TEMPLATES = new Set([
  'sitter-encourage-candidature',
  'availability-nudge',
  'dormant-sitter-nudge',
])


const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type ExitCondition =
  | { type: 'profile_complete'; threshold: number }
  | { type: 'has_application' }
  | { type: 'has_completed_sit' }
  | { type: 'has_published_sit' }
  | { type: 'has_application_received' }
  | { type: 'reactivated'; days?: number }
  | { type: 'sitter_affinity_ready' }
  | { type: 'owner_affinity_ready' }
  | { type: 'has_mutual_aid_activity' }
  | { type: 'has_guard_activity' }
  | { type: 'has_local_activity' }
  | Record<string, never>

type EnrollmentRule =
  | { type: 'signup'; window_days?: number; min_age_days?: number; max_age_days?: number }
  | { type: 'inactivity'; days: number; window_days?: number; max_age_days?: number }
  | { type: 'owner_no_sit'; min_age_days?: number; window_days?: number; max_age_days?: number }
  | { type: 'sitter_no_application'; min_age_days?: number; window_days?: number; max_age_days?: number }
  | { type: 'active_referral'; min_age_days?: number; active_within_days?: number; window_days?: number; max_age_days?: number }
  | { type: 'sitter_missing_affinity'; min_age_days?: number; window_days?: number; max_age_days?: number }
  | { type: 'owner_missing_affinity'; min_age_days?: number; window_days?: number; max_age_days?: number }
  | { type: 'helper_no_guard_activity'; min_age_days?: number; window_days?: number; max_age_days?: number }

type AgeRule = { min_age_days?: number; max_age_days?: number; window_days?: number }

interface Step {
  id: string
  sequence_id: string
  step_order: number
  delay_hours: number
  template_name: string
  exit_condition: ExitCondition | null
  /**
   * Lot W0 : condition qui saute cette étape seule (le parcours continue).
   * Ex. onboarding-j1 sauté pour un profil déjà à 60 %, la séquence
   * propriétaire garde ses relances jusqu'à la publication.
   */
  skip_condition?: ExitCondition | null
}

interface Sequence {
  id: string
  key: string
  audience: string
  active: boolean
  enrollment_rule: EnrollmentRule
  anchor_field: string
  priority?: number | null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  // Restrict to internal callers (pg_cron / pg_net with service role), or an
  // authenticated admin user (manual trigger from /admin/nurturing).
  // NOTE: never accept the anon key — it's publicly embedded in the client bundle.
  const token = req.headers.get('Authorization')?.replace('Bearer ', '') ?? ''
  let authorized = token === serviceKey
  if (!authorized && token) {
    try {
      const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)
      const { data: userData } = await adminClient.auth.getUser(token)
      if (userData?.user) {
        const { data: isAdmin } = await adminClient.rpc('has_role', {
          _user_id: userData.user.id,
          _role: 'admin',
        })
        if (isAdmin) authorized = true
      }
    } catch { /* fallthrough to 401 */ }
  }
  if (!authorized) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }


  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    serviceKey,
  )

  let dryRun = false
  try {
    const body = await req.json()
    dryRun = body?.dryRun === true
  } catch { /* cron */ }

  // Kick off the heavy work in the background so we always respond quickly and
  // never hit the 150s IDLE_TIMEOUT. Trace each run into cron_run_log so
  // /admin/nurturing has a real freshness signal even when 0 emails are due.
  const runWork = async () => {
    const run = dryRun ? null : await startCronRun('evaluate-journeys')
    try {
      const stats = await runEvaluation(supabase, dryRun)
      if (run) {
        await run.finish(stats.errors > 0 ? 'partial' : 'success', {
          enrolled: stats.enrolled,
          sent: stats.sent,
          exited: stats.exited,
          completed: stats.completed,
          skipped: stats.skipped,
          errors: stats.errors,
          capped: stats.capped,
        })
      }
      return stats
    } catch (e) {
      console.error('[evaluate-journeys] background run failed', e)
      if (run) await run.fail(e)
      throw e
    }
  }

  if (dryRun) {
    const stats = await runWork().catch(() => null)
    return new Response(JSON.stringify({ ok: true, dryRun, stats }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const work = runWork().catch(() => {})
  // @ts-ignore EdgeRuntime is provided by Supabase Edge runtime
  try { EdgeRuntime.waitUntil(work) } catch { /* ignore in non-edge env */ }

  return new Response(JSON.stringify({ ok: true, queued: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

async function runEvaluation(
  supabase: any,
  dryRun: boolean,
) {
  const stats = {
    enrolled: 0, sent: 0, exited: 0, completed: 0, skipped: 0, errors: 0, capped: false,
    bySequence: {} as Record<string, { enrolled: number; sent: number; exited: number; skipped: number; held: number }>,
  }
  const bumpSeq = (key: string, field: 'enrolled' | 'sent' | 'exited' | 'skipped' | 'held', n = 1) => {
    const r = stats.bySequence[key] ?? { enrolled: 0, sent: 0, exited: 0, skipped: 0, held: 0 }
    r[field] += n
    stats.bySequence[key] = r
  }
  // Hard cap per run + global deadline so we never spin near the edge timeout.
  const MAX_SENDS_PER_RUN = 40
  const SEND_DELAY_MS = 250
  const DEADLINE_MS = Date.now() + 120_000 // stop after 2 min, well under 150s

  const { data: sequencesRaw } = await supabase
    .from('nurturing_sequences')
    .select('id, key, audience, active, enrollment_rule, anchor_field, priority')
    .eq('active', true)

  // Lot 7 : on traite les sequences par priorite croissante, pour que
  // l'onboarding gagne quand plusieurs sequences sont eligibles au meme run.
  // Égalité de priorité : ordre alphabétique de la clé, donc onboarding-owner
  // avant onboarding-sitter pour un compte « both » (lot W0).
  const sequences = ((sequencesRaw ?? []) as Sequence[])
    .slice()
    .sort((a, b) =>
      ((a.priority ?? sequencePriority(a.key)) - (b.priority ?? sequencePriority(b.key)))
      || a.key.localeCompare(b.key))
  if (!sequences.length) return stats

  // Lot W0 : une lecture d'étapes en échec arrête le passage. Sans étapes,
  // chaque parcours actif passerait pour terminé. Tant que la migration W0
  // n'a pas ajouté skip_condition, on relit sans cette colonne.
  let { data: stepsRaw, error: stepsErr } = await supabase
    .from('nurturing_steps')
    .select('id, sequence_id, step_order, delay_hours, template_name, exit_condition, skip_condition')
    .order('step_order', { ascending: true })
  if (stepsErr && /skip_condition/.test(stepsErr.message ?? '')) {
    ;({ data: stepsRaw, error: stepsErr } = await supabase
      .from('nurturing_steps')
      .select('id, sequence_id, step_order, delay_hours, template_name, exit_condition')
      .order('step_order', { ascending: true }))
  }
  if (stepsErr || !Array.isArray(stepsRaw)) {
    throw new Error(`nurturing_steps lookup failed: ${stepsErr?.message ?? 'no data'}`)
  }

  const stepsBySeq = new Map<string, Step[]>()
  for (const s of (stepsRaw ?? []) as Step[]) {
    const arr = stepsBySeq.get(s.sequence_id) ?? []
    arr.push(s)
    stepsBySeq.set(s.sequence_id, arr)
  }

  // Propriétaires ayant publié : un seul chargement par passage, partagé par
  // les exclusions d'enrôlement (lot W0, définition unique published-sit.ts).
  let publishedCache: Set<string> | null = null
  const loadPublished = async (): Promise<Set<string>> => {
    if (publishedCache === null) publishedCache = await loadPublishedOwnerIdSet(supabase)
    return publishedCache
  }

  for (const seq of sequences) {
    if (Date.now() > DEADLINE_MS) { stats.capped = true; break }
    try {
      const enrolled = await enrollForSequence(supabase, seq, dryRun, loadPublished)
      stats.enrolled += enrolled
      if (enrolled) bumpSeq(seq.key, 'enrolled', enrolled)
    } catch (e) {
      console.error('[enrollment] failed', seq.key, e)
      stats.errors++
    }
  }

  // Garde-fou : les parcours arretes par epuisement des tentatives passent en
  // status 'exited' et ne sont donc plus selectionnes ici.
  const MAX_TRANSIENT_FAILURES = 5

  const { data: activeJourneys } = await supabase
    .from('user_journeys')
    .select('id, user_id, sequence_key, current_step, started_at, last_step_at, created_at, transient_failure_count')
    .eq('status', 'active')
    .lt('transient_failure_count', MAX_TRANSIENT_FAILURES)
    .limit(2000)

  const seqByKey = new Map(sequences.map((s) => [s.key, s]))

  // Global frequency cap: at most 1 nurturing email per recipient per 48h,
  // toutes séquences confondues. On construit un set des destinataires déjà
  // servis récemment pour éviter une requête par journey.
  const FREQ_WINDOW_MS = 48 * 3600_000
  const freqSince = new Date(Date.now() - FREQ_WINDOW_MS).toISOString()
  const recentlyServed = new Set<string>()
  try {
    const { data: recent, error: recentErr } = await supabase
      .from('email_send_log')
      .select('recipient_email')
      .in('status', ['sent', 'deferred'])
      .gte('created_at', freqSince)
      .filter('metadata->>source', 'like', 'journey:%')
      .limit(10000)
    if (recentErr) throw recentErr
    for (const r of (recent ?? []) as Array<{ recipient_email: string | null }>) {
      if (r.recipient_email) recentlyServed.add(r.recipient_email.toLowerCase())
    }
  } catch (freqErr) {
    console.warn('[frequency-cap] lookup failed, proceeding without global cap', freqErr)
  }

  // Lot W0 : une seule demande « publier » à la fois. Une relance de
  // brouillon partie dans les 48 heures fait attendre les relances
  // owner-no-sit (l'inverse est tenu par send-sit-draft-reminder).
  const recentDraftReminder = new Set<string>()
  try {
    const { data: drafts, error: draftsErr } = await supabase
      .from('email_send_log')
      .select('recipient_email')
      .eq('template_name', 'sit-draft-reminder')
      .in('status', ['sent', 'pending', 'deferred'])
      .gte('created_at', freqSince)
      .limit(5000)
    if (draftsErr) throw draftsErr
    for (const r of (drafts ?? []) as Array<{ recipient_email: string | null }>) {
      if (r.recipient_email) recentDraftReminder.add(r.recipient_email.toLowerCase())
    }
  } catch (draftErr) {
    console.warn('[frequency-cap] draft reminder lookup failed', draftErr)
  }

  // Lot N0 : destinataires d'une alerte ou d'un récapitulatif d'annonces parti
  // aujourd'hui. Lecture en échec : aucun conseil retenu, comme avant.
  let alertedToday = new Set<string>()
  try {
    const { data: alerts, error: alertsErr } = await supabase
      .from('email_send_log')
      .select('recipient_email, created_at')
      .in('template_name', [...LISTING_ALERT_TEMPLATES])
      .eq('status', 'sent')
      .gte('created_at', new Date(Date.now() - 24 * 3600_000).toISOString())
      .limit(10000)
    if (alertsErr) throw alertsErr
    alertedToday = alertedOn((alerts ?? []) as AlertLogRow[], Date.now())
  } catch (alertErr) {
    console.warn('[alert-same-day] lookup failed', alertErr)
  }

  // Les annonces ouvertes sont peu nombreuses : un seul chargement par
  // passage, partagé entre tous les destinataires.
  let openSitsCache: OpenSitRow[] | null = null
  const loadOpenSits = async (): Promise<OpenSitRow[]> => {
    if (openSitsCache === null) openSitsCache = await fetchOpenSits(supabase)
    return openSitsCache
  }

  // Lot REL4 : guides de balades publiés, un chargement par passage. Lecture
  // en échec : la carte Balade laisse la place à l'invitation à une sortie.
  let guidesCache: GuideRow[] | null | undefined
  const loadGuides = async (): Promise<GuideRow[] | null> => {
    if (guidesCache !== undefined) return guidesCache
    try { guidesCache = await fetchGuides(supabase) } catch (guideErr) {
      console.warn('[annonces] guides lookup failed', guideErr)
      guidesCache = null
    }
    return guidesCache
  }

  // Lot NUR3 : coups de main et sorties ouverts, un chargement par passage,
  // pour la séquence « Entraide et sorties ». Lecture en échec : l'email part
  // dans sa variante sans carte (null mémorisé pour le passage).
  let missionsCache: MissionRow[] | null | undefined
  const loadMissions = async (): Promise<MissionRow[] | null> => {
    if (missionsCache !== undefined) return missionsCache
    try { missionsCache = await fetchOpenMissions(supabase) } catch (e) {
      console.warn('[local-discovery] missions lookup failed', e)
      missionsCache = null
    }
    return missionsCache
  }
  let outingsCache: OutingRow[] | null | undefined
  const loadOutings = async (): Promise<OutingRow[] | null> => {
    if (outingsCache !== undefined) return outingsCache
    try { outingsCache = await fetchOpenOutings(supabase) } catch (e) {
      console.warn('[local-discovery] outings lookup failed', e)
      outingsCache = null
    }
    return outingsCache
  }

  // Vivier « gardiens à proximité » des emails propriétaires (lot W0) : même
  // calcul que l'email de Noël, un seul chargement par passage.
  let sitterPoolCache: SitterRow[] | null = null
  const loadSitterPool = async (): Promise<SitterRow[]> => {
    if (sitterPoolCache === null) sitterPoolCache = await loadOwnerSitterPool(supabase)
    return sitterPoolCache
  }

  // Lot NUR1 (08/11/2026, décision de Jérémie : « 43 et 248, dynamique ») :
  // maisons gardées et animaux accompagnés, même cumul que l'accueil et
  // llms.txt (communityTotals). Un seul chargement par passage ; lecture en
  // échec = aucun chiffre dans l'email, jamais un chiffre figé.
  let communityTotalsCache: { houses: number; animals: number } | null | undefined
  const loadCommunityTotals = async (): Promise<{ houses: number; animals: number } | null> => {
    if (communityTotalsCache !== undefined) return communityTotalsCache
    try {
      const { data, error } = await supabase.rpc('get_public_stats')
      const row = Array.isArray(data) ? data[0] : data
      communityTotalsCache = error || !row ? null : communityTotals(row)
    } catch {
      communityTotalsCache = null
    }
    return communityTotalsCache
  }

  for (const j of activeJourneys ?? []) {
    if (stats.sent >= MAX_SENDS_PER_RUN) { stats.capped = true; break }
    if (Date.now() > DEADLINE_MS) { stats.capped = true; break }
    try {
      const seq = seqByKey.get(j.sequence_key)
      if (!seq) continue
      const steps = stepsBySeq.get(seq.id) ?? []
      // Séquence sans étape lue : rien à conclure, le parcours reste actif.
      if (steps.length === 0) continue
      const nextStep = steps.find((s) => s.step_order === j.current_step + 1)


      // No more steps → completed
      if (!nextStep) {
        if (!dryRun) {
          await supabase.from('user_journeys').update({
            status: 'completed', completed_at: new Date().toISOString(),
          }).eq('id', j.id)
        }
        stats.completed++
        continue
      }

      // Délais RELATIFS entre étapes (évite les rafales à l'enrôlement tardif).
      // Étape 1 : ancrée sur la date d'enrôlement (created_at de user_journeys).
      // Étapes suivantes : last_step_at + max(48h, delay_N - delay_{N-1}).
      const enrolledAtMs = new Date(j.created_at ?? j.started_at).getTime()
      const prevStep = steps.find((s) => s.step_order === j.current_step)
      let dueAt: number
      if (!prevStep) {
        dueAt = enrolledAtMs + Math.max(0, nextStep.delay_hours) * 3600_000
      } else {
        const rawGap = nextStep.delay_hours - prevStep.delay_hours
        const gapHours = Math.max(48, rawGap)
        const refMs = j.last_step_at ? new Date(j.last_step_at).getTime() : enrolledAtMs
        dueAt = refMs + gapHours * 3600_000
      }
      if (Date.now() < dueAt) continue

      // Exit condition check
      const exited = await checkExitCondition(supabase, j.user_id, nextStep.exit_condition)
      if (exited) {
        if (!dryRun) {
          await supabase.from('user_journeys').update({
            status: 'exited',
            exit_reason: `step_${nextStep.step_order}_${nextStep.exit_condition?.type ?? 'goal_met'}`,
            completed_at: new Date().toISOString(),
          }).eq('id', j.id)
          await supabase.from('journey_step_log').insert({
            journey_id: j.id, step_order: nextStep.step_order,
            template_name: nextStep.template_name, sent: false, reason: 'exit_condition_met',
          })
        }
        stats.exited++
        bumpSeq(j.sequence_key, 'exited')
        continue
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('email, first_name, last_seen_at, role, city, latitude, longitude, avatar_url, bio, sitter_profiles(geographic_radius)')
        .eq('id', j.user_id)
        .maybeSingle()
      if (!profile?.email) {
        if (!dryRun) {
          await supabase.from('journey_step_log').insert({
            journey_id: j.id, step_order: nextStep.step_order,
            template_name: nextStep.template_name, sent: false, reason: 'no_email',
          })
          await supabase.from('user_journeys').update({
            status: 'exited', exit_reason: 'no_email', completed_at: new Date().toISOString(),
          }).eq('id', j.id)
        }
        stats.skipped++
        bumpSeq(j.sequence_key, 'skipped')
        continue
      }

      // Lot W0 : faits de l'étape, puis une seule décision (decideStep).
      const template = nextStep.template_name
      const role = (profile as { role?: string | null }).role ?? null
      // Publication lue seulement quand un texte de gardien vise un rôle owner.
      const hasPublished = SITTER_VOICE_TEMPLATES.has(template) && role === 'owner'
        ? await ownerHasPublished(supabase, j.user_id)
        : true
      const skipMet = await checkExitCondition(supabase, j.user_id, nextStep.skip_condition ?? null)
      const alreadySent = ONCE_PER_PERSON_TEMPLATES.has(template)
        ? await templateAlreadySent(supabase, template, profile.email)
        : false
      const departureHold = PUBLISH_ASK_TEMPLATES.has(template)
        ? departureHoldsPublishAsk(await loadLastDepartureAnswer(supabase, j.user_id))
        : false
      const draftCovers = await draftCoversStep(supabase, j.user_id, template, new Date().toISOString().slice(0, 10))
      // Lot ENV1 : « gardiens à proximité » (J+7) se tait quand la réponse à la lettre laisse la garde de côté.
      const withoutGuard = template === 'owner-no-sit-j3' && !alreadySent
        ? await loadAnsweredWithoutGuard(supabase, j.user_id)
        : false
      const verdict = decideStep({
        template, exitMet: false, skipMet, alreadySent, role, hasPublished, departureHold, draftCovers, answeredWithoutGuard: withoutGuard,
      })

      if (verdict.kind === 'exit') {
        if (!dryRun) {
          await supabase.from('user_journeys').update({
            status: 'exited', exit_reason: verdict.reason, completed_at: new Date().toISOString(),
          }).eq('id', j.id)
          await supabase.from('journey_step_log').insert({
            journey_id: j.id, step_order: nextStep.step_order,
            template_name: template, sent: false, reason: verdict.reason,
          })
        }
        stats.exited++
        bumpSeq(j.sequence_key, 'exited')
        continue
      }
      if (verdict.kind === 'skip') {
        // L'étape est sautée, le parcours avance : l'étape suivante garde son
        // écart relatif à partir de maintenant.
        if (!dryRun) {
          await supabase.from('journey_step_log').insert({
            journey_id: j.id, step_order: nextStep.step_order,
            template_name: template, sent: false, reason: verdict.reason,
          })
          await supabase.from('user_journeys').update({
            current_step: nextStep.step_order,
            last_step_at: new Date().toISOString(),
            transient_failure_count: 0,
          }).eq('id', j.id)
        }
        stats.skipped++
        bumpSeq(j.sequence_key, 'skipped')
        continue
      }
      if (verdict.kind === 'hold') {
        // Réponse de départ lointaine de moins de 30 jours : l'étape attend,
        // sans écriture, et repart au premier passage après l'échéance.
        stats.skipped++
        bumpSeq(j.sequence_key, 'held')
        continue
      }

      // Garde de fréquence globale : max 1 email de nurturing / 48h / destinataire.
      // On ne fait PAS avancer current_step : l'étape repartira au prochain run éligible.
      // Lot NUR2 : l'aperçu (dryRun) passe par cette garde et par le report
      // « aucune annonce proche » avant de compter un envoi, pour annoncer le
      // nombre d'emails qui partiront vraiment.
      if (recentlyServed.has(profile.email.toLowerCase())
        || (template.startsWith('owner-no-sit-') && recentDraftReminder.has(profile.email.toLowerCase()))) {
        if (!dryRun) await supabase.from('journey_step_log').insert({
          journey_id: j.id, step_order: nextStep.step_order,
          template_name: nextStep.template_name, sent: false, reason: 'frequency_capped',
        })
        stats.skipped++
        bumpSeq(j.sequence_key, 'skipped')
        continue
      }

      // Lot N0 : une annonce réelle est partie aujourd'hui, le conseil attend
      // le lendemain (72 h au plus après l'échéance). Sans écriture au journal.
      if (holdForAlert({
        template: nextStep.template_name,
        alertedToday: alertedToday.has(profile.email.toLowerCase()),
        dueAtMs: dueAt,
        nowMs: Date.now(),
      })) {
        stats.skipped++
        bumpSeq(j.sequence_key, 'held')
        continue
      }

      // Relances « candidatez » : on montre les annonces ouvertes les plus
      // proches, sans limite de distance. Le report ne survient que lorsque la
      // France entière est vide, et le parcours sort au delà de 21 jours pour
      // libérer le créneau de parcours unique.
      let nearbyData: Record<string, unknown> = {}
      if (NEARBY_CONDITIONED_TEMPLATES.has(nextStep.template_name)) {
        const openSits = await loadOpenSits()
        const nearby = selectNearbyOpenSits(openSits, {
          latitude: (profile as any).latitude ?? null,
          longitude: (profile as any).longitude ?? null,
          userId: (profile as any).id ?? null,
        }, { limit: 3 })

        if (nearby.sits.length === 0) {
          const decision = deferDecision(nearby.reason ?? 'no_open_sit', dueAt, Date.now())
          if (dryRun) {
            stats.skipped++
            bumpSeq(j.sequence_key, 'skipped')
            continue
          }

          await supabase.from('journey_step_log').insert({
            journey_id: j.id, step_order: nextStep.step_order,
            template_name: nextStep.template_name, sent: false, reason: decision.logReason,
          })
          if (decision.expired) {
            await supabase.from('user_journeys').update({
              status: 'exited',
              exit_reason: decision.exitReason,
              completed_at: new Date().toISOString(),
            }).eq('id', j.id)
            stats.exited++
            bumpSeq(j.sequence_key, 'exited')
          } else {
            stats.skipped++
            bumpSeq(j.sequence_key, 'skipped')
          }
          continue
        }
        nearbyData = nearbySitsTemplateData(nearby.sits)
      }

      if (dryRun) { stats.sent++; bumpSeq(j.sequence_key, 'sent'); continue }

      // Lot NUR1 bloc B : la réactivation d'un gardien montre les annonces
      // ouvertes réelles, sans report quand il n'y en a aucune (le texte se
      // passe alors des cartes). Version propriétaire enrichie plus bas.
      const isOwnerRecipient = journeyIsOwner(seq.audience, role)
      if (REACTIVATION_TEMPLATES.has(template) && !isOwnerRecipient) {
        try {
          const nearby = selectNearbyOpenSits(await loadOpenSits(), {
            latitude: (profile as any).latitude ?? null,
            longitude: (profile as any).longitude ?? null,
            userId: (profile as any).id ?? null,
          }, { limit: 3 })
          nearbyData = nearbySitsTemplateData(nearby.sits)
        } catch (sitsErr) {
          console.warn('[reactivation] open sits lookup failed, sending without cards', sitsErr)
        }
      }

      // Lot NUR3 : séquence « Entraide et sorties ». Les cartes ne montrent
      // que des coups de main et des sorties ouverts à moins de 30 km du
      // membre ; sans résultat, l'email part dans sa variante sans carte.
      let localData: Record<string, unknown> = {}
      const memberPoint = {
        id: j.user_id,
        latitude: (profile as any).latitude ?? null,
        longitude: (profile as any).longitude ?? null,
      }
      if (template === 'discover-entraide') {
        const missions = await loadMissions()
        localData = { nearbyMissions: missions ? selectNearbyMissions(missions, memberPoint, { limit: 2 }) : [] }
      }
      if (template === 'discover-sorties') {
        const outings = await loadOutings()
        localData = { nearbyOuting: outings ? selectNearbyOuting(outings, memberPoint) : null }
      }

      // Lot REL4 : les emails gardien montrent des annonces mélangées (garde
      // la plus proche, coup de main et sortie à moins de 50 km, guide de
      // balades de la ville). Lecture en échec : l'email part avec les seules
      // gardes déjà calculées, ou sans carte.
      let annoncesData: Record<string, unknown> = {}
      if (ANNONCES_TEMPLATES.has(template) && !isOwnerRecipient) {
        try {
          const viewer = {
            latitude: (profile as any).latitude ?? null,
            longitude: (profile as any).longitude ?? null,
            userId: (profile as any).id ?? j.user_id,
          }
          const allSits = selectNearbyOpenSits(await loadOpenSits(), viewer, { limit: 500 }).sits
          const missions = await loadMissions()
          const outings = await loadOutings()
          const guides = await loadGuides()
          const nearMissions = missions ? selectNearbyMissions(missions, memberPoint, { limit: 50, maxKm: ANNONCE_NEAR_KM }) : []
          annoncesData = {
            annonces: buildAnnonces({
              sits: allSits.slice(0, 3),
              mission: nearMissions[0] ?? null,
              outing: outings ? selectNearbyOuting(outings, memberPoint, { maxKm: ANNONCE_NEAR_KM }) : null,
              guide: guides ? selectGuide(guides, memberPoint) : null,
            }),
            newCount: countNewSince(allSits, nearMissions, profile.last_seen_at ?? null),
          }
        } catch (annErr) {
          console.warn('[annonces] lookup failed, sending without mixed cards', annErr)
        }
      }

      // Lot W0 : les relances owner-no-sit-* portent le nom du gabarit dans la
      // clé, pas le rang. La séquence propriétaire a été renumérotée et un
      // ancien rang déjà envoyé (conseils, relance profil) ne doit jamais
      // faire passer une nouvelle étape pour un doublon. L'envoi unique de ces
      // gabarits est garanti par templateAlreadySent.
      const idempotencyKey = template.startsWith('owner-no-sit-')
        ? `journey-${j.sequence_key}-${j.id}-${template}`
        : `journey-${j.sequence_key}-${j.id}-step-${nextStep.step_order}`

      // Enrichissement propriétaire (lot W0) : gardiens à proximité par le
      // calcul unique (owner-nearby.ts, 50 km), cartes du J+3 et brouillon à
      // reprendre. Fail-open : en cas d'échec, l'email part sans ces champs.
      let ownerContext: Record<string, unknown> = {}
      if (template.startsWith('owner-no-sit-')
        || ((template === 'onboarding-j1' || REACTIVATION_TEMPLATES.has(template)) && isOwnerRecipient)) {
        try {
          const pool = await loadSitterPool()
          const ctx = ownerNearbyContext({
            id: j.user_id,
            first_name: profile.first_name,
            city: (profile as any).city ?? null,
            latitude: (profile as any).latitude ?? null,
            longitude: (profile as any).longitude ?? null,
          }, pool)
          ownerContext = ownerNearbyTemplateData(ctx)
        } catch (ctxErr) {
          console.warn('[owner-context] nearby lookup failed, sending without enrichment', ctxErr)
        }
        if (template === 'owner-no-sit-j21') {
          const totals = await loadCommunityTotals()
          if (totals) ownerContext = { ...ownerContext, communityHouses: totals.houses, communityAnimals: totals.animals }
        }
        if (template === 'owner-no-sit-j3') {
          try {
            const { data: draft } = await supabase.from('sits')
              .select('id')
              .eq('user_id', j.user_id)
              .eq('status', 'draft')
              .is('published_at', null)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle()
            if (draft?.id) {
              ownerContext = { ...ownerContext, hasDraft: true, resumeUrl: draftResumeUrl(draft.id as string) }
            }
          } catch (draftErr) {
            console.warn('[owner-context] draft lookup failed', draftErr)
          }
        }
      }

      // Lot ENV1 : le lien de réponse porte un jeton créé à l'envoi. Sans jeton, la
      // lettre attend le passage suivant : elle ne part jamais sans ses réponses.
      let enviesData: Record<string, unknown> = {}
      if (template === ENVIES_TEMPLATE) {
        const { data: enviesToken, error: enviesError } = await supabase.rpc('envies_token', { p_user: j.user_id })
        if (enviesError || typeof enviesToken !== 'string') throw new Error(`envies_token failed: ${enviesError?.message ?? 'empty'}`)
        enviesData = { enviesToken }
      }

      // Echec transitoire = 5xx (dont le 502 renvoye par la passerelle avant
      // demarrage de la fonction) ou 429. Dans ce cas on NE fait PAS avancer
      // le parcours : il sera rejoue au prochain passage du cron.
      const isTransientStatus = (s: number) => s >= 500 || s === 429

      const doSend = () => fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-transactional-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
        },
        body: JSON.stringify({
          templateName: nextStep.template_name,
          recipientEmail: profile.email,
          idempotencyKey,
          templateData: {
            firstName: profile.first_name,
            first_name: profile.first_name,
            journey_id: j.id,
            step: nextStep.step_order,
            daysSinceLastSeen: profile.last_seen_at
              ? Math.floor((Date.now() - new Date(profile.last_seen_at).getTime()) / 86400_000)
              : undefined,
            // Rôle du destinataire pour cette séquence : un template dont le
            // contenu ou le sujet dépend du rôle ne doit jamais se tromper.
            isOwner: isOwnerRecipient,
            // Lot REL5 : la relance de profil montre la fiche du destinataire.
            ...(template === 'relance-profil-incomplet'
              ? { city: (profile as any).city ?? null, avatarUrl: (profile as any).avatar_url ?? null, bio: (profile as any).bio ?? null }
              : {}),
            ...nearbyData,
            ...annoncesData,
            ...localData,
            ...enviesData,
            ...ownerContext,
          },
          logMetadata: { source: `journey:${j.sequence_key}:${nextStep.step_order}`, user_id: j.user_id },
        }),
      })

      let sendRes = await doSend()
      let retried = false
      // Retry unique sur 502/503 uniquement. La cle d'idempotence protege du doublon.
      if (!sendRes.ok && (sendRes.status === 502 || sendRes.status === 503)) {
        await new Promise((r) => setTimeout(r, 1500))
        retried = true
        sendRes = await doSend()
      }

      const sendOk = sendRes.ok
      let reason: string | null = null
      let errorDetail: Record<string, unknown> | null = null
      let messageId: string | null = null
      let actuallySent = sendOk
      let transientFailure = false
      if (!sendOk) {
        const errBody = await sendRes.text().catch(() => '')
        transientFailure = isTransientStatus(sendRes.status)
        reason = transientFailure
          ? `send_transient_failure_${sendRes.status}`
          : `send_failed_${sendRes.status}`
        errorDetail = {
          status: sendRes.status,
          failure_kind: transientFailure ? 'transient' : 'permanent',
          retried,
          body_excerpt: errBody.slice(0, 1000),
          template: nextStep.template_name,
          at: new Date().toISOString(),
        }
        console.error(
          transientFailure
            ? '[ALERT] Journey step send TRANSIENT failure (step not advanced, will retry next run)'
            : '[ALERT] Journey step send PERMANENT failure (step advanced)',
          {
            journey_id: j.id,
            sequence: j.sequence_key,
            step: nextStep.step_order,
            ...errorDetail,
          },
        )
      } else {
        try {
          const okBody = await sendRes.json()
          messageId = typeof okBody?.messageId === 'string' ? okBody.messageId : null
          const notReallySent =
            okBody?.skipped === true ||
            okBody?.sent === false ||
            okBody?.success === false
          if (notReallySent) {
            actuallySent = false
            reason = okBody?.reason ? `skipped_${okBody.reason}` : 'skipped'
          }
        } catch {
          messageId = null
        }

        if (actuallySent && !messageId) {
          const { data: logRow } = await supabase
            .from('email_send_log')
            .select('message_id')
            .eq('template_name', nextStep.template_name)
            .eq('recipient_email', profile.email)
            .filter('metadata->>idempotency_key', 'eq', idempotencyKey)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle()
          if (logRow?.message_id) messageId = logRow.message_id as string
        }
      }

      await supabase.from('journey_step_log').insert({
        journey_id: j.id, step_order: nextStep.step_order,
        template_name: nextStep.template_name, sent: actuallySent, reason, error_detail: errorDetail,
        message_id: messageId,
      })

      // Avancement CONDITIONNEL : succes ou echec definitif seulement.
      if (!transientFailure) {
        await supabase.from('user_journeys').update({
          current_step: nextStep.step_order,
          last_step_at: new Date().toISOString(),
          transient_failure_count: 0,
        }).eq('id', j.id)
      } else {
        // Garde-fou : on borne les tentatives sur echec transitoire repete.
        const failureCount = (j.transient_failure_count ?? 0) + 1
        if (failureCount >= MAX_TRANSIENT_FAILURES) {
          await supabase.from('user_journeys').update({
            transient_failure_count: failureCount,
            status: 'exited',
            exit_reason: 'transient_send_failures_exhausted',
            completed_at: new Date().toISOString(),
          }).eq('id', j.id)
          console.error('[ALERT] Journey stopped after repeated transient send failures', {
            journey_id: j.id,
            sequence_key: j.sequence_key,
            step: nextStep.step_order,
            transient_failure_count: failureCount,
            max_transient_failures: MAX_TRANSIENT_FAILURES,
          })
          bumpSeq(j.sequence_key, 'exited')
          stats.exited++
        } else {
          await supabase.from('user_journeys').update({
            transient_failure_count: failureCount,
          }).eq('id', j.id)
        }
      }

      if (actuallySent) {
        stats.sent++
        bumpSeq(j.sequence_key, 'sent')
        recentlyServed.add(profile.email.toLowerCase())
        await new Promise((r) => setTimeout(r, SEND_DELAY_MS))
      } else if (transientFailure) {
        stats.errors++
      } else {
        stats.skipped++
        bumpSeq(j.sequence_key, 'skipped')
      }


    } catch (err) {
      console.error('Journey eval error', j.id, err)
      stats.errors++
      // Trace exploitable, plus de defaillance silencieuse. On tente
      // d'insérer une ligne journey_step_log ; si l'insert lui-même casse,
      // on absorbe pour ne pas relancer l'exception dans la boucle.
      try {
        const msg = err instanceof Error ? err.message : String(err)
        await supabase.from('journey_step_log').insert({
          journey_id: j.id,
          step_order: (j.current_step ?? 0) + 1,
          template_name: 'unknown',
          sent: false,
          reason: 'eval_error',
          error_detail: {
            message: msg.slice(0, 500),
            sequence_key: j.sequence_key,
            attempted_step: (j.current_step ?? 0) + 1,
            at: new Date().toISOString(),
          },
        })
      } catch (logErr) {
        console.error('[eval-error] failed to log', logErr)
      }
    }
  }

  // Alerte proactive dans admin_signals si run anormal (erreurs > 10,
  // enrôlements > 100, ou 3 runs consécutifs non-success). Dédup 24h.
  if (!dryRun) {
    try {
      await maybeInsertRunAnomaly(supabase, stats)
    } catch (sigErr) {
      console.warn('[anomaly-signal] insert failed', sigErr)
    }
  }

  return stats
}

// Sentinel UUID pour signaux non attachés à une entité métier.
const CRON_ENTITY_ID = '00000000-0000-0000-0000-000000000000'

async function maybeInsertRunAnomaly(
  supabase: any,
  stats: { enrolled: number; sent: number; exited: number; skipped: number; errors: number; capped: boolean; bySequence: Record<string, unknown> },
) {
  // 3 runs consécutifs non success (partial ou failed)
  const { data: recentRuns } = await supabase
    .from('cron_run_log')
    .select('status')
    .eq('edge_name', 'evaluate-journeys')
    .not('finished_at', 'is', null)
    .order('started_at', { ascending: false })
    .limit(3)
  const threeInARow =
    (recentRuns?.length ?? 0) === 3 &&
    (recentRuns as Array<{ status: string }>).every((r) => r.status !== 'success')

  const trigger =
    stats.errors > 10
      ? `errors=${stats.errors}`
      : stats.enrolled > 100
        ? `enrolled=${stats.enrolled}`
        : threeInARow
          ? '3_runs_non_success'
          : null

  if (!trigger) return

  // Dedup : pas de nouveau signal non résolu du même type dans les 24h.
  const since = new Date(Date.now() - 24 * 3600_000).toISOString()
  const { data: existing } = await supabase
    .from('admin_signals')
    .select('id')
    .eq('signal_type', 'nurturing_run_anomaly')
    .is('resolved_at', null)
    .gte('detected_at', since)
    .limit(1)
  if (existing && existing.length > 0) return

  await supabase.from('admin_signals').insert({
    signal_type: 'nurturing_run_anomaly',
    severity: 'critical',
    entity_type: 'cron_run',
    entity_id: CRON_ENTITY_ID,
    metadata: {
      title: `Nurturing anormal, ${trigger}`,
      trigger,
      enrolled: stats.enrolled,
      sent: stats.sent,
      exited: stats.exited,
      skipped: stats.skipped,
      errors: stats.errors,
      capped: stats.capped,
      by_sequence: stats.bySequence,
    },
  })
}


// ---------------------------------------------------------------------------
// Enrollment dispatch
// ---------------------------------------------------------------------------
async function enrollForSequence(
  supabase: any,
  seq: Sequence,
  dryRun: boolean,
  loadPublished: () => Promise<Set<string>> = async () => new Set<string>(),
): Promise<number> {
  const audienceFilter =
    seq.audience === 'sitter' ? ['sitter', 'both']
    : seq.audience === 'owner' ? ['owner', 'both']
    : null

  const rule = seq.enrollment_rule ?? { type: 'signup', window_days: 7 }
  const windowDays = rule.window_days ?? 7
  const nowMs = Date.now()

  // Build candidates list according to rule type
  let candidates: Array<{ id: string; anchor_at: string; role?: string | null }> = []

  if (rule.type === 'signup') {
    // Optional min_age_days targets users older than N days.
    // Candidates: created between (min_age_days + window_days) and min_age_days ago.
    const { lowerBound, upperBound } = ageWindow(rule as AgeRule, nowMs, { windowDays })
    let q = supabase
      .from('profiles')
      .select('id, role, created_at')
      .gte('created_at', lowerBound)
      .lte('created_at', upperBound)
      .not('email', 'is', null)
      .eq('account_status', 'active')
    if (audienceFilter) q = q.in('role', audienceFilter)
    const { data } = await q.limit(500)
    candidates = (data ?? []).map((c: { id: string; created_at: string }) => ({
      id: c.id, anchor_at: c.created_at,
    }))
  } else if (rule.type === 'inactivity') {
    const minAgo = new Date(nowMs - rule.days * 86400_000).toISOString()
    const maxAgo = new Date(nowMs - (rule.days + windowDays) * 86400_000).toISOString()
    let q = supabase
      .from('profiles')
      .select('id, role, last_seen_at')
      .lt('last_seen_at', minAgo)
      .gt('last_seen_at', maxAgo)
      .not('email', 'is', null)
      .eq('account_status', 'active')
    if (audienceFilter) q = q.in('role', audienceFilter)
    const { data } = await q.limit(500)
    candidates = (data ?? [])
      .filter((c: { last_seen_at: string | null }) => !!c.last_seen_at)
      .map((c: { id: string; role: string | null; last_seen_at: string }) => ({ id: c.id, anchor_at: c.last_seen_at, role: c.role }))
  } else if (rule.type === 'owner_no_sit') {
    const { lowerBound: windowAt, upperBound: minAgeAt } = ageWindow(rule as AgeRule, nowMs, { minAgeDays: 7, windowDays })
    let q = supabase
      .from('profiles')
      .select('id, role, created_at')
      .lt('created_at', minAgeAt)
      .gt('created_at', windowAt)
      .not('email', 'is', null)
      .eq('account_status', 'active')
      .in('role', ['owner', 'both'])
    const { data } = await q.limit(500)
    const ownerIds = (data ?? []).map((c: { id: string }) => c.id)
    if (ownerIds.length === 0) return 0
    const { data: withSit } = await supabase
      .from('sits').select('user_id').in('user_id', ownerIds)
    const withSitSet = new Set((withSit ?? []).map((s: { user_id: string }) => s.user_id))
    candidates = (data ?? [])
      .filter((c: { id: string }) => !withSitSet.has(c.id))
      .map((c: { id: string; created_at: string }) => ({ id: c.id, anchor_at: c.created_at }))
  } else if (rule.type === 'sitter_no_application') {
    const { lowerBound: windowAt, upperBound: minAgeAt } = ageWindow(rule as AgeRule, nowMs, { minAgeDays: 14, windowDays })
    let q = supabase
      .from('profiles')
      .select('id, role, created_at')
      .lt('created_at', minAgeAt)
      .gt('created_at', windowAt)
      .not('email', 'is', null)
      .eq('account_status', 'active')
      .in('role', ['sitter', 'both'])
      // Lot NUR2 : « Votre profil de gardien est prêt » s'adresse à qui peut
      // candidater (seuil de 40 %). Le 30/11/2026, 48 destinataires sur 139
      // étaient sous ce seuil.
      .gte('profile_completion', SITTER_APPLY_THRESHOLD)
    const { data } = await q.limit(500)
    const sitterIds = (data ?? []).map((c: { id: string }) => c.id)
    if (sitterIds.length === 0) return 0
    const { data: withApp } = await supabase
      .from('applications').select('sitter_id').in('sitter_id', sitterIds)
    const withAppSet = new Set((withApp ?? []).map((a: { sitter_id: string }) => a.sitter_id))
    candidates = (data ?? [])
      .filter((c: { id: string }) => !withAppSet.has(c.id))
      .map((c: { id: string; created_at: string }) => ({ id: c.id, anchor_at: c.created_at }))
  } else if (rule.type === 'active_referral') {
    // Monthly referral boost: users old enough AND active recently.
    const minAge = rule.min_age_days ?? 30
    const activeWithin = rule.active_within_days ?? 30
    const minAgeAt = new Date(nowMs - minAge * 86400_000).toISOString()
    const activeSince = new Date(nowMs - activeWithin * 86400_000).toISOString()
    const { data } = await supabase
      .from('profiles')
      .select('id, created_at, last_seen_at')
      .lt('created_at', minAgeAt)
      .gte('last_seen_at', activeSince)
      .not('email', 'is', null)
      .eq('account_status', 'active')
      .limit(500)
    candidates = (data ?? []).map((c: { id: string; last_seen_at: string }) => ({
      id: c.id, anchor_at: c.last_seen_at,
    }))
  } else if (rule.type === 'sitter_missing_affinity') {
    // Gardiens inscrits depuis min_age_days jours dont animal_types OU
    // work_during_sit est vide. Chunké par pages de 500 pour rester frugal.
    const { lowerBound: sitterFloor, upperBound: minAgeAt } = ageWindow(rule as AgeRule, nowMs, { minAgeDays: 7, windowDays: 14 })
    let q = supabase
      .from('profiles')
      .select('id, role, created_at, sitter_profiles!inner(animal_types, work_during_sit)')
      .gt('created_at', sitterFloor)
      .lt('created_at', minAgeAt)
      .not('email', 'is', null)
      .eq('account_status', 'active')
      .in('role', ['sitter', 'both'])
    const { data, error } = await q.limit(500)
    if (error) {
      console.error('[enrollment] sitter_missing_affinity failed', error.message)
      return 0
    }
    candidates = (data ?? [])
      .filter((c: any) => {
        const sp = Array.isArray(c.sitter_profiles) ? c.sitter_profiles[0] : c.sitter_profiles
        if (!sp) return false
        const noAnimals = !sp.animal_types || sp.animal_types.length === 0
        const noWork = !sp.work_during_sit || sp.work_during_sit === ''
        return noAnimals || noWork
      })
      .map((c: any) => ({ id: c.id, anchor_at: c.created_at }))
  } else if (rule.type === 'owner_missing_affinity') {
    // Propriétaires inscrits depuis min_age_days jours dont presence_expected est vide.
    const { lowerBound: ownerFloor, upperBound: minAgeAt } = ageWindow(rule as AgeRule, nowMs, { minAgeDays: 7, windowDays: 14 })
    let q = supabase
      .from('profiles')
      .select('id, role, created_at, owner_profiles!inner(presence_expected)')
      .gt('created_at', ownerFloor)
      .lt('created_at', minAgeAt)
      .not('email', 'is', null)
      .eq('account_status', 'active')
      .in('role', ['owner', 'both'])
    const { data, error } = await q.limit(500)
    if (error) {
      console.error('[enrollment] owner_missing_affinity failed', error.message)
      return 0
    }
    candidates = (data ?? [])
      .filter((c: any) => {
        const op = Array.isArray(c.owner_profiles) ? c.owner_profiles[0] : c.owner_profiles
        if (!op) return false
        return !op.presence_expected || op.presence_expected === ''
      })
      .map((c: any) => ({ id: c.id, anchor_at: c.created_at }))
  } else if (rule.type === 'helper_no_guard_activity') {
    // Membres qui ont répondu à au moins une petite mission dans la fenêtre
    // (window_days, défaut 180) et n'ont ni candidature de garde envoyée ni
    // annonce publiée. Pont éditorial « du coup de main à la garde ».
    const windowAt = new Date(nowMs - ((rule.max_age_days ?? rule.window_days ?? 180) * 86400_000)).toISOString()
    const { data: responses, error: respErr } = await supabase
      .from('small_mission_responses')
      .select('responder_id, created_at')
      .eq('status', 'accepted')
      .gte('created_at', windowAt)
      .limit(2000)
    if (respErr) {
      console.error('[enrollment] helper_no_guard_activity responses failed', respErr.message)
      return 0
    }
    // Dernière réponse par user
    const lastByUser = new Map<string, string>()
    for (const r of (responses ?? []) as Array<{ responder_id: string; created_at: string }>) {
      const prev = lastByUser.get(r.responder_id)
      if (!prev || r.created_at > prev) lastByUser.set(r.responder_id, r.created_at)
    }
    const helperIds = Array.from(lastByUser.keys())
    if (!helperIds.length) return 0

    // Filtre profils actifs avec email
    const { data: profs } = await supabase
      .from('profiles')
      .select('id')
      .in('id', helperIds)
      .not('email', 'is', null)
      .eq('account_status', 'active')
      .limit(2000)
    const activeSet = new Set((profs ?? []).map((p: { id: string }) => p.id))

    // Exclut ceux qui ont déjà une activité garde
    const [{ data: withApp }, { data: withSit }] = await Promise.all([
      supabase.from('applications').select('sitter_id').in('sitter_id', helperIds),
      supabase.from('sits').select('user_id').in('user_id', helperIds),
    ])
    const guardSet = new Set<string>()
    for (const r of (withApp ?? []) as Array<{ sitter_id: string }>) guardSet.add(r.sitter_id)
    for (const r of (withSit ?? []) as Array<{ user_id: string }>) guardSet.add(r.user_id)

    candidates = helperIds
      .filter((id) => activeSet.has(id) && !guardSet.has(id))
      .map((id) => ({ id, anchor_at: lastByUser.get(id)! }))
  } else {
    console.warn('[enrollment] unknown rule type', rule)
    return 0
  }

  if (!candidates.length) return 0

  // Lot W0 (point 5) : une séquence au texte de gardien n'enrôle jamais un
  // compte au rôle owner qui n'a jamais publié.
  if (SEQUENCES_EXCLUDING_NEVER_PUBLISHED_OWNER.has(seq.key)) {
    const published = await loadPublished()
    candidates = candidates.filter((c) =>
      !isNeverPublishedOwnerOnly((c as { role?: string | null }).role ?? null, published.has(c.id)))
    if (!candidates.length) return 0
  }

  // Onboarding double-enrollment guard : un profil 'both' ne doit pas être
  // enrôlé dans onboarding-owner ET onboarding-sitter. Si l'autre séquence
  // d'onboarding a déjà une journey (tout statut) pour ce user, on skip.
  if (seq.key === 'onboarding-owner' || seq.key === 'onboarding-sitter') {
    const otherKey = seq.key === 'onboarding-owner' ? 'onboarding-sitter' : 'onboarding-owner'
    const alreadyOther = new Set<string>()
    const idsForOnboarding = candidates.map((c) => c.id)
    for (let i = 0; i < idsForOnboarding.length; i += 100) {
      const chunk = idsForOnboarding.slice(i, i + 100)
      const { data, error } = await supabase
        .from('user_journeys')
        .select('user_id')
        .eq('sequence_key', otherKey)
        .in('user_id', chunk)
      if (error) {
        console.error('[enrollment] onboarding cross-check failed', seq.key, error.message)
        return 0
      }
      for (const r of (data ?? []) as Array<{ user_id: string }>) alreadyOther.add(r.user_id)
    }
    candidates = candidates.filter((c) => !alreadyOther.has(c.id))
    if (!candidates.length) return 0
  }

  // Lot 7 : une seule sequence de nurturing ACTIVE par personne. Si un
  // parcours actif existe deja (quelle que soit la sequence), on n'inscrit pas
  // dans un second, on attend qu'il se termine. La priorite des sequences est
  // appliquee en amont par l'ordre de traitement dans runEvaluation.
  {
    const withActive = new Set<string>()
    const ids = candidates.map((c) => c.id)
    for (let i = 0; i < ids.length; i += 100) {
      const chunk = ids.slice(i, i + 100)
      const { data, error } = await supabase
        .from('user_journeys')
        .select('user_id')
        .eq('status', 'active')
        .in('user_id', chunk)
      if (error) {
        console.error('[enrollment] active-journey cross-check failed', seq.key, error.message)
        return 0
      }
      for (const r of (data ?? []) as Array<{ user_id: string }>) withActive.add(r.user_id)
    }
    candidates = candidates.filter((c) => !withActive.has(c.id))
    if (!candidates.length) return 0
  }

  // Vérification des journeys existantes, chunkée par 100 pour éviter
  // les URL trop longues qui faisaient silencieusement échouer la dédup.
  // Tout échec est fatal : on n'insère rien, plutôt que risquer un ré-enrôlement massif.
  const recurring = rule.type === 'active_referral'
  const recurDays = recurring
    ? ((rule as { active_within_days?: number }).active_within_days ?? 30) +
      ((rule as { window_days?: number }).window_days ?? 30)
    : 0
  const recurThreshold = recurring
    ? new Date(nowMs - recurDays * 86400_000).toISOString()
    : null

  const existingSet = new Set<string>()
  const allIds = candidates.map((c) => c.id)
  for (let i = 0; i < allIds.length; i += 100) {
    const chunk = allIds.slice(i, i + 100)
    // RPC dédiée : renvoie DISTINCT user_id, immunisée contre la troncature
    // PostgREST à 1000 lignes (>100k rows brutes sur discover-mutual-aid).
    const { data, error } = await supabase.rpc('users_with_journey_for_sequence', {
      _sequence_key: seq.key,
      _user_ids: chunk,
      _started_since: recurThreshold,
    })
    if (error) {
      console.error('[enrollment] existing-lookup failed', seq.key, error.message, 'chunk', i)
      return 0
    }
    for (const r of (data ?? []) as Array<{ user_id: string }>) existingSet.add(r.user_id)
  }

  const toInsert = candidates
    .filter((c) => !existingSet.has(c.id))
    .map((c) => ({
      user_id: c.id,
      sequence_key: seq.key,
      started_at: c.anchor_at,
      status: 'active',
      current_step: 0,
    }))

  if (!toInsert.length) return 0
  if (dryRun) return toInsert.length

  // Filet de sécurité : l'index unique partiel (user_id, sequence_key WHERE status='active')
  // rejettera tout doublon résiduel. En cas de violation, on retombe sur un insert
  // individuel row-par-row pour ne perdre que la ligne fautive.
  const { error } = await supabase.from('user_journeys').insert(toInsert)
  if (!error) return toInsert.length

  if (error.code === '23505') {
    console.warn('[enrollment] bulk hit unique index, falling back to per-row', seq.key)
    let ok = 0
    for (const row of toInsert) {
      const { error: rowErr } = await supabase.from('user_journeys').insert(row)
      if (!rowErr) ok++
      else if (rowErr.code !== '23505') {
        console.error('[enrollment] row insert failed', seq.key, rowErr.message)
      }
    }
    return ok
  }

  console.error('[enrollment] insert failed', seq.key, error.message)
  return 0
}

// ---------------------------------------------------------------------------
// Exit condition evaluation
// ---------------------------------------------------------------------------
async function checkExitCondition(
  supabase: any,
  userId: string,
  cond: ExitCondition | null,
): Promise<boolean> {
  if (!cond || !('type' in cond)) return false
  switch (cond.type) {
    case 'profile_complete': {
      const { data } = await supabase.from('profiles')
        .select('profile_completion').eq('id', userId).maybeSingle()
      return (data?.profile_completion ?? 0) >= cond.threshold
    }
    case 'has_application': {
      const { count } = await supabase.from('applications')
        .select('id', { count: 'exact', head: true }).eq('sitter_id', userId)
      return (count ?? 0) > 0
    }
    case 'has_completed_sit': {
      const { data } = await supabase.from('profiles')
        .select('completed_sits_count').eq('id', userId).maybeSingle()
      return (data?.completed_sits_count ?? 0) > 0
    }
    case 'has_published_sit': {
      // Définition unique du lot W0 : published_at renseigné, quel que soit
      // le statut actuel. Une lecture en échec lève : l'étape ne part pas.
      return await ownerHasPublished(supabase, userId)
    }
    case 'has_application_received': {
      const { count } = await supabase
        .from('applications').select('id, sit:sits!inner(user_id)', { count: 'exact', head: true })
        .eq('sit.user_id', userId)
      return (count ?? 0) > 0
    }
    case 'reactivated': {
      // User came back: last_seen_at within last `days` (default 3)
      const days = cond.days ?? 3
      const { data } = await supabase.from('profiles')
        .select('last_seen_at').eq('id', userId).maybeSingle()
      if (!data?.last_seen_at) return false
      return Date.now() - new Date(data.last_seen_at).getTime() < days * 86400_000
    }
    case 'has_mutual_aid_activity': {
      const [posted, responded] = await Promise.all([
        supabase.from('small_missions')
          .select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('small_mission_responses')
          .select('id', { count: 'exact', head: true }).eq('responder_id', userId),
      ])
      return ((posted.count ?? 0) + (responded.count ?? 0)) > 0
    }
    case 'has_local_activity': {
      // Lot NUR3 : un coup de main déposé ou proposé, une sortie organisée ou
      // rejointe. Une lecture en échec lève : l'étape ne part pas ce passage.
      const [posted, responded, organized, joined] = await Promise.all([
        supabase.from('small_missions').select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('small_mission_responses').select('id', { count: 'exact', head: true }).eq('responder_id', userId),
        supabase.from('outings').select('id', { count: 'exact', head: true }).eq('organizer_id', userId),
        supabase.from('outing_attendees').select('outing_id', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'going'),
      ])
      const failed = [posted, responded, organized, joined].find((r: any) => r.error)
      if (failed) throw new Error(`has_local_activity lookup failed: ${(failed as any).error.message}`)
      return ((posted.count ?? 0) + (responded.count ?? 0) + (organized.count ?? 0) + (joined.count ?? 0)) > 0
    }
    case 'has_guard_activity': {
      const [{ count: appCount }, { count: sitCount }] = await Promise.all([
        supabase.from('applications').select('id', { count: 'exact', head: true }).eq('sitter_id', userId),
        supabase.from('sits').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      ])
      return ((appCount ?? 0) + (sitCount ?? 0)) > 0
    }
    case 'sitter_affinity_ready': {
      const { data } = await supabase.from('sitter_profiles')
        .select('animal_types, work_during_sit').eq('user_id', userId).maybeSingle()
      if (!data) return false
      const hasAnimals = Array.isArray(data.animal_types) && data.animal_types.length > 0
      const hasWork = !!data.work_during_sit && data.work_during_sit !== ''
      return hasAnimals && hasWork
    }
    case 'owner_affinity_ready': {
      const { data } = await supabase.from('owner_profiles')
        .select('presence_expected').eq('user_id', userId).maybeSingle()
      if (!data) return false
      return !!data.presence_expected && data.presence_expected !== ''
    }
    default:
      return false
  }
}

// ---------------------------------------------------------------------------
// Lot W0 : un gabarit à envoi unique déjà parti vers cette adresse, par
// n'importe quelle voie (parcours, cron, bouton admin), adresse comparée sans
// tenir compte de la casse. Lecture en échec : on lève, l'étape ne part pas.
// ---------------------------------------------------------------------------
async function templateAlreadySent(supabase: any, template: string, email: string): Promise<boolean> {
  const pattern = email.trim().toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`)
  const { data, error } = await supabase
    .from('email_send_log')
    .select('id')
    .eq('template_name', template)
    .ilike('recipient_email', pattern)
    .in('status', ALREADY_SENT_STATUSES as string[])
    .limit(1)
  if (error) throw new Error(`email_send_log lookup failed: ${error.message}`)
  return (data ?? []).length > 0
}
