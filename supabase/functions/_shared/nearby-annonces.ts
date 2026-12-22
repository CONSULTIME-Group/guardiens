// Lot REL4 (22/12/2026) : les annonces montrées à un gardien dans les emails
// de nurturing. Décision de Jérémie du 22/12 : on parle d'annonces, et la
// liste mélange gardes, coups de main, sorties et balades.
//
// Maquettes : rangée « Gardiens : avant et après » de
// https://claude.ai/artifact/RfaJgPBsxFEVcXbGMHpwtv
//
// Règles :
// - trois cartes au plus, la garde la plus proche toujours en premier ;
// - deuxième carte : le coup de main ouvert le plus proche à moins de 50 km,
//   sinon la deuxième garde ;
// - troisième carte : la sortie à venir la plus proche à moins de 50 km,
//   sinon le guide de balades de la ville du membre, sinon l'invitation à
//   proposer la première sortie de son coin ;
// - « près de chez vous » s'écrit pour une annonce à moins de 50 km, sinon on
//   nomme la ville ;
// - aucune valeur inventée : une donnée absente n'est pas affichée.

import { haversineKm, type NearbySit } from './nearby-open-sits.ts'
import { missionDates, type MissionCard, type OutingCard } from './local-discovery.ts'

const SITE_URL = 'https://guardiens.fr'
export const ANNONCE_NEAR_KM = 50
export const GUIDE_NEAR_KM = 15

export type AnnonceKind = 'garde' | 'coup-de-main' | 'sortie' | 'balade' | 'sortie-invite'

export interface AnnonceCard {
  kind: AnnonceKind
  title: string
  /** « Annecy · à 12 km de chez vous », « Annecy », ou null. */
  where: string | null
  /** « Du 25 janvier au 26 février · 1 chien », ou null. */
  when: string | null
  imageUrl: string | null
  url: string
  distanceKm: number | null
}

export const ANNONCE_TAG: Record<AnnonceKind, string> = {
  garde: 'Garde',
  'coup-de-main': 'Coup de main',
  sortie: 'Sortie',
  balade: 'Balade',
  'sortie-invite': 'Sortie',
}

export interface GuideRow { slug: string; city: string | null; latitude?: number | string | null; longitude?: number | string | null }
export interface GuidePick { slug: string; city: string | null; url: string }

function join(parts: Array<string | null | undefined>): string | null {
  const kept = parts.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
  return kept.length > 0 ? kept.join(' · ') : null
}

export function whereLine(city: string | null | undefined, km: number | null | undefined): string | null {
  const place = typeof city === 'string' && city.trim() ? city.trim() : null
  const dist = typeof km === 'number' ? (km < 1 ? 'à moins de 1 km de chez vous' : `à ${Math.round(km)} km de chez vous`) : null
  return join([place, dist])
}

export function gardeCard(sit: NearbySit, utm?: string): AnnonceCard {
  const dates = sit.startIso || sit.endIso
    ? missionDates(sit.startIso ?? null, sit.endIso ?? null)
    : (sit.startDate && sit.endDate ? `Du ${sit.startDate} au ${sit.endDate}` : null)
  return {
    kind: 'garde',
    title: sit.title,
    where: whereLine(sit.city, sit.distanceKm),
    when: join([dates, sit.animals ?? null]),
    imageUrl: sit.coverUrl ?? null,
    url: withUtm(sit.url, utm),
    distanceKm: sit.distanceKm,
  }
}

function withUtm(url: string, utm?: string): string {
  if (!utm || url.includes('utm_')) return url
  return `${url}${url.includes('?') ? '&' : '?'}${utm}`
}

/** Le guide de balades de la ville du membre : le plus proche, à 15 km au plus. */
export function selectGuide(
  guides: GuideRow[],
  member: { latitude?: number | string | null; longitude?: number | string | null },
): GuidePick | null {
  const lat = Number(member.latitude)
  const lng = Number(member.longitude)
  if (member.latitude == null || member.longitude == null || !Number.isFinite(lat) || !Number.isFinite(lng)) return null
  let best: { km: number; g: GuideRow } | null = null
  for (const g of guides) {
    const glat = Number(g.latitude)
    const glng = Number(g.longitude)
    if (g.latitude == null || g.longitude == null || !Number.isFinite(glat) || !Number.isFinite(glng) || !g.slug) continue
    const km = haversineKm({ lat, lng }, { lat: glat, lng: glng })
    if (km <= GUIDE_NEAR_KM && (!best || km < best.km)) best = { km, g }
  }
  return best ? { slug: best.g.slug, city: best.g.city ?? null, url: `${SITE_URL}/guides/${best.g.slug}` } : null
}

