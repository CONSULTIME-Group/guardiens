/**
 * Lot LOC1 (08/12/2026) : lieu lisible des emails d'annonce.
 *
 * « Commune, Département ou territoire » : « Pirae, Polynésie française »,
 * « Hennebont, Morbihan », « Hannut, Belgique ». Port côté fonctions de
 * src/lib/homeListingPlace.ts, mêmes règles : commune remise en forme, nom du
 * département (table departements, lue une seule fois par passage avec
 * loadDepartementNames), sinon collectivité d'outre-mer, sinon pays de
 * l'annonce ; une commune qui porte déjà ce nom reste seule (« Saint Ludger,
 * Québec, Canada »).
 *
 * Distance : arrondie à l'entier, 1 km au minimum ; au-delà de FAR_PLACE_KM
 * (200 km, la valeur de FAR_RECIPIENT_KM dans far-listing.ts), la mention
 * devient « Une garde pour partir loin ».
 */

export const FAR_PLACE_KM = 200

/** Collectivités d'outre-mer, codes 975 à 988 (mêmes noms que homeListingPlace.ts). */
export const OVERSEAS_NAMES: Record<string, string> = {
  '975': 'Saint-Pierre-et-Miquelon',
  '977': 'Saint-Barthélemy',
  '978': 'Saint-Martin',
  '986': 'Wallis-et-Futuna',
  '987': 'Polynésie française',
  '988': 'Nouvelle-Calédonie',
}

export type DepartementNames = Map<string, string>

interface DepartementsReader {
  // deno-lint-ignore no-explicit-any
  from: (table: string) => any
}

/**
 * Lecture unique de la table departements (code, nom), à faire une fois par
 * passage. En échec, la carte reste vide : outre-mer et pays restent
 * lisibles, l'envoi continue.
 */
export async function loadDepartementNames(supabase: DepartementsReader): Promise<DepartementNames> {
  const names: DepartementNames = new Map()
  try {
    const { data, error } = await supabase.from('departements').select('code, nom')
    if (error) {
      console.error('[place-label] lecture departements impossible', error?.message ?? String(error))
      return names
    }
    for (const row of (data ?? []) as Array<{ code?: string | null; nom?: string | null }>) {
      const code = String(row?.code ?? '').trim().toUpperCase()
      const nom = String(row?.nom ?? '').trim()
      if (code && nom) names.set(code, nom)
    }
  } catch (err) {
    console.error('[place-label] lecture departements impossible', String(err))
  }
  return names
}

/** Nom du département ou de la collectivité, code tolérant (« 9 » pour « 09 »). */
export function departementName(code: string | null | undefined, names?: DepartementNames | null): string | null {
  if (!code) return null
  const raw = String(code).trim().toUpperCase()
  if (!raw) return null
  return names?.get(raw) ?? names?.get(raw.padStart(2, '0')) ?? OVERSEAS_NAMES[raw] ?? null
}

/** Code département d'un code postal français, outre-mer compris (97x et 98x). */
export function departementCodeFromPostal(postalCode: string | null | undefined): string | null {
  const cp = (postalCode ?? '').trim()
  if (!/^\d{5}$/.test(cp)) return null
  if (cp.startsWith('97') || cp.startsWith('98')) return cp.slice(0, 3)
  if (cp.startsWith('20')) return Number(cp) <= 20190 ? '2A' : '2B'
  return cp.slice(0, 2)
}

/** Commune lisible : « HENNEBONT » devient « Hennebont », « les Issambres » devient « Les Issambres ». */
export function cityDisplay(city: string | null | undefined): string {
  const c = (city ?? '').replace(/\s+/g, ' ').trim()
  if (!c) return ''
  const letters = c.replace(/[^\p{L}]/gu, '')
  const base = letters.length > 1 && letters === letters.toLocaleUpperCase('fr')
    ? c.toLocaleLowerCase('fr').replace(/(^|[\s'’-])(\p{L})/gu, (_: string, sep: string, ch: string) => sep + ch.toLocaleUpperCase('fr'))
    : c
  return base.charAt(0).toLocaleUpperCase('fr') + base.slice(1)
}

function countryName(country: string): string | null {
  try {
    const name = new Intl.DisplayNames(['fr'], { type: 'region' }).of(country)
    return name && name !== country ? name : null
  } catch {
    return null
  }
}

const includesName = (text: string, name: string) =>
  text.toLocaleLowerCase('fr').includes(name.toLocaleLowerCase('fr'))

export interface PlaceInput {
  city?: string | null
  departementCode?: string | null
  postalCode?: string | null
  country?: string | null
}

/** « Commune, Département ou territoire », chaîne vide quand rien n'est connu. */
export function placeLabel(
  { city, departementCode, postalCode, country }: PlaceInput,
  names?: DepartementNames | null,
): string {
  const c = cityDisplay(city)
  const iso = (country ?? 'FR').trim().toUpperCase() || 'FR'
  const code = departementCode || (iso === 'FR' || iso === 'PF' || iso === 'NC' ? departementCodeFromPostal(postalCode) : null)
  const area = departementName(code, names) ?? (iso !== 'FR' ? countryName(iso) : null)
  if (area && c && includesName(c, area)) return c
  if (c && area) return `${c}, ${area}`
  return c || area || ''
}

/** Distance arrondie à l'entier, 1 km au minimum ; null si inconnue. */
export function roundDistanceKm(km: number | null | undefined): number | null {
  if (km == null || !Number.isFinite(Number(km))) return null
  return Math.max(1, Math.round(Number(km)))
}

/** « à 4 km de vous », ou « Une garde pour partir loin » au-delà de 200 km. */
export function distanceLabel(km: number | null | undefined): string | null {
  const rounded = roundDistanceKm(km)
  if (rounded == null) return null
  if (Number(km) > FAR_PLACE_KM) return 'Une garde pour partir loin'
  return `à ${rounded} km de vous`
}
