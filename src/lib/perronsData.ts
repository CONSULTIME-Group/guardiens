/** Lot PER2 : lectures et gestes des perrons. Client non typé : perrons_page (0287) arrive après les types générés. */
import { supabase } from "@/integrations/supabase/client";
import type { PageRefusal, PerronResult, PerronsPage } from "@/lib/perrons";
import type { OutingActivity, OutingCategory } from "@/lib/outings";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export type PageAnswer = { page: PerronsPage; refusal: null } | { page: null; refusal: PageRefusal };

export async function fetchPerronsPage(town: string | null, activity: OutingActivity | null): Promise<PageAnswer> {
  const { data, error } = await db.rpc("perrons_page", { p_town: town, p_activity: activity });
  if (error || !data) return { page: null, refusal: "error" };
  if (data.ok !== true) return { page: null, refusal: (["off", "town", "activity"].includes(data.reason) ? data.reason : "error") as PageRefusal };
  return { page: data as PerronsPage, refusal: null };
}

async function gesture(name: string, args: Record<string, unknown>): Promise<PerronResult> {
  const { data, error } = await db.rpc(name, args);
  if (error || !data) return { ok: false, reason: "error" };
  return data as PerronResult;
}

export const sayYes = (w: { category: OutingCategory; activity: OutingActivity; month: string; note?: string; destination?: string }) =>
  gesture("perron_say_yes", { p_category: w.category, p_activity: w.activity, p_month: w.month, p_note: w.note?.trim() || null, p_destination: w.destination?.trim() || null });
export const askToJoin = (perron: string, message: string) => gesture("perron_request", { p_perron: perron, p_message: message.trim() });

/** Villes qui ont une page, pour « Changer de ville ». Lues dans le navigateur, à la demande. */
export async function fetchTowns(): Promise<Array<{ slug: string; city: string }>> {
  const { data, error } = await db.from("seo_city_pages").select("slug, city").eq("published", true).order("city", { ascending: true }).limit(500);
  return error ? [] : ((data ?? []) as Array<{ slug: string; city: string }>);
}
