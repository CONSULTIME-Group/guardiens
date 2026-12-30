/** Lot PER3 : lectures et gestes du groupe. Client non typé : les fonctions (0295) arrivent après les types générés. */
import { supabase } from "@/integrations/supabase/client";
import type { Idea, Room, RoomMessage } from "@/lib/perronRoom";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
export interface GestureResult { ok: boolean; reason?: string; state?: string; slug?: string; id?: string }

async function gesture(name: string, args: Record<string, unknown>): Promise<GestureResult> {
  const { data, error } = await db.rpc(name, args);
  return error || !data ? { ok: false, reason: "error" } : (data as GestureResult);
}

/** Le groupe, ou « outside » pour qui n'en fait pas (ou plus) partie. */
export async function fetchRoom(slug: string): Promise<Room | "outside"> {
  const { data, error } = await db.rpc("perron_room", { p_slug: slug });
  if (error) throw new Error(error.message);
  return data?.ok === true && data?.inside === true ? (data as Room) : "outside";
}
export async function fetchThread(perron: string, before: string | null = null): Promise<{ messages: RoomMessage[]; more: boolean }> {
  const { data, error } = await db.rpc("perron_thread", { p_perron: perron, p_before: before });
  if (error || data?.ok !== true) throw new Error(error?.message ?? "thread");
  return { messages: (data.messages ?? []) as RoomMessage[], more: data.more === true };
}
export async function fetchIdea(): Promise<Idea> {
  const { data, error } = await db.rpc("perron_idea");
  return error || !data ? { state: "none" } : (data as Idea);
}
export const markSeen = (slug: string) => db.rpc("perron_seen", { p_slug: slug });
export const say = (perron: string, body: string) => gesture("perron_say", { p_perron: perron, p_body: body });
/** Lot PER4 : jours et voix en un envoi. La dernière réponse du groupe fait avancer la sortie. */
export const reply = (perron: string, days: string[], vote: { choice: string | null; meOk: boolean } | null) =>
  gesture("perron_reply", { p_perron: perron, p_days: days, p_vote: vote !== null, p_choice: vote?.choice ?? null, p_me_ok: vote?.meOk ?? true });
export const answerCaptain = (perron: string, take: boolean) => gesture("perron_captain", { p_perron: perron, p_take: take });
export const fixOuting = (perron: string, day: string, time: string, place: string) => gesture("perron_fix", { p_perron: perron, p_day: day, p_time: time, p_place_label: place.trim() });
export const sorry = (perron: string, stay: boolean) => gesture("perron_sorry", { p_perron: perron, p_stay: stay });
export const leaveRoom = (perron: string) => gesture("perron_leave", { p_perron: perron });
export const postpone = (perron: string) => gesture("perron_postpone", { p_perron: perron });
export const declineIdea = (activity: string, month: string) => gesture("perron_decline", { p_activity: activity, p_month: month });

/** Les rappels des groupes par email : lire le réglage, ou le changer. */
export async function groupNews(enabled: boolean | null = null): Promise<boolean | null> {
  const { data, error } = await db.rpc("group_news_set", { p_enabled: enabled });
  return error || typeof data !== "boolean" ? null : data;
}
export async function groupNewsByToken(token: string, enabled: boolean): Promise<boolean> {
  const { data, error } = await db.rpc("group_news_set_by_token", { p_token: token, p_enabled: enabled });
  return !error && data?.ok === true;
}

export async function reportMessage(reporter: string, message: string, reason: string, details: string): Promise<boolean> {
  const { error } = await supabase.from("reports").insert({ reporter_id: reporter, target_type: "perron_message", target_id: message, report_type: "perron_message", reason, details: details.trim().slice(0, 300) || null });
  return !error;
}
export async function reportPerson(reporter: string, person: string, reason: string, details: string): Promise<boolean> {
  const { error } = await supabase.from("reports").insert({ reporter_id: reporter, target_type: "profile", target_id: person, report_type: "profile", reason, details: details.trim().slice(0, 300) || null });
  return !error;
}
