/**
 * Lot ACC1 : lectures et écritures du nouvel accueil. Chaque réponse porte sa date (answered_at),
 * pour qu'une réponse choisie ne se confonde plus avec une valeur par défaut.
 */
import { supabase } from "@/integrations/supabase/client";
import { fetchMyOwnerProfile, fetchMyProfile, fetchMySitterProfile, invalidateMyOnboardingStatus, invalidateMyProfile, patchMyProfileCache } from "@/lib/myProfile";
import { buildP1Writes } from "@/lib/arrivalPlace";
import { cleanTasteAnswers, firstOutingTaste, tasteReach, type TasteAnswers } from "@/lib/tastes";
import { canSetRole, cleanDistance, cleanDreamPlace, cleanTravelMode, cleanWishes, intentForWishes, roleForWishes, shownNeighbours, type DreamPlace, type MemberRole, type TravelMode, type WelcomeWish } from "@/lib/welcome";

export type HomeWhenAway = "vide" | "quelquun" | "depend";
export interface WelcomeAnswers {
  wishes: WelcomeWish[]; travelMode: TravelMode | null; outingKm: number | null; dreamPlace: DreamPlace | null; tastes: TasteAnswers;
  homeWhenAway: HomeWhenAway | null; proposals: boolean; answeredAt: Record<string, string>; finishedAt: string | null;
}
export interface WelcomeState extends WelcomeAnswers {
  firstName: string; city: string; postalCode: string; country: string; avatarUrl: string | null;
  role: MemberRole | null; interests: string[]; seen: boolean;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const table = () => (supabase.from as any)("member_welcome");

export const EMPTY_ANSWERS: WelcomeAnswers = { wishes: [], travelMode: null, outingKm: null, dreamPlace: null, tastes: {}, homeWhenAway: null, proposals: true, answeredAt: {}, finishedAt: null };

export function readAnswers(row: any): WelcomeAnswers {
  if (!row) return { ...EMPTY_ANSWERS };
  return {
    wishes: cleanWishes(row.wishes), travelMode: cleanTravelMode(row.travel_mode), outingKm: cleanDistance(row.outing_km), dreamPlace: cleanDreamPlace(row.dream_place),
    tastes: cleanTasteAnswers(row.tastes), homeWhenAway: ["vide", "quelquun", "depend"].includes(row.home_when_away) ? row.home_when_away : null,
    proposals: row.proposals !== false, answeredAt: row.answered_at && typeof row.answered_at === "object" ? row.answered_at : {}, finishedAt: row.finished_at ?? null,
  };
}

export async function loadWelcome(userId: string): Promise<WelcomeState> {
  const [p, s, o, w, auth] = await Promise.all([
    fetchMyProfile(userId, { fresh: true }), fetchMySitterProfile(userId, { fresh: true }), fetchMyOwnerProfile(userId, { fresh: true }),
    table().select("*").eq("user_id", userId).maybeSingle(), supabase.auth.getUser(),
  ]);
  // Une panne ne s'affiche jamais comme un formulaire vide (AGENTS, partie 5).
  const failed = (p as any).error ?? (s as any).error ?? (o as any).error ?? w.error;
  if (failed || !p.data) throw failed ?? new Error("profil introuvable");
  const prof = p.data as any;
  const meta = (auth?.data?.user?.user_metadata ?? {}) as Record<string, string | undefined>;
  const metaName = meta.given_name || meta.first_name || (meta.full_name || meta.name || "").split(" ")[0] || "";
  const interests = [...new Set([...(((s.data as any)?.interests ?? []) as string[]), ...(((o.data as any)?.interests ?? []) as string[])])];
  return {
    ...readAnswers(w.data), firstName: prof.first_name || metaName, city: prof.city || "", postalCode: prof.postal_code || "", country: prof.country || "FR",
    avatarUrl: prof.avatar_url ?? null, role: prof.role ?? null, interests, seen: !!prof.arrival_welcome_seen_at,
  };
}

type AnswerKey = "wishes" | "travel_mode" | "outing_km" | "dream_place" | "tastes" | "home_when_away" | "proposals" | "interests";
/** Écrit une ou plusieurs réponses et leur date. Rend la nouvelle table des dates. */
export async function saveAnswers(userId: string, current: Record<string, string>, patch: Partial<Record<AnswerKey | "finished_at", unknown>>, extraKeys: AnswerKey[] = []) {
  const now = new Date().toISOString();
  const answered = { ...current };
  for (const k of [...Object.keys(patch), ...extraKeys]) if (k !== "finished_at") answered[k] = now;
  const { error } = await table().upsert({ user_id: userId, ...patch, answered_at: answered, updated_at: now }, { onConflict: "user_id" });
  if (error) throw error;
  return answered;
}

/** Premier écran passé : l'accueil ne se représente plus. */
export async function markWelcomeSeen(userId: string): Promise<void> {
  const patch = { arrival_welcome_seen_at: new Date().toISOString() };
  const { error } = await supabase.from("profiles").update(patch as any).eq("id", userId);
  if (error) throw error;
  patchMyProfileCache(userId, patch);
}

/** Les envies fixent le rôle d'un compte neuf ; un compte qui a déjà une annonce ou une candidature garde le sien. */
export async function saveWishes(userId: string, role: MemberRole | null, wishes: WelcomeWish[], answered: Record<string, string>) {
  const [sits, apps] = await Promise.all([
    supabase.from("sits").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("sitter_id", userId),
  ]);
  if (sits.error || apps.error) throw sits.error ?? apps.error;
  const patch: Record<string, unknown> = { arrival_intent: intentForWishes(wishes) };
  const nextRole = roleForWishes(wishes);
  const free = canSetRole({ sits: sits.count ?? 0, applications: apps.count ?? 0 });
  if (free && nextRole !== role) patch.role = nextRole;
  const finalRole = (patch.role as MemberRole | undefined) ?? role ?? nextRole;
  // Les fiches du rôle existent avant que l'on écrive dedans.
  const rows: PromiseLike<{ error: unknown }>[] = [];
  if (finalRole !== "owner") rows.push(supabase.from("sitter_profiles").upsert({ user_id: userId } as any, { onConflict: "user_id", ignoreDuplicates: true }));
  if (finalRole !== "sitter") rows.push(supabase.from("owner_profiles").upsert({ user_id: userId } as any, { onConflict: "user_id", ignoreDuplicates: true }));
  for (const r of await Promise.all(rows)) if (r.error) throw r.error;
  const { error } = await supabase.from("profiles").update(patch as any).eq("id", userId);
  if (error) throw error;
  patchMyProfileCache(userId, patch);
  await invalidateMyOnboardingStatus(userId);
  return { role: finalRole, answered: await saveAnswers(userId, answered, { wishes }) };
}

/** Les goûts vivent sur la fiche du rôle, là où l'affinité et la fiche publique les lisent déjà. */
export async function saveInterests(userId: string, role: MemberRole | null, interests: string[], answered: Record<string, string>) {
  const writes: PromiseLike<{ error: unknown }>[] = [];
  if (role !== "owner") writes.push(supabase.from("sitter_profiles").upsert({ user_id: userId, interests } as any, { onConflict: "user_id" }));
  if (role !== "sitter") writes.push(supabase.from("owner_profiles").upsert({ user_id: userId, interests } as any, { onConflict: "user_id" }));
  for (const r of await Promise.all(writes)) if (r.error) throw r.error;
  invalidateMyProfile(userId, "my-sitter-profile");
  invalidateMyProfile(userId, "my-owner-profile");
  return saveAnswers(userId, answered, {}, ["interests"]);
}

export interface WhoAndWhere { firstName: string; city: string; postalCode: string; country: string; travelMode: TravelMode | null; outingKm: number | null; dreamPlace: DreamPlace | null }
export async function saveWho(userId: string, role: MemberRole | null, v: WhoAndWhere, answered: Record<string, string>) {
  const { profile } = buildP1Writes({ userId, firstName: v.firstName, postalCode: v.postalCode, city: v.city, country: v.country, type: "", hasProperty: true });
  const { error } = await supabase.from("profiles").update(profile as any).eq("id", userId);
  if (error) throw error;
  // « En voiture » vaut véhicule déclaré ; les autres réponses ne disent pas que la personne n'en a pas.
  if (v.travelMode === "voiture" && role !== "owner") {
    const { error: e } = await supabase.from("sitter_profiles").upsert({ user_id: userId, has_vehicle: true } as any, { onConflict: "user_id" });
    if (e) throw e;
  }
  await invalidateMyOnboardingStatus(userId);
  const patch: Partial<Record<AnswerKey, unknown>> = {};
  if (v.travelMode || answered.travel_mode) patch.travel_mode = v.travelMode;
  if (v.outingKm) patch.outing_km = v.outingKm;
  // Une région retirée s'efface aussi de la fiche.
  if (v.dreamPlace || answered.dream_place) patch.dream_place = v.dreamPlace;
  return Object.keys(patch).length ? saveAnswers(userId, answered, patch) : answered;
}

/** Combien de membres aiment la même chose à 30 km ; null sous dix, ou si la lecture échoue. */
export async function membersSharing(taste: string): Promise<number | null> {
  const { data, error } = await (supabase.rpc as any)("members_sharing_taste", { p_tastes: tasteReach(taste).slice(0, 12), p_km: 30 });
  return error ? null : shownNeighbours(data as number | null);
}

/** Le goût à mettre en avant sur l'accueil membre ; rien si la personne a coupé les propositions. */
export async function loadTasteIdea(userId: string): Promise<{ name: string; count: number | null } | null> {
  const [s, o, w] = await Promise.all([fetchMySitterProfile(userId), fetchMyOwnerProfile(userId), table().select("proposals").eq("user_id", userId).maybeSingle()]);
  if (w.error || w.data?.proposals === false) return null;
  const interests = [...(((s.data as any)?.interests ?? []) as string[]), ...(((o.data as any)?.interests ?? []) as string[])];
  const name = firstOutingTaste(interests);
  return name ? { name, count: await membersSharing(name) } : null;
}