export interface AnnoncesInput {
  sits: NearbySit[]
  /** Coup de main le plus proche, déjà filtré à 50 km (selectNearbyMissions, maxKm). */
  mission?: MissionCard | null
  /** Sortie la plus proche, déjà filtrée à 50 km (selectNearbyOuting, maxKm). */
  outing?: OutingCard | null
  guide?: GuidePick | null
  utm?: string
}

export function buildAnnonces({ sits, mission, outing, guide, utm }: AnnoncesInput): AnnonceCard[] {
  const out: AnnonceCard[] = []
  if (sits[0]) out.push(gardeCard(sits[0], utm))
  if (mission) {
    out.push({
      kind: 'coup-de-main',
      title: mission.title,
      where: whereLine(mission.city, mission.distanceKm),
      when: mission.dates,
      imageUrl: mission.imageUrl ?? null,
      url: mission.url,
      distanceKm: mission.distanceKm,
    })
  } else if (sits[1]) {
    out.push(gardeCard(sits[1], utm))
  }
  if (outing) {
    out.push({
      kind: 'sortie',
      title: outing.title,
      where: whereLine(outing.city, outing.distanceKm),
      when: outing.when,
      imageUrl: null,
      url: outing.url,
      distanceKm: outing.distanceKm,
    })
  } else if (guide) {
    out.push({
      kind: 'balade',
      title: guide.city ? `Où promener un chien à ${guide.city}` : 'Où promener un chien près de chez vous',
      where: 'Le guide des balades de votre ville',
      when: null,
      imageUrl: null,
      url: withUtm(guide.url, utm),
      distanceKm: null,
    })
  } else {
    out.push({
      kind: 'sortie-invite',
      title: 'Proposez la première sortie de votre coin',
      where: 'Jeux de société, balade, pique-nique',
      when: null,
      imageUrl: null,
      url: withUtm(`${SITE_URL}/sorties`, utm),
      distanceKm: null,
    })
  }
  return out.slice(0, 3)
}

/** Vrai quand l'annonce de tête est à moins de 50 km : on peut écrire « près de chez vous ». */
export function annoncesAreNear(cards: AnnonceCard[] | null | undefined): boolean {
  const first = Array.isArray(cards) ? cards[0] : null
  return !!first && typeof first.distanceKm === 'number' && first.distanceKm <= ANNONCE_NEAR_KM
}

/** « une garde, un coup de main, une balade » : les types montrés, dans l'ordre. */
export function annoncesKindsLine(cards: AnnonceCard[] | null | undefined): string {
  const words: Record<AnnonceKind, string> = {
    garde: 'une garde', 'coup-de-main': 'un coup de main', sortie: 'une sortie', balade: 'une balade', 'sortie-invite': 'une sortie à proposer',
  }
  const seen: string[] = []
  for (const c of Array.isArray(cards) ? cards : []) {
    const w = words[c.kind]
    if (w && !seen.includes(w)) seen.push(w)
  }
  return seen.join(', ')
}

/** Annonces réelles (hors balade et invitation) déposées depuis la dernière visite. */
export function countNewSince(
  sits: NearbySit[],
  missions: MissionCard[],
  lastSeenAt: string | null | undefined,
): number {
  if (!lastSeenAt) return 0
  const since = Date.parse(lastSeenAt)
  if (!Number.isFinite(since)) return 0
  const isNew = (iso?: string | null) => !!iso && Date.parse(iso) > since
  return sits.filter((s) => isNew(s.createdAt)).length + missions.filter((m) => isNew(m.createdAt)).length
}

interface Client { from: (t: string) => any }

/** Guides de balades publiés et géolocalisés, un chargement par passage. */
export async function fetchGuides(supabase: Client): Promise<GuideRow[]> {
  const { data, error } = await supabase
    .from('city_guides')
    .select('slug, city, latitude, longitude')
    .eq('published', true)
    .not('latitude', 'is', null)
    .limit(1000)
  if (error) throw error
  return (data ?? []) as GuideRow[]
}
