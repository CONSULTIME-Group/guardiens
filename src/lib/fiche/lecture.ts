/**
 * Lot FP2 : ce que la page d'une personne lit en plus de la fiche actuelle.
 * Une seule lecture, faite par le serveur pour un visiteur (la maison et les animaux
 * arrivaient au clic sur un onglet : ni Google ni un visiteur pressé ne les voyait).
 */
import { supabase } from "@/integrations/supabase/client";
import { readOwnerSits, type OwnerSitRow } from "@/lib/ownerSitsRead";
import { petNameLabel, type HomePet } from "@/lib/fiche/regles";

export type HomePhoto = { id: string; photo_url: string; caption: string | null; shows?: string | null };
export type NextOuting = { slug: string; title: string; starts_at: string; city: string | null; category: string | null };
export type FicheHome = { pets: HomePet[]; photos: HomePhoto[]; sit: OwnerSitRow | null; sitCount: number; outing: NextOuting | null; closedSits: number; around: boolean | null };
export type ReceivedApplication = { id: string; message: string | null; sitId: string; start: string | null; end: string | null; others: number };

export const EMPTY_HOME: FicheHome = { pets: [], photos: [], sit: null, sitCount: 0, outing: null, closedSits: 0, around: null };

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function readFicheHome(id: string, now: Date = new Date()): Promise<FicheHome> {
  const db = supabase as any;
  const [props, gallery, sits, outings, closed, around] = await Promise.all([
    db.from("properties").select("id").eq("user_id", id),
    db.from("owner_gallery").select("id, photo_url, caption, shows, position, created_at").eq("user_id", id).order("position", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false }).limit(12),
    readOwnerSits(id, 0, 0),
    db.from("public_outings").select("slug, title, starts_at, city, category").eq("organizer_id", id).eq("status", "open").gt("starts_at", now.toISOString()).order("starts_at", { ascending: true }).limit(1),
    db.from("public_closed_sits").select("id", { count: "exact", head: true }).eq("user_id", id).in("status", ["archived", "completed"]),
    readAroundLately(id),
  ]);
  // Une lecture en échec lève : la requête réessaie, et le serveur ne garde pas une page incomplète.
  const failed = [props, gallery, sits, outings, closed].find((x) => x?.error);
  if (failed) throw failed.error;
  const properties = (props?.data ?? []) as Array<{ id: string }>;
  let pets: HomePet[] = [];
  if (properties.length > 0) {
    const { data, error } = await db.from("public_pets").select("id, name, species, breed, age, photo_url, character").in("property_id", properties.map((p) => p.id));
    if (error) throw error;
    pets = ((data ?? []) as HomePet[]).map((p) => ({ ...p, name: petNameLabel(p.name) }));
  }
  // Galerie du foyer seulement : les photos posées sur la maison restent, pour un visiteur, celles de l'annonce.
  const photos = ((gallery?.data ?? []) as HomePhoto[]).filter((p) => p.photo_url).map(({ id: pid, photo_url, caption, shows }) => ({ id: pid, photo_url, caption, shows }));
  return {
    pets, photos,
    sit: sits.data[0] ?? null,
    sitCount: sits.count ?? sits.data.length,
    outing: ((outings?.data ?? []) as NextOuting[])[0] ?? null,
    closedSits: closed?.count ?? 0,
    around,
  };
}

/** Candidature en attente de cette personne sur une annonce du lecteur. La base ne rend que les siennes. */
export async function readReceivedApplication(viewerId: string, sitterId: string): Promise<ReceivedApplication | null> {
  const { data, error } = await (supabase as any)
    .from("applications")
    .select("id, message, sit_id, status, created_at, sits!applications_sit_id_fkey!inner(id, user_id, start_date, end_date, status)")
    .eq("sitter_id", sitterId).eq("sits.user_id", viewerId).eq("sits.status", "published")
    .in("status", ["pending", "viewed", "discussing"])
    .order("created_at", { ascending: false }).limit(1);
  if (error) throw error;
  const a = (data ?? [])[0];
  if (!a) return null;
  const { count, error: countError } = await (supabase as any).from("applications").select("id", { count: "exact", head: true }).eq("sit_id", a.sit_id).in("status", ["pending", "viewed", "discussing"]);
  if (countError) throw countError;
  return { id: a.id, message: a.message ?? null, sitId: a.sit_id, start: a.sits?.start_date ?? null, end: a.sits?.end_date ?? null, others: Math.max(0, (count ?? 1) - 1) };
}

/** Venu depuis 60 jours : un oui ou un non, jamais une date. null avant la migration FP2. */
export async function readAroundLately(id: string): Promise<boolean | null> {
  try {
    const { data, error } = await (supabase as any).rpc("member_around_lately", { p_user_id: id });
    return error || typeof data !== "boolean" ? null : data;
  } catch {
    return null;
  }
}

/** Photos d'un gardien qui a choisi de les rendre publiques. Avant la migration FP2, la fonction manque : rien. */
export async function readPublicSitterGallery(id: string): Promise<HomePhoto[]> {
  try {
    const { data, error } = await (supabase as any).rpc("public_sitter_gallery", { p_user_id: id });
    return error || !Array.isArray(data) ? [] : (data as HomePhoto[]);
  } catch {
    return [];
  }
}
