/**
 * Lot ACC1 : la première candidature et la préparation de la première annonce, depuis l'accueil.
 * Les règles restent en base (annonce ouverte, profil à 30 %, une candidature par garde) et la
 * publication reste celle du formulaire rapide : ces écrans préparent, ils ne contournent rien.
 */
import { supabase } from "@/integrations/supabase/client";
import { calendarDate } from "@/lib/calendarDate";
import { cityAt } from "@/lib/cityGrammar";
import { saveQuietly } from "@/lib/checkedWrite";
import { readVisiblePets } from "@/lib/visiblePets";
import { SPECIES_LABEL_PLURAL } from "../../supabase/functions/_shared/affinity/vocab.ts";
import type { MemberRole } from "@/lib/welcome";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface GardeInfo {
  id: string; ownerId: string; ownerName: string; title: string; city: string; startDate: string | null; endDate: string | null; cover: string | null;
  pets: { name: string; species: string }[]; open: boolean; mine: boolean; applied: boolean;
}
export interface SitterAnswers { free: "oui" | "presque" | null; animals: string[]; comes: "Solo" | "Couple" | "Famille" | null }

export const FR_DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
export function rangeFr(start: string | null, end: string | null): string {
  if (!start || !end) return "";
  const a = calendarDate(start), b = calendarDate(end);
  const same = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  return `du ${same ? a.getDate() : a.toLocaleDateString("fr-FR", FR_DAY)} au ${b.toLocaleDateString("fr-FR", FR_DAY)}`;
}

const listFr = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l[l.length - 1]}` : l[0] ?? "");
const NUM = ["", "", "deux", "trois", "quatre", "cinq", "six"];
/** « vos deux chats », « votre chien », « vos animaux » ; vide sans animal. */
export function petsPhrase(pets: { species: string }[], own: "vos" | "ses"): string {
  if (!pets.length) return "";
  const kinds = [...new Set(pets.map((p) => p.species))];
  const plural = SPECIES_LABEL_PLURAL[kinds[0]];
  if (kinds.length > 1 || !plural || kinds[0] === "nac") return pets.length > 1 ? `${own} animaux` : own === "vos" ? "votre animal" : "son animal";
  if (pets.length === 1) {
    const one: Record<string, string> = { dog: "chien", cat: "chat", bird: "oiseau", rodent: "rongeur", fish: "poisson", reptile: "reptile", horse: "cheval", farm_animal: "animal de ferme" };
    return `${own === "vos" ? "votre" : "son"} ${one[kinds[0]] ?? "animal"}`;
  }
  return `${own} ${NUM[pets.length] ? `${NUM[pets.length]} ` : ""}${plural}`;
}

/** Le mot, fait des seules réponses données. Il se relit et se change avant l'envoi. */
export function applicationWord(g: Pick<GardeInfo, "ownerName" | "startDate" | "endDate" | "pets">, me: { firstName: string; city: string }, a: SitterAnswers): string {
  const range = rangeFr(g.startDate, g.endDate);
  const pets = petsPhrase(g.pets, "vos");
  const intro = [me.firstName ? `je m'appelle ${me.firstName}` : "", me.city ? `je vis ${cityAt(me.city)}` : ""].filter(Boolean).join(" et ");
  const like = pets ? `Votre maison me fait envie, et ${pets} aussi.` : "Votre maison me fait envie.";
  const free = a.free === "oui" ? `Je suis libre ${range || "à vos dates"}, tout du long.` : a.free === "presque" ? `Je suis presque libre ${range || "à vos dates"}, voyons ensemble ce qui vous arrange.` : "";
  const comes = a.comes === "Solo" ? "Je viendrais en solo." : a.comes === "Couple" ? "Nous viendrions en couple." : a.comes === "Famille" ? "Nous viendrions en famille." : "";
  const second = [free, comes].filter(Boolean).join(" ");
  return [g.ownerName ? `Bonjour ${g.ownerName},` : "Bonjour,", `${intro ? `${intro.charAt(0).toUpperCase()}${intro.slice(1)}. ` : ""}${like}`, second, "On s'appelle pour faire connaissance ?", me.firstName].filter(Boolean).join("\n\n");
}

