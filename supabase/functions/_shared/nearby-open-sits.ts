// Annonces ouvertes montrées à un gardien dans les relances.
//
// Décision du 23/09/2026 (lot N2), qui corrige le lot N1 : la distance ne
// commande plus l'envoi. Une garde à 300 km reste une garde possible, et un
// gardien qui voit une annonce comprend le service. On montre donc les
// 3 annonces ouvertes les plus proches en France, sans plafond de distance et
// sans lire le rayon déclaré du gardien.
//
// Gardien sans coordonnées : on montre les 3 annonces ouvertes les plus
// récentes, sans mention de distance.
//
// Seul le vide total reporte l'étape : zéro annonce ouverte en France.
//
// Annonce ouverte, définition unique :
//   status = published, début dans le futur, candidatures acceptées,
//   ni masquée par le propriétaire (hidden_at) ni par la modération
//   (moderation_hidden_at).
//
// `sits` ne porte pas de coordonnées : on prend celles du propriétaire, comme
// le fait déjà send-nearby-daily-digest.

const SITE_URL = "https://guardiens.fr";

export interface OpenSitRow {
  id: string;
  /** Auteur de l'annonce : jamais montrée à son propre auteur. */
  user_id?: string | null;
  slug?: string | null;
  title?: string | null;
  city?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  created_at?: string | null;
  status?: string | null;
  accepting_applications?: boolean | null;
  hidden_at?: string | null;
  moderation_hidden_at?: string | null;
  owner_latitude?: number | null;
  owner_longitude?: number | null;
  /** Lot REL4 : photo de l'annonce (annonce, sinon logement) et animaux du logement. */
  cover_url?: string | null;
  animals_label?: string | null;
}

export interface NearbySit {
  id: string;
  title: string;
  city: string | null;
  startDate: string | null;
  endDate: string | null;
  /** null quand le gardien n'a pas de coordonnées : aucune distance inventée. */
  distanceKm: number | null;
  url: string;
  /** Lot REL4 : dates brutes, date de dépôt, photo et animaux, pour les cartes d'annonce. */
  startIso?: string | null;
  endIso?: string | null;
  createdAt?: string | null;
  coverUrl?: string | null;
  animals?: string | null;
}

export type NearbySkipReason = "no_coordinates" | "no_open_sit";

export interface NearbySitsResult {
  sits: NearbySit[];
  reason: NearbySkipReason | null;
  /** Distance de l'annonce la plus proche, pour le tri des envois. */
  nearestKm: number | null;
}

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2
    + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180)
      * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export function isOpenSit(row: OpenSitRow, nowIso: string): boolean {
  if (row.status !== "published") return false;
  if (row.accepting_applications === false) return false;
  if (row.hidden_at) return false;
  if (row.moderation_hidden_at) return false;
  if (!row.start_date) return false;
  const today = nowIso.slice(0, 10);
  // Lot A2 (27/09/2026) : une garde longue commencée reste ouverte tant que
  // le cron ne l'a pas expirée. La fin fait foi, le début sert de repli.
  if (row.end_date) return row.end_date >= today;
  return row.start_date > today;
}

const FR_DATE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function frDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : FR_DATE.format(d);
}

function toSit(row: OpenSitRow, distanceKm: number | null): NearbySit {
  return {
    id: row.id,
    title: row.title ?? "Une garde à découvrir",
    city: row.city ?? null,
    startDate: frDate(row.start_date),
    endDate: frDate(row.end_date),
    distanceKm,
    url: `${SITE_URL}/sits/${row.slug || row.id}`,
    startIso: row.start_date ?? null,
    endIso: row.end_date ?? null,
    createdAt: row.created_at ?? null,
    coverUrl: row.cover_url ?? null,
    animals: row.animals_label ?? null,
  };
}

/**
 * Filtre pur, testable sans base : annonces ouvertes du pays, les plus proches
 * d'abord, au plus `limit`. Sans coordonnées côté gardien, les plus récentes.
 */
