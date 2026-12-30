// send-alert-digest : pousse le digest de veille (rayon / département /
// France) via `send-transactional-email` (template `alert-digest`).
//
// Historique : ce endpoint appelait Resend en direct, hors cap de fréquence,
// hors opt-out product, hors log email_send_log et sans passer par la
// suppression. Refactor du 14/07/2026 : mise en conformité avec les autres
// digests.
//
// La logique de ciblage (rayon/département/région, heure d'envoi, fréquence)
// est conservée. Le pré-filtrage des annonces porte sur la mise en ligne
// (published_at, 24h glissantes, pays=FR), plus sur la création : constat du
// 19/08/2026, une annonce publiée après plus de 24h de brouillon n'entrait
// jamais dans la fenêtre.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { claimSitNotification, raiseClaimErrorSignal, releaseSitNotification, reportClaimOutcome } from "../_shared/sitNotificationClaim.ts";
import { OUTBOUND_SEND_SPACING_MS, sendWithinRateLimit } from "../_shared/outbound-rate-limit.ts";
import { ALERT_DIGEST_TARGET_PARIS_HOURS, parisDateKey, parisHourSlot, parisWindowVerdictForHours } from "../_shared/paris-hour.ts";
import { publicationWindowOrClause } from "../_shared/sit-publication-window.ts";
import { geocodeKeyCandidates } from "../_shared/geocode-lookup.ts";
import { recordDeliveryFailure } from "../_shared/delivery-failure.ts";
import { startCronRun, type CronRun } from "../_shared/cron-run-log.ts";
import { ALERT_DIGEST_CRON_JOB_IDS, digestRunStatus, readCronJobId, readCronTraceId } from "../_shared/cron-trace.ts";
import { requireCronCaller } from "../_shared/require-cron-caller.ts";
import { loadPublishAlertedSits, withoutPublishAlerted } from "../_shared/publish-alerted-sits.ts";
import { readAllRows } from "../_shared/read-all-rows.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const AURA_DEPARTMENTS = ["01","03","07","15","26","38","42","43","63","69","73","74"];

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const SPECIES: Record<string, { s: string; p: string }> = {
  dog: { s: "chien", p: "chiens" },
  cat: { s: "chat", p: "chats" },
  rabbit: { s: "lapin", p: "lapins" },
  bird: { s: "oiseau", p: "oiseaux" },
  rodent: { s: "rongeur", p: "rongeurs" },
  fish: { s: "poisson", p: "poissons" },
  reptile: { s: "reptile", p: "reptiles" },
  horse: { s: "cheval", p: "chevaux" },
  other: { s: "animal", p: "animaux" },
};

const MISSION_CATEGORY: Record<string, string> = {
  walk: "Promenade", visit: "Visite à domicile", feeding: "Repas / gamelle",
  vet: "Visite vétérinaire", tech: "Technique",
  animals: "Animaux", garden: "Jardin", house: "Maison et bricolage",
  errand: "Courses et livraisons", transport: "Transport et accompagnement",
  company: "Présence et compagnie", skills: "Savoir-faire et démarches",
  other: "Autre",
};

function capitalize(s: string | null | undefined): string {
  const v = (s ?? "").toString().trim();
  if (!v) return "";
  return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
}

function truncate(text: string | null | undefined, max = 160): string | undefined {
  const clean = (text ?? "").toString().replace(/\s+/g, " ").trim();
  if (!clean) return undefined;
  return clean.length > max ? clean.slice(0, max - 1).trimEnd() + "..." : clean;
}

function formatFrDate(iso: string | null | undefined): string | undefined {
  if (!iso) return undefined;
  try {
    return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  } catch { return undefined; }
}

function computeDays(start?: string | null, end?: string | null): number | null {
  if (!start || !end) return null;
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (isNaN(s) || isNaN(e)) return null;
  return Math.max(1, Math.round((e - s) / 86_400_000));
}

