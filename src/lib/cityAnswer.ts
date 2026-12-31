/**
 * Lot VILLE1 (27/12/2026, maquette « Recherche de ville » du canevas
 * https://claude.ai/artifact/DLFFuT6H8igm4mZMmF6YsV) : ce que la ville répond à
 * un visiteur de l'accueil. Combien de membres, ce qu'ils proposent, ce qu'ils
 * aiment, puis quatre envies à choisir.
 * Lectures déjà ouvertes aux visiteurs : home_members_nearby,
 * home_proximity_counts, public_profiles et public_sitter_profiles.
 * Sous 5 membres à 30 km, le rayon passe à 100 km ; sous 5 encore, aucun
 * nombre n'est affiché : un petit nombre désignerait des personnes.
 */
import { supabase } from "@/integrations/supabase/client";
import { haversineDistance } from "@/lib/geocode";
import { readShown } from "@/lib/visitorReads";
import { ofCity } from "../../supabase/functions/_shared/bro1-copy.ts";

export const NEAR_KM = 30;
export const WIDE_KM = 100;
/** Sous ce nombre de membres, aucun chiffre détaillé. */
export const MIN_MEMBERS = 5;
/** À partir de ce nombre, la ville s'annonce par son nombre ; en dessous, elle « commence ». */
const CROWD = 20;
/** Un compte plus petit laisse la place à une phrase sans nombre. */
const MIN_COUNT = 2;

export interface CityAnswer {
  city: string;
  radius: number;
  members: number;
  sitters: number;
  helpers: number;
  /** Centres d'intérêt les plus partagés, propices à une sortie. */
  interests: { label: string; count: number }[];
}

export type WishKey = "maison" | "aide" | "sortie" | "garder";
export interface Wish { key: WishKey; title: string; text: string; cta: string; to: string }

/** Centres d'intérêt qui se partagent dehors ou autour d'une table. */
const OUTING_INTERESTS: Record<string, string> = {
  "Randonnée": "la randonnée", "Cuisine": "la cuisine", "Vélo": "le vélo", "Jardinage": "le jardinage", "Course à pied": "la course à pied",
  "Photo": "la photo", "Musique": "la musique", "Lecture": "la lecture", "Cinéma": "le cinéma", "Yoga": "le yoga", "Ski": "le ski", "Jeux de société": "les jeux de société",
};

export function topInterests(lists: readonly (readonly string[] | null)[]): CityAnswer["interests"] {
  const counts = new Map<string, number>();
  for (const list of lists) for (const name of new Set(list ?? [])) if (OUTING_INTERESTS[name]) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].filter(([, n]) => n >= MIN_COUNT).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr")).slice(0, 2)
    .map(([name, count]) => ({ label: OUTING_INTERESTS[name], count }));
}

export function answerHeadline(a: CityAnswer): { title: string; text: string; join: string } {
  if (a.members < MIN_MEMBERS) return { title: `Autour ${ofCity(a.city)}, tout commence`, text: "Soyez parmi les premiers membres de votre secteur.", join: "Être parmi les premiers" };
  const radius = `À moins de ${a.radius} km.`;
  if (a.members < CROWD) return { title: `Autour ${ofCity(a.city)}, ça commence avec ${a.members} personnes`, text: `${radius} Vous seriez la ${a.members + 1}e.`, join: `Être la ${a.members + 1}e personne` };
  return { title: `${a.members} personnes autour ${ofCity(a.city)}`, text: `${radius} Voici ce qu'elles proposent et ce qu'elles aiment.`, join: `Rejoindre les ${a.members} membres` };
}

/** Lot VILLE2 : sous « autour de Lyon », le total de toutes les gardes se lisait comme un nombre local. La plus proche d'abord, le total dit comme un total. */
function openSitsWords(a: CityAnswer, { open, nearestKm }: { open: number; nearestKm: number | null }): { title: string; text: string } {
  if (nearestKm === null || nearestKm > a.radius) return { title: `${open} gardes ouvertes en tout`, text: "En France et ailleurs." };
  return { title: nearestKm < 1 ? "Une maison à garder tout près" : `Une maison à garder à ${nearestKm} km`, text: `${open} gardes ouvertes en tout.` };
}

/** Les gardes ouvertes et la distance de la plus proche viennent de la vitrine, pour dire le même chiffre. */
export function cityWishes(a: CityAnswer, sits: { open: number; nearestKm: number | null }): Wish[] {
  const told = a.members >= MIN_MEMBERS;
  const [first, second] = told ? a.interests : [];
  return [
    { key: "maison", title: told && a.sitters >= MIN_COUNT ? `${a.sitters} proposent de garder une maison` : "Faire garder sa maison", text: "Vos animaux gardent leurs habitudes quand vous partez.", cta: "Faire garder ma maison", to: "/sits/create" },
    { key: "aide", title: told && a.helpers >= MIN_COUNT ? `${a.helpers} proposent un coup de main` : "Un coup de main", text: "Arroser les plantes, faire des courses, réparer.", cta: "Demander un coup de main", to: "/petites-missions/creer" },
    { key: "sortie", title: first ? `${first.count} aiment ${first.label}${second ? `, ${second.count} ${second.label}` : ""}` : "Une sortie à plusieurs", text: "Une balade, un marché, une partie de cartes.", cta: "Proposer une sortie", to: "/sorties/proposer" },
    ...(sits.open >= MIN_COUNT ? [{ key: "garder" as const, ...openSitsWords(a, sits), cta: "Voir les maisons à garder", to: `/annonces?ville=${encodeURIComponent(a.city)}` }] : []),
  ];
}

