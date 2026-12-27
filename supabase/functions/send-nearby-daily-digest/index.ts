// send-nearby-daily-digest
// -------------------------------------------------------------
// Chaque jour à 9h (Europe/Paris), envoie à chaque utilisateur opt-in
// (email_preferences.nearby_daily_digest = true) un récapitulatif des
// nouvelles annonces (sits + petites missions) publiées dans les
// dernières 24h à moins de nearby_daily_radius_km (5/15/30/50/100, défaut 100).
//
// Contraintes :
//  - Anti-doublon 20h sur email_send_log
//  - Utilisateur doit avoir latitude/longitude + email
//  - Suppression (suppressed_emails) respectée
//  - Idempotency key = nearby-digest-<user>-YYYY-MM-DD
//  - Cap 10 items max
//
// Body : { manual?: boolean, dry_run?: boolean, user_id?: string }

import { createClient } from 'npm:@supabase/supabase-js@2.45.0'
import { claimSitNotification, raiseClaimErrorSignal, releaseSitNotification, reportClaimOutcome } from '../_shared/sitNotificationClaim.ts'
import { NEARBY_DAILY_DIGEST_TARGET_PARIS_HOURS, parisWindowVerdictForHours } from '../_shared/paris-hour.ts'
import { OUTBOUND_RUN_BUDGET_MS, OUTBOUND_SEND_SPACING_MS, describeThrown, sendWithinRateLimit } from '../_shared/outbound-rate-limit.ts'
import { fetchAllPreferenceRows } from './preferences.ts'
import { publicationWindowOrClause } from '../_shared/sit-publication-window.ts'
import { recordDeliveryFailure } from '../_shared/delivery-failure.ts'
import { startCronRun, type CronRun } from '../_shared/cron-run-log.ts'
import { digestRunStatus, NEARBY_DAILY_DIGEST_CRON_JOB_IDS, readCronJobId, readCronTraceId } from '../_shared/cron-trace.ts'
import { requireCronCaller } from "../_shared/require-cron-caller.ts";
import { loadAlreadySentSits, loadPublishAlertedSits } from '../_shared/publish-alerted-sits.ts'


const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const MAX_ITEMS = 10

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}