function petsSummary(pets: any[] | null | undefined): string | undefined {
  const list = Array.isArray(pets) ? pets : [];
  if (list.length === 0) return undefined;
  const counts: Record<string, number> = {};
  for (const p of list) {
    const key = String(p?.species || "other");
    counts[key] = (counts[key] || 0) + 1;
  }
  const parts = Object.entries(counts).map(([k, n]) => {
    const lab = SPECIES[k] || SPECIES.other;
    return `${n} ${n > 1 ? lab.p : lab.s}`;
  });
  return parts.join(", ");
}

function pickSitCover(sit: any): string | null {
  if (sit?.cover_photo_url) return sit.cover_photo_url;
  const propCover = sit?.properties?.cover_photo_url;
  if (propCover) return propCover;
  const photos = sit?.properties?.photos;
  if (Array.isArray(photos) && photos.length > 0 && typeof photos[0] === "string") return photos[0];
  return null;
}

function pickMissionCover(m: any): string | null {
  const photos = m?.photos;
  if (Array.isArray(photos) && photos.length > 0 && typeof photos[0] === "string") return photos[0];
  return null;
}

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Aucun en-tete CORS historiquement : objet vide, comportement inchange.
const corsHeaders: Record<string, string> = {};

Deno.serve(async (req) => {
  const denied = await requireCronCaller(req, corsHeaders, "send-alert-digest");
  if (denied) return denied;
  let nominalRun: CronRun | null = null;
  let traceId: string | null = null;
  let cronJobId: number | null = null;
  try {
    const url = new URL(req.url);
    const forceMode = url.searchParams.get("force") === "true";

    // Aperçu de mesure. Sort avant le claim et avant tout envoi, ne pose
    // aucune réservation dans sit_notification_log.
    let dryRun = false;
    let sinceHours = 24;
    let userId: string | null = null;
    let parsedBody: unknown = null;
    try {
      const body = await req.json();
      parsedBody = body;
      if (body && typeof body === "object") {
        dryRun = body.dry_run === true;
        if (typeof body.user_id === "string" && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(body.user_id)) {
          userId = body.user_id;
        }
        // since_hours n'est lisible qu'en dry run : la fenêtre de production
        // reste 24h, sans exception.
        if (dryRun && Number.isFinite(Number(body.since_hours))) {
          sinceHours = Math.min(24 * 90, Math.max(1, Math.floor(Number(body.since_hours))));
        }
      }
    } catch { /* pas de body JSON : mode normal */ }

    // Corrélation formelle cron, réponse HTTP, cron_run_log.
    traceId = readCronTraceId(req.headers, parsedBody);
    cronJobId = readCronJobId(req.headers, parsedBody, ALERT_DIGEST_CRON_JOB_IDS);

    // Passage nominal seulement : le forçage, le dry run et le ciblage d'un
    // membre restent hors journal métier.
    const isNominal = !forceMode && !dryRun && !userId;
    if (isNominal) nominalRun = await startCronRun("send-alert-digest");

    const now = new Date();

    // Règle heure de Paris : ce digest travaille aux créneaux réels de
    // passage (8h, 12h et 18h, heure de Paris), jamais en plage calme. Le
    // forçage et le dry run restent possibles. Le filtre heure_envoi suit
    // l'heure du passage courant (parisHourSlot) : la cohérence entre le
    // créneau servi et les préférences filtrées est structurelle.
    if (isNominal) {
      const verdict = parisWindowVerdictForHours(now, ALERT_DIGEST_TARGET_PARIS_HOURS);
      if (!verdict.run) {
        console.log(JSON.stringify({ event: "digest_skipped_paris_window", source: "send-alert-digest", ...verdict }));
        await nominalRun?.finish("success", {
          reason: verdict.reason,
          skipped: true,
          sent: 0,
          trace_id: traceId, cron_job_id: cronJobId,
        });
        return new Response(
          JSON.stringify({ ok: true, skipped: true, reason: verdict.reason, paris_hour: verdict.parisHour, trace_id: traceId, cron_job_id: cronJobId }),
          { headers: { "Content-Type": "application/json" } },
        );
      }
    }

    const currentHourStr = parisHourSlot(now);
    const currentParisDate = parisDateKey(now);
    const dayOfWeek = now.getDay();

    // Lot LECT1 : lecture par pages, avant que la table dépasse 1 000 zones.
    const prefs = await readAllRows<any>((from, to) => {
      let prefsQuery = supabase
        .from("alert_preferences")
        .select(`
        *,
        profiles:user_id (
          id, first_name, email, city, postal_code, departement_code, role
        )
      `)
        .eq("active", true);
      if (userId) prefsQuery = prefsQuery.eq("user_id", userId);
      // En dry run, on mesure toute la population active, tous créneaux confondus.
      if (!forceMode && !dryRun) prefsQuery = prefsQuery.eq("heure_envoi", currentHourStr);
      return prefsQuery.order("id", { ascending: true }).range(from, to);
    });
    if (!prefs || prefs.length === 0) {
      await nominalRun?.finish("success", {
        reason: "no_prefs",
        prefs_evaluated: 0,
        sent: 0,
        trace_id: traceId, cron_job_id: cronJobId,
      });
      return new Response(JSON.stringify({ sent: 0, skipped: 0, reason: "no_prefs", trace_id: traceId, cron_job_id: cronJobId }), {
        status: 200, headers: { "Content-Type": "application/json" },
      });
    }

    const since = new Date();
    since.setHours(since.getHours() - sinceHours);
    const sinceISO = since.toISOString();

    // Priorité du digest gardien (lot 4). Le créneau de notification est
    // unique par gardien et par jour Paris : quand un gardien attend encore
    // son digest gardien, ce digest de veille lui laisse le créneau et le
    // compte sous le motif `sitter_digest_pending`. Au delà de 6 heures
    // d'attente la priorité tombe, pour qu'une panne du digest gardien ne
    // prive personne de tout. Une seule requête par passage, jamais une par
    // gardien.
    const SITTER_DIGEST_PRIORITY_WINDOW_MS = 6 * 60 * 60 * 1000;
    const sitterDigestPending = new Set<string>();
    {
      const pendingCutoffISO = new Date(Date.now() - SITTER_DIGEST_PRIORITY_WINDOW_MS).toISOString();
      const { data: queuedRows } = await supabase
        .from("sitter_digest_queue")
        .select("sitter_id, queued_at")
        .eq("status", "queued")
        .is("sent_at", null)
        .gte("queued_at", pendingCutoffISO);
      for (const row of (queuedRows ?? []) as Array<{ sitter_id?: string | null; queued_at?: string | null }>) {
        if (!row?.sitter_id) continue;
        // Contrôle local en plus du filtre SQL : une date absente ou plus
        // ancienne que la fenêtre ne donne aucune priorité.
        const queuedAt = row.queued_at ? Date.parse(row.queued_at) : NaN;
        if (!Number.isFinite(queuedAt)) continue;
        if (Date.now() - queuedAt > SITTER_DIGEST_PRIORITY_WINDOW_MS) continue;
        sitterDigestPending.add(String(row.sitter_id));
      }
    }

    // Lot NUR1 bloc B : une annonce déjà reçue en alerte immédiate ne repart
    // pas dans ce récapitulatif. Une lecture par passage, sans filtre si elle échoue.
    const publishAlerted = await loadPublishAlertedSits(supabase);
    let alreadyAlertedSits = 0;


    // Le cache de géocodage tient en mémoire (moins de 2000 lignes) : une
    // seule lecture, puis résolution locale, sinon le nombre de requêtes
    // explose avec la population.
    const geoRows: Array<{ normalized_name: string; lat: number; lng: number }> = [];
    for (let from = 0; ; from += 1000) {
      const { data: page } = await supabase
        .from("geocode_cache")
        .select("normalized_name, lat, lng")
        .range(from, from + 999);
      if (!page || page.length === 0) break;
      geoRows.push(...(page as any));
      if (page.length < 1000) break;
    }
    const geoMap = new Map<string, { lat: number; lng: number }>();
    for (const r of geoRows) {
      if (r.lat == null || r.lng == null) continue;
      geoMap.set(r.normalized_name, { lat: Number(r.lat), lng: Number(r.lng) });
    }
    const resolveCity = (city: string | null | undefined) => {
      const v = (city ?? "").toString().trim();
      if (!v) return null;
      for (const k of geocodeKeyCandidates(v)) {
        const hit = geoMap.get(k);
        if (hit) return hit;
      }
      return null;
    };

    let sent = 0;
    let skipped = 0;
    let claimSkipped = 0;
    let claimGranted = 0;
    let rayonFallbackDept = 0;
    const claimSkippedBy: Record<string, number> = {};
    const errors: Array<{ user_id?: string; reason: string }> = [];

    const MIGRATION_SOURCE = "migration_email_preferences_2026_07_31";
    const dry = {
      recipients: 0,
      recipients_migrated: 0,
      per_sit: {} as Record<string, { title: string; city: string | null; recipients: number }>,
      excluded: {} as Record<string, number>,
      excluded_migrated: {} as Record<string, number>,
    };
    const mark = (reason: string, pref: any) => {
      dry.excluded[reason] = (dry.excluded[reason] ?? 0) + 1;
      if (pref?.source === MIGRATION_SOURCE) {
        dry.excluded_migrated[reason] = (dry.excluded_migrated[reason] ?? 0) + 1;
      }
    };


    // Repli départemental : deux codes département suffisent à comparer deux
    // localisations quand le géocodage manque. La précision se dégrade, le
    // résultat ne se vide pas.
    const deptOf = (...candidates: Array<string | null | undefined>): string | null => {
      for (const c of candidates) {
        const v = (c ?? "").toString().trim();
        if (!v) continue;
        if (/^(2A|2B)/i.test(v)) return v.slice(0, 2).toUpperCase();
        const m = v.match(/^\d{2}/);
        if (m) return m[0];
      }
      return null;
    };

    const sendStartedAtMs = Date.now();
    let lastSendAtMs = 0;
    let deferredRateLimited = 0;
    for (const pref of prefs) {
      const profile = pref.profiles;
      if (!profile?.email) { skipped++; mark("sans_email", pref); continue; }

      if (pref.frequence === "hebdo" && dayOfWeek !== 1) { skipped++; mark("hebdo_hors_jour", pref); continue; }

      let alertLat: number | null = null;
      let alertLng: number | null = null;
      let alertDept: string | null = null;

      if (pref.zone_type === "rayon") {
        const cityToResolve = pref.city || profile.city;
        if (cityToResolve) {
          const geo = resolveCity(cityToResolve);
          if (geo) {
            alertLat = geo.lat;
            alertLng = geo.lng;
          }
        }
        if (alertLat == null || alertLng == null) {
          alertDept = deptOf(profile.departement_code, profile.postal_code);
          if (!alertDept) { skipped++; mark("localisation_introuvable", pref); continue; }
          rayonFallbackDept++;
        }
      }

      const alertTypes = pref.alert_types as string[];
      const sits: any[] = [];
      const missions: any[] = [];

      const isFrance = pref.zone_type === "france"
        || (pref.zone_type === "region" && pref.region_code === "FR");

      if (alertTypes.includes("gardes")) {
        const { data: rawSits } = await supabase
          .from("sits")
          .select(`
            id, user_id, title, specific_expectations, owner_message, start_date, end_date, is_urgent, published_at, cover_photo_url,
            city, country, departement_code, accepting_applications,
            profiles:user_id (first_name, city, postal_code, departement_code, country),
            properties:property_id (cover_photo_url, photos, pets (species, name))
          `)
          .eq("status", "published")
          .or("country.is.null,country.eq.FR")
          // La fenêtre porte sur la mise en ligne, pas la création. Repli
          // sur created_at uniquement pour l'historique sans published_at.
          .or(publicationWindowOrClause(sinceISO))
          .order("published_at", { ascending: false, nullsFirst: false })
          .limit(200);

        for (const sit of rawSits ?? []) {
          if (sit.accepting_applications === false) continue;
          // Jamais l'annonce de son propre auteur (membre propriétaire et gardien).
          if (sit.user_id === profile.id) continue;
          const ownerCountry = (sit.profiles as any)?.country;
          if (ownerCountry && ownerCountry !== "FR") continue;

          const sitDept = deptOf(
            sit.departement_code,
            (sit.profiles as any)?.departement_code,
            (sit.profiles as any)?.postal_code,
          );

          if (isFrance) {
            // France entière : aucune condition géographique.
            sits.push(sit);
            continue;
          }

          if (pref.zone_type === "rayon") {
            const sitCity = (sit.profiles as any)?.city;
            let matched = false;
            if (alertLat != null && alertLng != null && sitCity) {
              const geo = resolveCity(sitCity);
              if (geo) {
                matched = haversine(alertLat, alertLng, geo.lat, geo.lng) <= pref.radius_km;
              } else {
                // Géocodage manquant côté annonce : repli département.
                const ownDept = alertDept
                  ?? deptOf(profile.departement_code, profile.postal_code);
                matched = !!ownDept && ownDept === sitDept;
              }
            } else if (alertDept) {
              matched = alertDept === sitDept;
            }
            if (matched) sits.push(sit);
          } else if (pref.zone_type === "departement" && pref.departement) {
            if (sitDept === deptOf(pref.departement)) sits.push(sit);
          } else if (pref.zone_type === "region" && pref.region_code === "ARA") {
            if (sitDept && AURA_DEPARTMENTS.includes(sitDept)) sits.push(sit);
          }
        }
      }

      if (alertTypes.includes("missions")) {
        const { data: rawMissions } = await supabase
          .from("small_missions")
          .select("id, user_id, title, description, city, postal_code, latitude, longitude, category, date_needed, photos, exchange_offer, mission_type")
          .eq("status", "open")
          .gte("created_at", sinceISO)
          // Diffusion différée : le premier projet d'un porteur attend son
          // échéance avant d'être annoncé aux membres.
          .or(`notify_after.is.null,notify_after.lte.${new Date().toISOString()}`)
          .order("created_at", { ascending: false })
          .limit(200);

        for (const m of rawMissions ?? []) {
          if (m.user_id === profile.id) continue;
          const mDept = deptOf(m.postal_code);

          if (isFrance) {
            missions.push(m);
            continue;
          }

          if (pref.zone_type === "rayon") {
            if (alertLat != null && alertLng != null && m.latitude && m.longitude) {
              const dist = haversine(alertLat, alertLng, Number(m.latitude), Number(m.longitude));
              if (dist <= pref.radius_km) missions.push(m);
            } else {
              const ownDept = alertDept
                ?? deptOf(profile.departement_code, profile.postal_code);
              if (ownDept && ownDept === mDept) missions.push(m);
            }
          } else if (pref.zone_type === "departement" && pref.departement) {
            if (mDept === deptOf(pref.departement)) missions.push(m);
          } else if (pref.zone_type === "region" && pref.region_code === "ARA") {
            if (mDept && AURA_DEPARTMENTS.includes(mDept)) missions.push(m);
          }
        }
      }

      const matchedSits = sits.length;
      const unseenSits = withoutPublishAlerted(publishAlerted, profile.id, sits);
      if (unseenSits.length < matchedSits) {
        alreadyAlertedSits += matchedSits - unseenSits.length;
        sits.splice(0, sits.length, ...unseenSits);
      }
      if (sits.length === 0 && missions.length === 0) {
        skipped++;
        mark(matchedSits > 0 ? "deja_recu_en_alerte" : "hors_zone_ou_rien_a_dire", pref);
        continue;
      }

      // Suppression et choix du membre
      const emailLower = String(profile.email).trim().toLowerCase();
      const { data: sup } = await supabase
        .from("suppressed_emails")
        .select("email")
        .ilike("email", emailLower)
        .maybeSingle();
      if (sup) { skipped++; mark("supprime", pref); continue; }

      const { data: emailPrefs } = await supabase
        .from("email_preferences")
        .select("alert_emails, sit_alert_frequency")
        .eq("user_id", profile.id)
        .maybeSingle();
      // Lot REG2 : « Gardes » commande les lieux, « Conseils » ne commande que
      // les conseils. « Un seul email, le mercredi » et « Jamais » les arrêtent.
      if (emailPrefs?.alert_emails === false) { skipped++; mark("desabonne", pref); continue; }
      if (emailPrefs && (emailPrefs.sit_alert_frequency ?? "immediate") !== "immediate") { skipped++; mark("autre_rythme", pref); continue; }

      // Le digest gardien passe en premier : on ne réclame pas le créneau de
      // ce gardien, il recevra son digest gardien au passage horaire suivant.
      if (sitterDigestPending.has(profile.id)) { skipped++; mark("sitter_digest_pending", pref); continue; }



      // Payload template
      const sitsPayload = sits.slice(0, 6).map((s: any) => ({
        id: s.id,
        title: s.title,
        city: capitalize((s.profiles as any)?.city) || undefined,
        ownerFirstName: capitalize((s.profiles as any)?.first_name) || undefined,
        startDate: formatFrDate(s.start_date),
        endDate: formatFrDate(s.end_date),
        daysCount: computeDays(s.start_date, s.end_date),
        animalsSummary: petsSummary((s.properties as any)?.pets),
        excerpt: truncate(s.specific_expectations || s.owner_message, 160),
        isUrgent: !!s.is_urgent,
        coverPhotoUrl: pickSitCover(s),
      }));

      const missionsPayload = missions.slice(0, 6).map((m: any) => ({
        id: m.id,
        title: m.title,
        city: capitalize(m.city),
        category: m.category ? MISSION_CATEGORY[m.category] ?? m.category : undefined,
        dateNeeded: formatFrDate(m.date_needed),
        excerpt: truncate(m.description, 140),
        exchangeOffer: truncate(m.exchange_offer, 100),
        coverPhotoUrl: pickMissionCover(m),
        missionType: m.mission_type === "offre" ? "offre" : "besoin",
      }));

      const zoneLabel = pref.label
        || (pref.zone_type === "france" ? "France entière" : undefined)
        || (pref.zone_type === "rayon" ? (pref.city || profile.city || (alertDept ? `département ${alertDept}` : undefined)) : undefined)
        || (pref.zone_type === "departement" ? `département ${pref.departement}` : undefined)
        || (pref.zone_type === "region" ? (pref.region_code === "FR" ? "France entière" : pref.region_code) : undefined)
        || "votre secteur";

      const idem = `alert-digest-${pref.id}-${currentParisDate}-${currentHourStr}`;

      if (dryRun) {
        // Lecture seule : on regarde si le créneau du jour est déjà réservé
        // par un autre pipeline, sans rien réserver soi-même.
        const { data: held } = await supabase
          .from("sit_notification_log")
          .select("source")
          .eq("user_id", profile.id)
          .eq("notification_date", currentParisDate)
          .limit(1);
        if (held && held.length > 0) {
          skipped++;
          mark(`plafond_frequence:${held[0].source ?? "inconnu"}`, pref);
          continue;
        }
        dry.recipients++;
        if (pref.source === MIGRATION_SOURCE) dry.recipients_migrated++;
        for (const s of sitsPayload) {
          const entry = dry.per_sit[s.id] ?? { title: s.title, city: s.city ?? null, recipients: 0 };
          entry.recipients++;
          dry.per_sit[s.id] = entry;
        }
        continue;
      }



      // Idempotence inter-pipelines : le créneau du jour n'est réservé que
      // maintenant, une fois le contenu établi et le destinataire éligible.
      const claim = await claimSitNotification(
        supabase,
        profile.id,
        "alert-digest",
        sitsPayload.map((s: any) => s.id),
      );
      if (!claim.granted) {
        claimSkipped++;
        const key = claim.heldBy ?? (claim.error ? "claim_error" : "inconnu");
        claimSkippedBy[key] = (claimSkippedBy[key] ?? 0) + 1;
        continue;
      }
      claimGranted++;

      // Lot NUR1 : envois espacés et limite de débit attendue dans le budget
      // du passage. Le 08/11/2026 à 7 h 35, une limite levée par fetch faisait
      // échouer tout le passage et gardait le créneau du membre réservé.
      const sendBody = JSON.stringify({
        templateName: "alert-digest",
        recipientEmail: profile.email,
        idempotencyKey: idem,
        templateData: {
          firstName: capitalize(profile.first_name),
          zoneLabel,
          sits: sitsPayload,
          missions: missionsPayload,
        },
      });
      const spacing = OUTBOUND_SEND_SPACING_MS - (Date.now() - lastSendAtMs);
      if (lastSendAtMs > 0 && spacing > 0) await new Promise((r) => setTimeout(r, spacing));
      const outcome = await sendWithinRateLimit(async () => {
        lastSendAtMs = Date.now();
        const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-transactional-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
          body: sendBody,
        });
        return { ok: res.ok, status: res.status, body: res.ok ? '' : await res.text().catch(() => '') };
      }, { startedAtMs: sendStartedAtMs });
      if (outcome.kind === "rate_limited") {
        await releaseSitNotification(supabase, profile.id, "rate_limited");
        deferredRateLimited++;
        break;
      }
      if (outcome.kind === "failed") {
        await recordDeliveryFailure(supabase, {
          templateName: "alert-digest",
          recipientEmail: profile.email,
          recipientId: profile.id,
          entityType: "user",
          entityId: profile.id,
          source: "send-alert-digest",
          errorMessage: outcome.detail,
        });
        await releaseSitNotification(supabase, profile.id, "send_failed");
        errors.push({ user_id: profile.id, reason: `send_failed: ${outcome.detail}` });
        continue;
      }
      sent++;
    }


    await raiseClaimErrorSignal(supabase, "alert-digest", claimSkippedBy.claim_error ?? 0);
    await reportClaimOutcome(supabase, "alert-digest", claimGranted, claimSkipped, claimSkippedBy);

    // Métriques agrégées uniquement : aucun email, aucun identifiant de
    // membre, aucun jeton, aucun contenu personnel.
    await nominalRun?.finish(digestRunStatus(errors.length), {
      prefs_evaluated: prefs.length,
      sent,
      skipped,
      // Motifs d'exclusion en nominal : un digest qui saute tous ses
      // destinataires doit dire pourquoi, pas seulement combien.
      skipped_by_reason: dry.excluded,
      claim_granted: claimGranted,
      claim_skipped: claimSkipped,
      claim_skipped_by: claimSkippedBy,
      rayon_fallback_dept: rayonFallbackDept,
      deferred_rate_limited: deferredRateLimited,
      already_alerted_sits: alreadyAlertedSits,
      errors_count: errors.length,
      hour: currentHourStr,
      trace_id: traceId, cron_job_id: cronJobId,
    });

    return new Response(
      JSON.stringify({
        dry_run: dryRun,
        since_hours: sinceHours,
        prefs_evaluated: prefs.length,
        sent, skipped,
        skipped_by_reason: dry.excluded,
        claim_skipped: claimSkipped,
        claim_skipped_by: claimSkippedBy,
        rayon_fallback_dept: rayonFallbackDept,
        errors,
        hour: currentHourStr,
        trace_id: traceId, cron_job_id: cronJobId,
        ...(dryRun ? { preview: dry } : {}),
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("send-alert-digest fatal", err);
    await nominalRun?.fail(err, { trace_id: traceId, cron_job_id: cronJobId });
    return new Response(JSON.stringify({ error: String(err), trace_id: traceId, cron_job_id: cronJobId }), { status: 500 });
  }
});
