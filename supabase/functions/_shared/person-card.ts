// Lot REL6 (22/12/2026) : données de la carte « personne » des emails
// d'échanges. Lecture facultative : une erreur ou une donnée absente rend
// une carte plus courte, jamais un envoi bloqué.
import { haversineKm } from './nearby-open-sits.ts'

export interface PersonCardData { avatarUrl: string | null; city: string | null; distanceKm: number | null }

const EMPTY: PersonCardData = { avatarUrl: null, city: null, distanceKm: null }

const coords = (p: any) =>
  p && typeof p.latitude === 'number' && typeof p.longitude === 'number' ? { lat: p.latitude, lng: p.longitude } : null

/** Portrait et ville de `personId`, distance jusqu'à `viewerId` quand les deux sont situés. */
export async function fetchPersonCard(client: any, personId?: string | null, viewerId?: string | null): Promise<PersonCardData> {
  if (!personId) return EMPTY
  try {
    const ids = viewerId && viewerId !== personId ? [personId, viewerId] : [personId]
    const { data } = await client.from('profiles').select('id, avatar_url, city, latitude, longitude').in('id', ids)
    const rows: any[] = Array.isArray(data) ? data : []
    const person = rows.find((r) => r.id === personId)
    if (!person) return EMPTY
    const a = coords(person)
    const b = coords(rows.find((r) => r.id === viewerId))
    return {
      avatarUrl: typeof person.avatar_url === 'string' && person.avatar_url ? person.avatar_url : null,
      city: typeof person.city === 'string' && person.city.trim() ? person.city.trim() : null,
      distanceKm: a && b ? Math.round(haversineKm(a, b)) : null,
    }
  } catch {
    return EMPTY
  }
}

/** Texte de la candidature, pour l'extrait cité dans l'email. */
export async function fetchApplicationMessage(client: any, applicationId?: string | null): Promise<string | null> {
  if (!applicationId) return null
  try {
    const { data } = await client.from('applications').select('message').eq('id', applicationId).maybeSingle()
    return typeof data?.message === 'string' && data.message.trim() ? data.message : null
  } catch {
    return null
  }
}