/** La présentation du profil, ouverte seulement si elle est vide : prénom, commune, animaux, façon de venir. */
export function openingBio(me: { firstName: string; city: string }, a: SitterAnswers): string {
  const animals = a.animals.includes("Tous") ? "tous les animaux" : listFr(a.animals.filter((x) => x !== "NAC").map((x) => `des ${x.toLowerCase()}`));
  const comes = a.comes === "Solo" ? ", en solo" : a.comes === "Couple" ? ", en couple" : a.comes === "Famille" ? ", en famille" : "";
  return `Je m'appelle ${me.firstName}, je vis ${cityAt(me.city)}. ${animals ? `J'aime garder ${animals}${comes}` : `J'aime garder des maisons${comes}`}, le temps d'une absence.`;
}

export async function loadGarde(id: string, userId: string): Promise<GardeInfo | null> {
  const [sit, mine] = await Promise.all([
    supabase.from("sits").select("id, user_id, property_id, title, city, start_date, end_date, cover_photo_url, status, accepting_applications").eq("id", id).maybeSingle(),
    supabase.from("applications").select("id, status").eq("sit_id", id).eq("sitter_id", userId).limit(1),
  ]);
  if (sit.error || mine.error) throw sit.error ?? mine.error;
  const s = sit.data as any;
  if (!s) return null;
  const [owner, pets] = await Promise.all([
    supabase.from("public_profiles").select("id, first_name, city").eq("id", s.user_id).maybeSingle(),
    readVisiblePets([s.property_id], "property_id, name, species").catch(() => []),
  ]);
  if (owner.error) throw owner.error;
  const o = (owner.data ?? {}) as any;
  return {
    id: s.id, ownerId: s.user_id, ownerName: (o.first_name ?? "").trim(), title: s.title ?? "", city: s.city || o.city || "", startDate: s.start_date, endDate: s.end_date, cover: s.cover_photo_url,
    pets: pets.map((p: any) => ({ name: p.name ?? "", species: String(p.species ?? "") })), open: s.status === "published" && s.accepting_applications !== false, mine: s.user_id === userId, applied: (mine.data ?? []).length > 0,
  };
}

/** Animaux, façon de venir, présentation vide : ce qu'il faut pour candidater, écrit avant l'envoi. */
export async function saveSitterAnswers(userId: string, role: MemberRole | null, me: { firstName: string; city: string }, a: SitterAnswers): Promise<MemberRole> {
  const { data: prof, error: readError } = await supabase.from("profiles").select("bio").eq("id", userId).maybeSingle();
  if (readError) throw readError;
  const row: Record<string, unknown> = { user_id: userId };
  if (a.animals.length) row.animal_types = a.animals;
  if (a.comes) row.sitter_type = a.comes;
  const { error } = await supabase.from("sitter_profiles").upsert(row as any, { onConflict: "user_id" });
  if (error) throw error;
  const patch: Record<string, unknown> = {};
  if (role === "owner") patch.role = "both";
  if (!((prof as any)?.bio ?? "").trim()) patch.bio = openingBio(me, a);
  if (Object.keys(patch).length) {
    const { error: e } = await supabase.from("profiles").update(patch as any).eq("id", userId);
    if (e) throw e;
  }
  return role === "owner" ? "both" : role ?? "sitter";
}

export type SendOutcome = { ok: true } | { ok: false; reason: "closed" | "already" | "profile" | "failed" };
export function sendOutcomeFor(error: { code?: string; message?: string } | null | undefined): SendOutcome {
  if (!error) return { ok: true };
  const m = String(error.message ?? "");
  if (error.code === "23505") return { ok: false, reason: "already" };
  if (m.includes("SIT_CLOSED")) return { ok: false, reason: "closed" };
  if (m.includes("PROFILE_INCOMPLETE")) return { ok: false, reason: "profile" };
  return { ok: false, reason: "failed" };
}

/** Même envoi que la fenêtre de candidature : la candidature, la conversation, puis le mot dedans. */
export async function sendApplication(userId: string, g: GardeInfo, message: string): Promise<SendOutcome> {
  const text = message.trim();
  const { error } = await supabase.from("applications").insert({ sit_id: g.id, sitter_id: userId, message: text, status: "pending" } as any).select("id").single();
  const out = sendOutcomeFor(error as any);
  if (!out.ok) return out;
  const { data: conv, error: convError } = await supabase.rpc("get_or_create_conversation", { p_other_user_id: g.ownerId, p_context_type: "sit_application", p_sit_id: g.id, p_small_mission_id: null as never });
  if (!convError && conv) await saveQuietly(supabase.from("messages").insert({ conversation_id: conv as string, sender_id: userId, content: text }), "mot-de-candidature-accueil");
  return out;
}

