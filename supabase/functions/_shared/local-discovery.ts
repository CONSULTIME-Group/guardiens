// Lot NUR3 (30/11/2026) : coups de main et sorties ouverts près d'un membre,
// pour la séquence « Entraide et sorties » et la relance J+60.
//
// Maquette validée : « Emails Guardiens : entraide, sorties et relance J+60,
// avant / après » (Claude Design, 30/11/2026).
//
// Règles :
// - rayon de 30 km autour du point du membre ; sans point, aucune carte ;
// - coup de main : besoin ouvert (mission_type besoin, status open), ni
//   masqué, ni projet participatif, ni besoin sensible (missionSensitivity),
//   ni déposé par le destinataire, date de fin à venir ou absente ;
// - sortie : status open, début à venir, ni masquée ni annulée, place libre ;
// - aucune valeur inventée : une donnée absente n'est pas affichée.

import { haversineKm } from './nearby-open-sits.ts'
import { isSensitiveMissionText } from './missionSensitivity.js'

const SITE_URL = 'https://guardiens.fr'
export const LOCAL_DISCOVERY_RADIUS_KM = 30

export interface Point { latitude: number | string | null; longitude: number | string | null }

export interface MissionRow {
  id: string
  user_id: string
  title: string | null
  description?: string | null
  category?: string | null
  mission_type?: string | null
  status?: string | null
  city?: string | null
  latitude?: number | string | null
  longitude?: number | string | null
  date_needed?: string | null
  end_date?: string | null
  hidden_at?: string | null
  moderation_hidden_at?: string | null
  author_first_name?: string | null
  /** Lot REL4 : première photo du besoin et date de dépôt. */
  photos?: string[] | null
  created_at?: string | null
}

export interface OutingRow {
  id: string
  slug: string | null
  title: string | null
  city?: string | null
  latitude?: number | string | null
  longitude?: number | string | null
  starts_at: string | null
  status?: string | null
  hidden_at?: string | null
  cancelled_at?: string | null
  capacity?: number | null
  taken?: number | null
  organizer_first_name?: string | null
}

export interface MissionCard {
  id: string
  title: string
  firstName: string | null
  city: string | null
  distanceKm: number
  dates: string | null
  url: string
  imageUrl?: string | null
  createdAt?: string | null
}

export interface OutingCard {
  id: string
  title: string
  city: string | null
  distanceKm: number
  when: string | null
  organizerFirstName: string | null
  placesLeft: number | null
  url: string
}

function num(v: unknown): number | null {
  const n = typeof v === 'string' ? Number(v) : (v as number)
  return typeof n === 'number' && Number.isFinite(n) ? n : null
}

function pointOf(p: Point): { lat: number; lng: number } | null {
  const lat = num(p.latitude)
  const lng = num(p.longitude)
  return lat === null || lng === null ? null : { lat, lng }
}

const DAY_MONTH = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' })
const DAY_ONLY = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', timeZone: 'Europe/Paris' })
const MONTH_ONLY = new Intl.DateTimeFormat('fr-FR', { month: 'long', timeZone: 'Europe/Paris' })

function day(d: string): Date {
  return new Date(`${d.slice(0, 10)}T12:00:00Z`)
}

/** « Du 12 au 19 décembre », « Le 12 décembre », null sans date. */
export function missionDates(start?: string | null, end?: string | null): string | null {
  if (!start && !end) return null
  if (start && end && start.slice(0, 10) !== end.slice(0, 10)) {
    const a = day(start)
    const b = day(end)
    const sameMonth = MONTH_ONLY.format(a) === MONTH_ONLY.format(b)
    return sameMonth
      ? `Du ${DAY_ONLY.format(a)} au ${DAY_MONTH.format(b)}`
      : `Du ${DAY_MONTH.format(a)} au ${DAY_MONTH.format(b)}`
  }
  return `Le ${DAY_MONTH.format(day((start ?? end) as string))}`
}