function formatFrDate(iso?: string | null): string | undefined {
  if (!iso) return undefined
  try {
    return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch { return iso }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const denied = await requireCronCaller(req, corsHeaders, "send-nearby-daily-digest");
  if (denied) return denied;

  let body: { manual?: boolean; dry_run?: boolean; user_id?: string; trace_id?: string } = {}
  try { if (req.body) body = await req.json() } catch { /* empty */ }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } },
  )

  // Corrélation formelle cron, réponse HTTP, cron_run_log.
  const traceId = readCronTraceId(req.headers, body)
  const cronJobId = readCronJobId(req.headers, body, NEARBY_DAILY_DIGEST_CRON_JOB_IDS)

  // Passage nominal seulement : le mode manuel, le dry run et le ciblage d'un
  // membre restent hors journal métier.
  const isNominal = !body.manual && !body.dry_run && !body.user_id
  let nominalRun: CronRun | null = isNominal ? await startCronRun('send-nearby-daily-digest') : null

  if (isNominal) {
    const verdict = parisWindowVerdictForHours(new Date(), NEARBY_DAILY_DIGEST_TARGET_PARIS_HOURS)
    if (!verdict.run) {
      console.log(JSON.stringify({ event: 'digest_skipped_paris_window', source: 'send-nearby-daily-digest', ...verdict }))
      await nominalRun?.finish('success', {
        reason: verdict.reason,
        skipped: true,
        users_sent: 0,
        trace_id: traceId, cron_job_id: cronJobId,
      })
      return new Response(
        JSON.stringify({ ok: true, skipped: true, reason: verdict.reason, paris_hour: verdict.parisHour, trace_id: traceId, cron_job_id: cronJobId }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }
  }

  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

    // Repli départemental : quand une coordonnée manque, on compare les codes
    // département plutôt que d'abandonner le destinataire.
    const deptOf = (...candidates: Array<string | null | undefined>): string | null => {
      for (const c of candidates) {
        const v = (c ?? '').toString().trim()
        if (!v) continue
        if (/^(2A|2B)/i.test(v)) return v.slice(0, 2).toUpperCase()
        const m = v.match(/^\d{2}/)
        if (m) return m[0]
      }
      return null
    }
    const todayIso = new Date().toISOString().slice(0, 10)

    // 1) Charge les annonces récentes une seule fois. `sits` ne porte pas de
    // coordonnées, on passe par celles du propriétaire, avec repli département.
    const [{ data: sits, error: sitsErr }, { data: missions, error: missionsErr }] = await Promise.all([
      supabase
        .from('sits')
        .select('id, slug, title, city, start_date, end_date, user_id, status, created_at, published_at, cover_photo_url, property_id, departement_code, accepting_applications, country, profiles:user_id (latitude, longitude, postal_code, departement_code, country)')
        // Fenêtre sur la mise en ligne, pas la création : une annonce
        // publiée après un long brouillon doit entrer dans le digest.
        .or(publicationWindowOrClause(since))
        .eq('status', 'published')
        .or('country.is.null,country.eq.FR'),
      supabase
        .from('small_missions')
        .select('id, slug, title, description, mission_type, city, category, date_needed, latitude, longitude, postal_code, user_id, status, created_at, photos')
        .gte('created_at', since)
        .eq('status', 'open')
        // Diffusion unique : les besoins partent par vagues de dix personnes,
        // ce digest porte les offres de coup de main.
        .eq('mission_type', 'offre')
        // Diffusion différée : le premier projet d'un porteur attend son
        // échéance avant d'être annoncé aux membres. Il reste visible sur le site.
        .or(`notify_after.is.null,notify_after.lte.${new Date().toISOString()}`),
    ])
    if (sitsErr) throw new Error('sits query: ' + JSON.stringify(sitsErr))
    if (missionsErr) throw new Error('missions query: ' + JSON.stringify(missionsErr))

    const allSits = (sits ?? []).filter((s: any) => {
      if (s.accepting_applications === false) return false
      if (s.end_date && s.end_date < todayIso) return false
      const oc = (s.profiles as any)?.country
      if (oc && oc !== 'FR') return false
      return true
    })
    const allMissions = missions ?? []

    if (allSits.length === 0 && allMissions.length === 0) {
      await nominalRun?.finish('success', { reason: 'no_new_listings', users_sent: 0, trace_id: traceId, cron_job_id: cronJobId })
      return json({ ok: true, reason: 'no_new_listings', users_sent: 0, trace_id: traceId, cron_job_id: cronJobId })
    }

    // 2) Enrichit avec prénom du propriétaire.
    const ownerIds = Array.from(new Set([
      ...allSits.map((s: any) => s.user_id).filter(Boolean),
      ...allMissions.map((m: any) => m.user_id).filter(Boolean),
    ]))
    const ownerMap = new Map<string, string | undefined>()
    if (ownerIds.length > 0) {
      const { data: owners } = await supabase
        .from('profiles')
        .select('id, first_name')
        .in('id', ownerIds)
      for (const o of owners ?? []) ownerMap.set(o.id, o.first_name ?? undefined)
    }

    // 2b) Cover fallback + animaux via properties/pets pour les sits.
    const propertyIds = Array.from(new Set(
      allSits.map((s: any) => s.property_id).filter(Boolean)
    ))
    const propertyCoverMap = new Map<string, string | null>()
    const propertyAnimalsMap = new Map<string, string>()
    if (propertyIds.length > 0) {
      const { data: props } = await supabase
        .from('properties')
        .select('id, cover_photo_url, photos, pets(species)')
        .in('id', propertyIds)
      const SPECIES: Record<string, { s: string; p: string }> = {
        dog: { s: 'chien', p: 'chiens' },
        cat: { s: 'chat', p: 'chats' },
        rabbit: { s: 'lapin', p: 'lapins' },
        bird: { s: 'oiseau', p: 'oiseaux' },
        rodent: { s: 'rongeur', p: 'rongeurs' },
        fish: { s: 'poisson', p: 'poissons' },
        reptile: { s: 'reptile', p: 'reptiles' },
        horse: { s: 'cheval', p: 'chevaux' },
        other: { s: 'animal', p: 'animaux' },
      }
      for (const p of props ?? []) {
        const anyP = p as any
        const cover = (anyP.cover_photo_url as string | null)
          || (Array.isArray(anyP.photos) && anyP.photos.length > 0 ? anyP.photos[0] : null)
        propertyCoverMap.set(anyP.id, cover ?? null)
        const counts: Record<string, number> = {}
        for (const pet of (anyP.pets ?? [])) {
          const key = String(pet.species || 'other')
          counts[key] = (counts[key] || 0) + 1
        }
        const parts = Object.entries(counts).map(([k, n]) => {
          const lab = SPECIES[k] || SPECIES.other
          return `${n} ${n > 1 ? lab.p : lab.s}`
        })
        if (parts.length > 0) propertyAnimalsMap.set(anyP.id, parts.join(', '))
      }
    }


    // 3) Récupère les destinataires opt-in avec coordonnées.
    // Lot NUR1 : lecture paginée. Une lecture simple s'arrêtait à 1 000
    // lignes (plafond de l'API) : 754 des 1 754 inscrits n'étaient jamais
    // évalués (mesure du 08/11/2026). Le rythme hebdomadaire et « aucun »
    // restent exclus du récapitulatif quotidien.
    const prefs = await fetchAllPreferenceRows((from, to) => {
      let q = supabase
        .from('email_preferences')
        .select('user_id, nearby_daily_radius_km, product_emails, new_mission_digest, sit_alert_frequency')
        .eq('nearby_daily_digest', true)
        .neq('sit_alert_frequency', 'weekly')
        .neq('sit_alert_frequency', 'none')
        .order('user_id', { ascending: true })
        .range(from, to)
      if (body.user_id) q = q.eq('user_id', body.user_id)
      return q
    })
    const prefByUser = new Map<string, any>(prefs.map((x: any) => [x.user_id, x]))

    // Ajoute aussi les utilisateurs SANS ligne email_preferences (défaut = opt-in)
    // uniquement si un user_id est passé explicitement, sinon on se limite aux
    // opt-in explicites pour éviter un balayage global de la table profiles.
    const optedInIds = new Set((prefs ?? []).map((p: any) => p.user_id))
    if (body.user_id && !optedInIds.has(body.user_id)) {
      optedInIds.add(body.user_id)
    }

    if (optedInIds.size === 0) {
      await nominalRun?.finish('success', { reason: 'no_recipients', users_sent: 0, trace_id: traceId, cron_job_id: cronJobId })
      return json({ ok: true, reason: 'no_recipients', users_sent: 0, trace_id: traceId, cron_job_id: cronJobId })
    }

    // La liste des destinataires dépasse le millier : on découpe le `in` par
    // lots de 200 pour rester sous la limite de longueur d'URL PostgREST.
    const recipientIds = Array.from(optedInIds)
    const profiles: any[] = []
    for (let i = 0; i < recipientIds.length; i += 200) {
      const { data: chunk, error: profErr } = await supabase
        .from('profiles')
        .select('id, first_name, city, latitude, longitude, postal_code, departement_code, email, account_status')
        .in('id', recipientIds.slice(i, i + 200))
      if (profErr) throw new Error('profiles query: ' + JSON.stringify(profErr))
      profiles.push(...(chunk ?? []))
    }

    const today = new Date().toISOString().slice(0, 10)

    // Priorité du digest gardien (lot 4). Le créneau de notification est
    // unique par gardien et par jour Paris : quand un gardien attend encore
    // son digest gardien, ce récapitulatif lui laisse le créneau et le compte
    // sous le motif `sitter_digest_pending`. Au delà de 6 heures d'attente la
    // priorité tombe, pour qu'une panne du digest gardien ne prive personne
    // de tout. Une seule requête par passage, jamais une par gardien.
    const SITTER_DIGEST_PRIORITY_WINDOW_MS = 6 * 60 * 60 * 1000
    const sitterDigestPending = new Set<string>()
    {
      const pendingCutoffISO = new Date(Date.now() - SITTER_DIGEST_PRIORITY_WINDOW_MS).toISOString()
      const { data: queuedRows } = await supabase
        .from('sitter_digest_queue')
        .select('sitter_id, queued_at')
        .eq('status', 'queued')
        .is('sent_at', null)
        .gte('queued_at', pendingCutoffISO)
      for (const row of (queuedRows ?? []) as Array<{ sitter_id?: string | null; queued_at?: string | null }>) {
        if (!row?.sitter_id) continue
        // Contrôle local en plus du filtre SQL : une date absente ou plus
        // ancienne que la fenêtre ne donne aucune priorité.
        const queuedAt = row.queued_at ? Date.parse(row.queued_at) : NaN
        if (!Number.isFinite(queuedAt)) continue
        if (Date.now() - queuedAt > SITTER_DIGEST_PRIORITY_WINDOW_MS) continue
        sitterDigestPending.add(String(row.sitter_id))
      }
    }

    // Lot NUR1 bloc B : une annonce déjà reçue en alerte immédiate ne repart
    // pas dans ce récapitulatif. Une lecture par passage, sans filtre si elle échoue.
    const publishAlerted = await loadPublishAlertedSits(supabase)
    // Lot PUB4 : une garde déjà reçue par un autre email, ou la veille, ne repart pas non plus.
    const alreadySent = await loadAlreadySentSits(supabase)
    let alreadyAlertedSits = 0
    let alreadySentSits = 0

    let usersSent = 0

    let usersSkipped = 0
    // Ventilation des exclusions : le compteur global ne disait pas pourquoi.
    const skippedBy: Record<string, number> = {}
    const skip = (reason: string) => {
      usersSkipped++
      skippedBy[reason] = (skippedBy[reason] ?? 0) + 1
    }
    let claimSkipped = 0
    let claimGranted = 0
    let deptFallbackUsers = 0
    const claimSkippedBy: Record<string, number> = {}
    const errors: Array<{ user_id: string; reason: string }> = []
    // Lot NUR1 : budget du passage et limite de débit. Un membre non servi
    // ici l'est au passage suivant (10 h à 12 h), sa réservation est rendue.
    const startedAtMs = Date.now()
    let lastSendAtMs = 0
    let budgetReached = false
    let deferredRateLimited = 0


    for (const p of profiles ?? []) {
      if (Date.now() - startedAtMs >= OUTBOUND_RUN_BUDGET_MS) { budgetReached = true; break }
      let claimHeld = false
      try {
        if (p.account_status && p.account_status !== 'active') { skip('compte_inactif'); continue }
        const pref = prefByUser.get(p.id)
        const radiusKm = pref?.nearby_daily_radius_km ?? 100
        // product_emails=false ne coupe PAS ce digest (opt-in dédié), mais on
        // respecte quand même si l'utilisateur a explicitement tout coupé côté
        // produit — cohérent avec les autres digests.
        if (pref?.product_emails === false) { skip('emails_produit_coupes'); continue }

        const origin = { lat: Number(p.latitude), lng: Number(p.longitude) }
        const hasOrigin = Number.isFinite(origin.lat) && Number.isFinite(origin.lng)
        const userDept = deptOf(p.departement_code, p.postal_code)
        if (!hasOrigin && !userDept) { skip('localisation_absente'); continue }
        if (!hasOrigin) deptFallbackUsers++

        // Rapproche une annonce du gardien : distance si les deux points sont
        // connus, sinon égalité de département. Renvoie la distance en km, ou
        // null si le rapprochement s'est fait par département.
        const match = (
          lat: unknown, lng: unknown, dept: string | null,
        ): { ok: boolean; km: number | null } => {
          const la = Number(lat), lo = Number(lng)
          if (hasOrigin && Number.isFinite(la) && Number.isFinite(lo)) {
            const d = haversineKm(origin, { lat: la, lng: lo })
            return { ok: d <= radiusKm, km: d }
          }
          if (userDept && dept && userDept === dept) return { ok: true, km: null }
          return { ok: false, km: null }
        }

        // Filtre + distance
        const items: any[] = []
        const seenInAlert = publishAlerted.get(p.id)
        const seenInEmail = alreadySent.get(p.id)
        let alertedHere = 0
        let sentHere = 0
        for (const s of allSits) {
          if (s.user_id === p.id) continue
          const owner = (s.profiles as any) ?? {}
          const sitDept = deptOf(s.departement_code, owner.departement_code, owner.postal_code)
          const r = match(owner.latitude, owner.longitude, sitDept)
          if (!r.ok) continue
          if (seenInAlert?.has(s.id)) { alertedHere++; continue }
          if (!body.manual && seenInEmail?.has(s.id)) { sentHere++; continue }
          const sitCover = (s.cover_photo_url as string | null)
            || (s.property_id ? propertyCoverMap.get(s.property_id) ?? null : null)
          const sitAnimals = s.property_id ? propertyAnimalsMap.get(s.property_id) : undefined
          items.push({
            kind: 'sit',
            id: s.id,
            slug: s.slug ?? null,
            title: s.title,
            city: s.city,
            distanceKm: r.km == null ? null : Math.round(r.km),
            startDate: formatFrDate(s.start_date),
            endDate: formatFrDate(s.end_date),
            ownerFirstName: ownerMap.get(s.user_id),
            coverPhotoUrl: sitCover,
            animalsSummary: sitAnimals,
            _sort: r.km ?? radiusKm + 1,
          })
        }
        // Les petites missions relèvent de leur propre consentement
        // (new_mission_digest) : si le gardien l'a coupé, ce canal ne doit
        // pas les lui servir malgré tout. Les gardes restent gouvernées par
        // nearby_daily_digest, inchangé.
        const missionsAllowed = pref?.new_mission_digest !== false
        for (const m of (missionsAllowed ? allMissions : [])) {
          if (m.user_id === p.id) continue
          const r = match(m.latitude, m.longitude, deptOf(m.postal_code))
          if (!r.ok) continue

          const desc = (m.description ?? '').toString().replace(/\s+/g, ' ').trim()
          const excerpt = desc.length > 160 ? desc.slice(0, 157).trimEnd() + '...' : desc
          const missionPhoto = Array.isArray(m.photos) && m.photos.length > 0 && typeof m.photos[0] === 'string'
            ? m.photos[0] : null
          items.push({
            kind: 'mission',
            id: m.id,
            slug: m.slug ?? null,
            title: m.title,
            city: m.city,
            distanceKm: r.km == null ? null : Math.round(r.km),
            category: m.category,
            missionType: m.mission_type ?? 'besoin',
            excerpt,
            ownerFirstName: ownerMap.get(m.user_id),
            coverPhotoUrl: missionPhoto,
            _sort: r.km ?? radiusKm + 1,
          })
        }

        alreadyAlertedSits += alertedHere
        alreadySentSits += sentHere
        if (items.length === 0) { skip(alertedHere > 0 ? 'deja_recu_en_alerte' : sentHere > 0 ? 'sans_nouveaute' : 'aucune_annonce_proche'); continue }

        items.sort((a, b) => a._sort - b._sort)
        const top = items.slice(0, MAX_ITEMS).map(({ _sort, ...rest }) => rest)

        // Email
        let email = (p.email as string | undefined)?.trim() || null
        if (!email) {
          const { data: authData } = await supabase.auth.admin.getUserById(p.id)
          email = authData?.user?.email ?? null
        }
        if (!email) { errors.push({ user_id: p.id, reason: 'email_missing' }); continue }

        // Suppression
        const { data: sup } = await supabase
          .from('suppressed_emails')
          .select('email')
          .ilike('email', email)
          .maybeSingle()
        if (sup) { skip('adresse_supprimee'); continue }

        // Anti-doublon 20h
        if (!body.manual) {
          const cutoff = new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString()
          const { data: recent } = await supabase
            .from('email_send_log')
            .select('id')
            .eq('template_name', 'nearby-daily-digest')
            .eq('recipient_email', email)
            .in('status', ['sent', 'pending', 'deferred'])
            .gte('created_at', cutoff)
            .limit(1)
          if (recent && recent.length > 0) { skip('deja_envoye_20h'); continue }
        }

        // Le digest gardien passe en premier : on ne réclame pas le créneau
        // de ce gardien, il recevra son digest gardien au passage suivant.
        if (sitterDigestPending.has(p.id)) { skip('sitter_digest_pending'); continue }

        if (body.dry_run) { usersSent++; continue }


        // Idempotence inter-pipelines : réservation posée seulement ici, une
        // fois le contenu établi et le destinataire éligible. Le mode manuel
        // (action admin délibérée) n'est pas soumis à la garde.
        if (!body.manual) {
          const claim = await claimSitNotification(
            supabase,
            p.id,
            'nearby-daily-digest',
            top.filter((i: any) => i.kind === 'sit').map((i: any) => i.id),
          )
          if (!claim.granted) {
            claimSkipped++
            const key = claim.heldBy ?? (claim.error ? 'claim_error' : 'inconnu')
            claimSkippedBy[key] = (claimSkippedBy[key] ?? 0) + 1
            continue
          }
          claimGranted++
          claimHeld = true
        }

        const idem = body.manual
          ? `nearby-digest-${p.id}-${Date.now()}`
          : `nearby-digest-${p.id}-${today}`

        const sendBody = JSON.stringify({
          templateName: 'nearby-daily-digest',
          recipientEmail: email,
          idempotencyKey: idem,
          templateData: {
            firstName: p.first_name ?? undefined,
            radiusKm,
            city: p.city ?? undefined,
            items: top,
          },
        })
        const spacing = OUTBOUND_SEND_SPACING_MS - (Date.now() - lastSendAtMs)
        if (lastSendAtMs > 0 && spacing > 0) await new Promise((r) => setTimeout(r, spacing))
        const outcome = await sendWithinRateLimit(async () => {
          lastSendAtMs = Date.now()
          const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-transactional-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
            body: sendBody,
          })
          return { ok: res.ok, status: res.status, body: res.ok ? '' : await res.text().catch(() => '') }
        }, { startedAtMs })
        if (outcome.kind === 'rate_limited') {
          // Limite de débit : ni échec ni perte, le membre est repris au
          // passage suivant ; on arrête ce passage.
          if (claimHeld) await releaseSitNotification(supabase, p.id, 'rate_limited')
          deferredRateLimited++
          break
        }
        if (outcome.kind === 'failed') {
          await recordDeliveryFailure(supabase, {
            templateName: 'nearby-daily-digest',
            recipientEmail: email,
            recipientId: p.id,
            entityType: 'user',
            entityId: p.id,
            source: 'send-nearby-daily-digest',
            errorMessage: outcome.detail,
          })
          if (claimHeld) await releaseSitNotification(supabase, p.id, 'send_failed')
          errors.push({ user_id: p.id, reason: `send_failed: ${outcome.detail}` })
          continue
        }
        usersSent++
      } catch (loopErr) {
        // Lot NUR1 : une exception après la réservation la rend, sinon le
        // membre perdait aussi ses autres récapitulatifs du jour.
        if (claimHeld) await releaseSitNotification(supabase, p.id, 'send_failed').catch(() => {})
        errors.push({ user_id: p.id, reason: describeThrown(loopErr) })
      }
    }

    await raiseClaimErrorSignal(supabase, 'nearby-daily-digest', claimSkippedBy.claim_error ?? 0)
    await reportClaimOutcome(supabase, 'nearby-daily-digest', claimGranted, claimSkipped, claimSkippedBy)

    // Métriques agrégées uniquement : aucun email, aucun identifiant de
    // membre, aucun jeton, aucun contenu personnel.
    await nominalRun?.finish(digestRunStatus(errors.length), {
      prefs_total: prefs.length,
      users_considered: (profiles ?? []).length,
      budget_reached: budgetReached,
      deferred_rate_limited: deferredRateLimited,
      already_alerted_sits: alreadyAlertedSits,
      already_sent_sits: alreadySentSits,
      users_sent: usersSent,
      users_skipped: usersSkipped,
      skipped_by_reason: skippedBy,
      claim_granted: claimGranted,
      claim_skipped: claimSkipped,
      claim_skipped_by: claimSkippedBy,
      dept_fallback_users: deptFallbackUsers,
      errors_count: errors.length,
      trace_id: traceId, cron_job_id: cronJobId,
    })

    return json({
      ok: true,
      users_considered: (profiles ?? []).length,
      users_sent: usersSent,
      users_skipped: usersSkipped,
      skipped_by_reason: skippedBy,
      claim_skipped: claimSkipped,
      claim_skipped_by: claimSkippedBy,
      dept_fallback_users: deptFallbackUsers,
      errors,
      dry_run: !!body.dry_run,
      trace_id: traceId, cron_job_id: cronJobId,
    })
  } catch (err) {
    console.error('send-nearby-daily-digest fatal', err)
    await nominalRun?.fail(err, { trace_id: traceId, cron_job_id: cronJobId })
    return json({ error: String(err), trace_id: traceId, cron_job_id: cronJobId }, 500)
  }
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