// ── Faire garder sa maison ───────────────────────────────────────────────
export type HomeType = "house" | "apartment" | "farm" | "chalet" | "other";
export const HOME_TYPES: ReadonlyArray<{ value: HomeType; label: string }> = [
  { value: "house", label: "Une maison" }, { value: "apartment", label: "Un appartement" }, { value: "farm", label: "Une ferme" }, { value: "chalet", label: "Un chalet" }, { value: "other", label: "Autre" },
];
export const HOME_PLACES = [
  { value: "city_center", label: "En ville" }, { value: "suburban", label: "Près de la ville" }, { value: "countryside", label: "À la campagne" }, { value: "mountain", label: "À la montagne" }, { value: "seaside", label: "Près de la mer" }, { value: "forest", label: "En forêt" },
] as const;
export const HOME_PETS = [
  { value: "dog", label: "Un chien", ask: "Comment s'appelle votre chien ?" }, { value: "cat", label: "Un chat", ask: "Comment s'appelle votre chat ?" },
  { value: "farm_animal", label: "Des poules", ask: "Leur donnez-vous un nom ?" }, { value: "nac", label: "Autre animal", ask: "Comment s'appelle votre animal ?" },
] as const;
export type HomePet = (typeof HOME_PETS)[number]["value"];

export interface HomeInfo { propertyId: string | null; type: HomeType | null; place: string | null; pets: { species: string; name: string }[] }
export async function loadHome(userId: string): Promise<HomeInfo> {
  const { data, error } = await supabase.from("properties").select("id, type, environment").eq("user_id", userId).order("created_at", { ascending: true }).limit(1);
  if (error) throw error;
  const p = (data ?? [])[0] as any;
  if (!p) return { propertyId: null, type: null, place: null, pets: [] };
  const pets = await supabase.from("pets").select("species, name").eq("property_id", p.id);
  if (pets.error) throw pets.error;
  return { propertyId: p.id, type: p.type, place: p.environment, pets: (pets.data ?? []) as any[] };
}

/** Écrit le logement et ses animaux. Un animal déjà décrit n'est jamais remplacé ni ajouté deux fois. */
export async function saveHome(userId: string, role: MemberRole | null, home: HomeInfo, v: { type: HomeType; place: string | null; pets: { species: HomePet; name: string }[] }): Promise<string> {
  if (role === "sitter") {
    const { error } = await supabase.from("profiles").update({ role: "both" } as any).eq("id", userId);
    if (error) throw error;
  }
  const { error: ownerError } = await supabase.from("owner_profiles").upsert({ user_id: userId } as any, { onConflict: "user_id", ignoreDuplicates: true });
  if (ownerError) throw ownerError;
  let id = home.propertyId;
  if (!id) {
    const { data, error } = await supabase.from("properties").insert({ user_id: userId, type: v.type, environment: v.place } as any).select("id").single();
    if (error) throw error;
    id = (data as any).id as string;
  } else {
    const { error } = await supabase.from("properties").update({ type: v.type, ...(v.place ? { environment: v.place } : {}) } as any).eq("id", id);
    if (error) throw error;
  }
  const fresh = v.pets.filter((p) => !home.pets.some((x) => x.species === p.species));
  if (fresh.length) {
    const { error } = await supabase.from("pets").insert(fresh.map((p) => ({ property_id: id, species: p.species, name: p.name.trim() || HOME_PETS.find((h) => h.value === p.species)!.label.replace(/^Une? |^Des /, "").replace(/^./, (c) => c.toUpperCase()) })) as any);
    if (error) throw error;
  }
  return id!;
}

/** Le formulaire rapide, ouvert sur ces dates : l'annonce y est déjà écrite, il reste à la relire et à la publier. */
export function expressUrl(start: string | null, end: string | null): string {
  const q = new URLSearchParams({ express: "1", source: "signup", via: "accueil" });
  if (start && end) { q.set("debut", start); q.set("fin", end); }
  return `/sits/create?${q.toString()}`;
}
export const datesOk = (start: string, end: string, today: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(start) && /^\d{4}-\d{2}-\d{2}$/.test(end) && start >= today && end > start;