/** « Samedi 13 décembre, 15 h », heure de Paris. */
export function outingWhen(startsAt?: string | null): string | null {
  if (!startsAt) return null
  const d = new Date(startsAt)
  if (Number.isNaN(d.getTime())) return null
  const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', timeZone: 'Europe/Paris' }).format(d)
  const parts = new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', minute: '2-digit', hour12: false, timeZone: 'Europe/Paris' }).formatToParts(d)
  const h = parts.find((p) => p.type === 'hour')?.value ?? ''
  const m = parts.find((p) => p.type === 'minute')?.value ?? '00'
  const time = m === '00' ? `${Number(h)} h` : `${Number(h)} h ${m}`
  const label = `${weekday} ${DAY_MONTH.format(d)}, ${time}`
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function cityName(c?: string | null): string | null {
  if (typeof c !== 'string' || !c.trim()) return null
  const s = c.trim()
  return s.charAt(0).toLocaleUpperCase('fr-FR') + s.slice(1)
}

function firstName(n?: string | null): string | null {
  if (typeof n !== 'string' || !n.trim()) return null
  const s = n.trim().split(/\s+/)[0]
  return s.charAt(0).toLocaleUpperCase('fr-FR') + s.slice(1).toLocaleLowerCase('fr-FR')
}

export function isOpenMission(m: MissionRow, todayIso: string): boolean {
  if (m.status !== 'open') return false
  if (m.mission_type && m.mission_type !== 'besoin') return false
  if (m.category === 'projet') return false
  if (m.hidden_at || m.moderation_hidden_at) return false
  const end = m.end_date ?? m.date_needed
  if (end && end.slice(0, 10) < todayIso.slice(0, 10)) return false
  if (isSensitiveMissionText(m.title, m.description)) return false
  return true
}

export function isOpenOuting(o: OutingRow, nowIso: string): boolean {
  if (o.status !== 'open') return false
  if (o.hidden_at || o.cancelled_at) return false
  if (!o.starts_at || o.starts_at <= nowIso) return false
  const cap = num(o.capacity)
  const taken = num(o.taken) ?? 0
  if (cap !== null && taken >= cap) return false
  return true
}

/** Les coups de main ouverts les plus proches, à moins de 30 km, auteur exclu. */
export function selectNearbyMissions(
  rows: MissionRow[],
  member: Point & { id: string },
  opts: { limit?: number; maxKm?: number; now?: Date } = {},
): MissionCard[] {
  const at = pointOf(member)
  if (!at) return []
  const maxKm = opts.maxKm ?? LOCAL_DISCOVERY_RADIUS_KM
  const today = (opts.now ?? new Date()).toISOString()
  const out: MissionCard[] = []
  for (const m of rows) {
    if (m.user_id === member.id || !isOpenMission(m, today)) continue
    const p = pointOf({ latitude: m.latitude ?? null, longitude: m.longitude ?? null })
    if (!p) continue
    const km = haversineKm(at, p)
    if (km > maxKm) continue
    out.push({
      id: m.id,
      title: (m.title ?? '').trim() || 'Un coup de main',
      firstName: firstName(m.author_first_name),
      city: cityName(m.city),
      distanceKm: Math.max(1, Math.round(km)),
      dates: missionDates(m.date_needed, m.end_date),
      imageUrl: Array.isArray(m.photos) && typeof m.photos[0] === 'string' ? m.photos[0] : null,
      createdAt: m.created_at ?? null,
      url: `${SITE_URL}/petites-missions/${m.id}?utm_source=email&utm_medium=nurturing&utm_campaign=entraide_sorties`,
    })
  }
  return out.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, opts.limit ?? 2)
}