export type OtherWayKey = "garder" | "aide" | "sortie";
/** Au delà, la distance de la garde la plus proche n'aide plus. */
const FAR_KM = 200;
/** Sur une page ville, un compte plus petit décourage : la phrase sans nombre reste. */
const WAY_MIN = 5;

/** Lot VIL4 : lignes de « Vous venez pour autre chose ? » sur les pages villes. Sans nombre tant que rien n'est lu. */
export function otherWayTexts(a: CityAnswer | null, sits: { open: number; nearestKm: number | null }): Record<OtherWayKey, string> {
  const told = a !== null && a.members >= MIN_MEMBERS;
  const [first, second] = told ? a.interests : [];
  const near = sits.nearestKm === null || sits.nearestKm > FAR_KM ? "en France et ailleurs" : sits.nearestKm < 1 ? "dont une tout près" : `la plus proche est à ${sits.nearestKm} km`;
  return {
    garder: sits.open >= MIN_COUNT ? `${sits.open} maisons cherchent un gardien, ${near}.` : "Voir les annonces ouvertes, en France et ailleurs.",
    aide: told && a.helpers >= WAY_MIN ? `${a.helpers} personnes en proposent à moins de ${a.radius} km.` : "Arroser les plantes, faire des courses, réparer.",
    sortie: first && first.count >= WAY_MIN ? `${first.count} personnes aiment ${first.label}${second ? `, ${second.count} ${second.label}` : ""}.` : "Une balade, un marché, une partie de cartes.",
  };
}

type Rpc = (fn: string, args: Record<string, number>) => Promise<{ data: unknown; error: unknown }>;
interface Neighbour { id: string; role: string | null; available_for_help: boolean | null; latitude_approx: number; longitude_approx: number }

async function readNeighbours(lat: number, lng: number, km: number): Promise<Neighbour[]> {
  const dLat = km / 111;
  const dLng = km / (111 * Math.cos((lat * Math.PI) / 180));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any).from("public_profiles").select("id, role, available_for_help, latitude_approx, longitude_approx")
    .gte("latitude_approx", lat - dLat).lte("latitude_approx", lat + dLat).gte("longitude_approx", lng - dLng).lte("longitude_approx", lng + dLng).limit(1000);
  if (error) return [];
  return ((data ?? []) as Neighbour[]).filter((p) => haversineDistance(lat, lng, p.latitude_approx, p.longitude_approx) <= km);
}

async function readInterests(ids: string[]): Promise<CityAnswer["interests"]> {
  const packs: string[][] = [];
  for (let i = 0; i < ids.length; i += 150) packs.push(ids.slice(i, i + 150));
  const reads = await Promise.all(packs.map((pack) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from("public_sitter_profiles").select("interests").in("user_id", pack)));
  return topInterests(reads.flatMap((r) => ((r.error ? [] : r.data) ?? []) as { interests: string[] | null }[]).map((r) => (Array.isArray(r.interests) ? r.interests : null)));
}

/** Lot DATA3 : dans une page, le relais compte et ne rend que les nombres, jamais les membres. */
export const loadCityAnswer = (city: string, lat: number, lng: number): Promise<CityAnswer | null> =>
  readShown("secteur", { city, lat, lng }, () => readCityAnswer(city, lat, lng));

/** Null quand le nombre de membres ne se lit pas : jamais une panne affichée comme un secteur vide. */
export async function readCityAnswer(city: string, lat: number, lng: number): Promise<CityAnswer | null> {
  const rpc: Rpc = (fn, params) => (supabase as unknown as { rpc: Rpc }).rpc(fn, params);
  const args = { p_lat: lat, p_lng: lng };
  const [total, detail, near] = await Promise.all([rpc("home_members_nearby", args), rpc("home_proximity_counts", args), readNeighbours(lat, lng, NEAR_KM).catch(() => [])]);
  const row = (Array.isArray(detail.data) ? detail.data[0] : detail.data) as { gardiens_count?: number; helpers_count?: number } | null;
  const sitters = Number(row?.gardiens_count ?? 0);
  const helpers = Number(row?.helpers_count ?? 0);
  const members = typeof total.data === "number" ? total.data : row ? Math.max(sitters, helpers) : null;
  if (members === null) return null;
  if (members >= MIN_MEMBERS) return { city, radius: NEAR_KM, members, sitters, helpers, interests: await readInterests(near.map((p) => p.id)).catch(() => []) };
  const wide = await readNeighbours(lat, lng, WIDE_KM).catch(() => []);
  if (wide.length < MIN_MEMBERS) return { city, radius: NEAR_KM, members, sitters, helpers, interests: [] };
  return {
    city, radius: WIDE_KM, members: wide.length,
    sitters: wide.filter((p) => p.role === "sitter" || p.role === "both").length,
    helpers: wide.filter((p) => p.available_for_help).length,
    interests: await readInterests(wide.map((p) => p.id)).catch(() => []),
  };
}