export function selectNearbyOpenSits(
  rows: OpenSitRow[],
  viewer: { latitude?: number | null; longitude?: number | null; userId?: string | null },
  options: { nowIso?: string; limit?: number } = {},
): NearbySitsResult {
  const nowIso = options.nowIso ?? new Date().toISOString();
  const limit = options.limit ?? 3;

  // Un membre ne se voit jamais proposer sa propre annonce.
  const open = rows.filter((row) =>
    isOpenSit(row, nowIso) && !(viewer.userId && row.user_id === viewer.userId)
  );
  if (open.length === 0) return { sits: [], reason: "no_open_sit", nearestKm: null };

  if (typeof viewer.latitude !== "number" || typeof viewer.longitude !== "number") {
    const recent = [...open]
      .sort((a, b) => String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")))
      .slice(0, limit)
      .map((row) => toSit(row, null));
    return { sits: recent, reason: null, nearestKm: null };
  }

  const here = { lat: viewer.latitude, lng: viewer.longitude };
  const located = open.filter((row) =>
    typeof row.owner_latitude === "number" && typeof row.owner_longitude === "number"
  );

  // Aucune annonce géolocalisée : on montre quand même les plus récentes.
  if (located.length === 0) {
    const recent = [...open]
      .sort((a, b) => String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")))
      .slice(0, limit)
      .map((row) => toSit(row, null));
    return { sits: recent, reason: null, nearestKm: null };
  }

  const matches = located
    .map((row) => ({
      row,
      distance: haversineKm(here, {
        lat: row.owner_latitude as number,
        lng: row.owner_longitude as number,
      }),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map(({ row, distance }) => toSit(row, Math.round(distance)));

  return { sits: matches, reason: null, nearestKm: matches[0].distanceKm };
}

/** Données passées aux templates. Aucune valeur inventée. */
export function nearbySitsTemplateData(sits: NearbySit[]): Record<string, unknown> {
  if (sits.length === 0) return {};
  return { nearbySits: sits, primarySitUrl: sits[0].url };
}

interface MinimalClient {
  from: (table: string) => any;
}

/**
 * Charge une fois les annonces ouvertes du pays, coordonnées propriétaire
 * incluses. Le volume est très faible, un appel par passage suffit et se
 * partage entre tous les destinataires.
 */
export async function fetchOpenSits(supabase: MinimalClient): Promise<OpenSitRow[]> {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from("sits")
    .select(
      "id, user_id, slug, title, city, start_date, end_date, created_at, status, accepting_applications, hidden_at, moderation_hidden_at, cover_photo_url, property_id, profiles:user_id (latitude, longitude)",
    )
    .eq("status", "published")
    .or(`end_date.gte.${today},and(end_date.is.null,start_date.gt.${today})`)
    .limit(500);
  if (error) throw error;
  const rows = (data ?? []) as any[];
  const extras = await fetchSitExtras(supabase, rows);
  return rows.map((row) => {
    const owner = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const extra = row.property_id ? extras.get(row.property_id) : undefined;
    return {
      cover_url: row.cover_photo_url ?? extra?.cover ?? null,
      animals_label: extra?.animals ?? null,
      id: row.id,
      user_id: row.user_id ?? null,
      slug: row.slug,
      title: row.title,
      city: row.city,
      start_date: row.start_date,
      end_date: row.end_date,
      created_at: row.created_at,
      status: row.status,
      accepting_applications: row.accepting_applications,
      hidden_at: row.hidden_at,
      moderation_hidden_at: row.moderation_hidden_at,
      owner_latitude: owner?.latitude ?? null,
      owner_longitude: owner?.longitude ?? null,
    } as OpenSitRow;
  });
}

const SPECIES_FR: Record<string, [string, string]> = {
  dog: ["chien", "chiens"],
  cat: ["chat", "chats"],
  horse: ["cheval", "chevaux"],
  bird: ["oiseau", "oiseaux"],
  rodent: ["rongeur", "rongeurs"],
  fish: ["poisson", "poissons"],
  reptile: ["reptile", "reptiles"],
};

/** « 1 chien, 2 chats ». Les espèces sans nom simple s'ajoutent en « autres animaux ». */
export function animalsLabel(species: Array<string | null | undefined>): string | null {
  const counts = new Map<string, number>();
  let others = 0;
  for (const sp of species) {
    if (!sp) continue;
    if (SPECIES_FR[sp]) counts.set(sp, (counts.get(sp) ?? 0) + 1);
    else others += 1;
  }
  const parts = Object.keys(SPECIES_FR)
    .filter((k) => counts.has(k))
    .map((k) => `${counts.get(k)} ${SPECIES_FR[k][counts.get(k) === 1 ? 0 : 1]}`);
  if (others > 0) parts.push(parts.length > 0 ? "autres animaux" : (others === 1 ? "1 animal" : `${others} animaux`));
  return parts.length > 0 ? parts.join(", ") : null;
}

/**
 * Lot REL4 : photo du logement et animaux, par logement. Lecture facultative,
 * un échec laisse les cartes sans photo ni animaux et n'empêche aucun envoi.
 */
async function fetchSitExtras(
  supabase: MinimalClient,
  rows: Array<{ property_id?: string | null }>,
): Promise<Map<string, { cover: string | null; animals: string | null }>> {
  const out = new Map<string, { cover: string | null; animals: string | null }>();
  const ids = Array.from(new Set(rows.map((r) => r.property_id).filter((v): v is string => !!v)));
  if (ids.length === 0) return out;
  try {
    const [props, pets] = await Promise.all([
      supabase.from("properties").select("id, cover_photo_url, photos").in("id", ids),
      supabase.from("pets").select("property_id, species").in("property_id", ids),
    ]);
    const speciesBy = new Map<string, string[]>();
    for (const pet of ((pets?.data ?? []) as Array<{ property_id: string; species: string | null }>)) {
      const list = speciesBy.get(pet.property_id) ?? [];
      if (pet.species) list.push(pet.species);
      speciesBy.set(pet.property_id, list);
    }
    for (const id of ids) out.set(id, { cover: null, animals: animalsLabel(speciesBy.get(id) ?? []) });
    for (const prop of ((props?.data ?? []) as Array<{ id: string; cover_photo_url: string | null; photos: string[] | null }>)) {
      const cover = prop.cover_photo_url ?? (Array.isArray(prop.photos) ? prop.photos[0] ?? null : null);
      out.set(prop.id, { cover, animals: out.get(prop.id)?.animals ?? null });
    }
  } catch (err) {
    console.warn("[nearby-open-sits] photo et animaux indisponibles", err);
  }
  return out;
}