/** La sortie ouverte la plus proche, à moins de 30 km. */
export function selectNearbyOuting(
  rows: OutingRow[],
  member: Point,
  opts: { maxKm?: number; now?: Date } = {},
): OutingCard | null {
  const at = pointOf(member)
  if (!at) return null
  const maxKm = opts.maxKm ?? LOCAL_DISCOVERY_RADIUS_KM
  const nowIso = (opts.now ?? new Date()).toISOString()
  let best: OutingCard | null = null
  for (const o of rows) {
    if (!o.slug || !isOpenOuting(o, nowIso)) continue
    const p = pointOf({ latitude: o.latitude ?? null, longitude: o.longitude ?? null })
    if (!p) continue
    const km = haversineKm(at, p)
    if (km > maxKm) continue
    const cap = num(o.capacity)
    const taken = num(o.taken) ?? 0
    const card: OutingCard = {
      id: o.id,
      title: (o.title ?? '').trim() || 'Une sortie',
      city: cityName(o.city),
      distanceKm: Math.max(1, Math.round(km)),
      when: outingWhen(o.starts_at),
      organizerFirstName: firstName(o.organizer_first_name),
      placesLeft: cap === null ? null : Math.max(0, cap - taken),
      url: `${SITE_URL}/sorties/${o.slug}?utm_source=email&utm_medium=nurturing&utm_campaign=entraide_sorties`,
    }
    if (!best || card.distanceKm < best.distanceKm) best = card
  }
  return best
}

interface Client { from: (t: string) => any }

/** Besoins ouverts, avec le prénom de l'auteur (un chargement par passage). */
export async function fetchOpenMissions(supabase: Client): Promise<MissionRow[]> {
  const { data, error } = await supabase
    .from('small_missions')
    .select('id, user_id, title, description, category, mission_type, status, city, latitude, longitude, date_needed, end_date, hidden_at, moderation_hidden_at, photos, created_at')
    .eq('status', 'open')
    .limit(500)
  if (error) throw error
  const rows = (data ?? []) as MissionRow[]
  const ids = Array.from(new Set(rows.map((r) => r.user_id)))
  if (ids.length > 0) {
    const { data: people } = await supabase.from('profiles').select('id, first_name').in('id', ids)
    const byId = new Map(((people ?? []) as Array<{ id: string; first_name: string | null }>).map((p) => [p.id, p.first_name]))
    for (const r of rows) r.author_first_name = byId.get(r.user_id) ?? null
  }
  return rows
}

/** Sorties ouvertes à venir, places prises (réservées comprises) et prénom de l'organisateur. */
export async function fetchOpenOutings(supabase: Client): Promise<OutingRow[]> {
  const { data, error } = await supabase
    .from('outings')
    .select('id, slug, title, city, latitude, longitude, starts_at, status, hidden_at, cancelled_at, capacity, reserved, organizer_id')
    .eq('status', 'open')
    .gt('starts_at', new Date().toISOString())
    .limit(300)
  if (error) throw error
  const rows = (data ?? []) as Array<OutingRow & { organizer_id: string; reserved?: number | null }>
  if (rows.length === 0) return []
  const ids = rows.map((r) => r.id)
  const { data: att } = await supabase.from('outing_attendees').select('outing_id, status').in('outing_id', ids).eq('status', 'going')
  const taken = new Map<string, number>()
  for (const a of (att ?? []) as Array<{ outing_id: string }>) taken.set(a.outing_id, (taken.get(a.outing_id) ?? 0) + 1)
  const orgIds = Array.from(new Set(rows.map((r) => r.organizer_id)))
  const { data: people } = await supabase.from('profiles').select('id, first_name').in('id', orgIds)
  const byId = new Map(((people ?? []) as Array<{ id: string; first_name: string | null }>).map((p) => [p.id, p.first_name]))
  // Places prises : places réservées par l'organisateur et inscrits « going »,
  // même calcul que la vue public_outings.
  return rows.map((r) => ({ ...r, taken: (num(r.reserved) ?? 1) + (taken.get(r.id) ?? 0), organizer_first_name: byId.get(r.organizer_id) ?? null }))
}
