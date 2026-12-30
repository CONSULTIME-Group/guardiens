/**
 * Lot MEN1 : ce qui est en ligne maintenant, coups de main et sorties, pour la page Annonces et le menu.
 * Même règle d'ouverture que les rubriques : un projet ou un besoin passé n'y compte pas, et une détresse
 * personnelle reste entre membres (visibleToPublic).
 */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { applyOpenPublicSitFilter, PUBLIC_OPEN_SITS } from "@/lib/publicOpenSits";
import { isPastDay } from "@/lib/calendarDate";
import { haversineKm } from "@/lib/cityProximity";
import { fetchUpcomingOutings } from "@/lib/outingsData";
import { outingDistanceKm, outingPoint } from "@/lib/outingPlace";
import type { PublicOuting } from "@/lib/outings";
import { visibleToPublic } from "../../supabase/functions/_shared/missionSensitivity.js";

export const NEARBY_KM = 30;

export interface OnlineNeed { id: string; slug: string | null; title: string; description: string | null; city: string | null; category: string | null; date_needed: string | null; end_date: string | null; latitude: number | null; longitude: number | null }
export interface OnlineNow { needs: OnlineNeed[]; outings: PublicOuting[] }

export async function fetchOnlineNow(): Promise<OnlineNow> {
  const [needs, outings] = await Promise.all([
    supabase.from("public_small_missions").select("id, slug, title, description, city, category, date_needed, end_date, latitude, longitude")
      .eq("status", "open").eq("mission_type", "besoin").order("created_at", { ascending: false }),
    fetchUpcomingOutings(),
  ]);
  if (needs.error) throw needs.error;
  return {
    needs: ((needs.data ?? []) as OnlineNeed[]).filter((n) => n.category !== "projet" && !((n.end_date || n.date_needed) && isPastDay((n.end_date || n.date_needed)!))),
    outings: outings.data,
  };
}

export const useOnlineNow = (enabled = true) => useQuery({ queryKey: ["online-now"], queryFn: fetchOnlineNow, enabled, staleTime: 5 * 60 * 1000 });

export type NearbyItem = { kind: "need"; km: number; need: OnlineNeed } | { kind: "outing"; km: number; outing: PublicOuting };

/** Coups de main et sorties à 30 km ou moins, les plus proches d'abord. */
export function nearbyItems(now: OnlineNow | undefined, origin: { lat: number; lng: number } | null, member: boolean, max = 4): NearbyItem[] {
  if (!now || !origin) return [];
  const needs: NearbyItem[] = now.needs.filter((n) => visibleToPublic(n, member) && n.latitude !== null && n.longitude !== null)
    .map((need) => ({ kind: "need", need, km: haversineKm(origin.lat, origin.lng, need.latitude!, need.longitude!) }));
  const outings: NearbyItem[] = now.outings.filter((o) => outingPoint(o) && o.taken < o.capacity)
    .map((outing) => ({ kind: "outing", outing, km: outingDistanceKm(outing, { latitude: origin.lat, longitude: origin.lng }) ?? Infinity }));
  return [...needs, ...outings].filter((i) => i.km <= NEARBY_KM).sort((a, b) => a.km - b.km).slice(0, max);
}

/** « 17 gardes et 5 coups de main en ligne » ; rien tant que le compte est inconnu ou vide. */
export function onlineLine(sits: number | null | undefined, needs: number | null | undefined): string | null {
  const parts = [
    sits ? `${sits} ${sits > 1 ? "gardes" : "garde"}` : null,
    needs ? `${needs} ${needs > 1 ? "coups" : "coup"} de main` : null,
  ].filter(Boolean);
  return parts.length ? `${parts.join(" et ")} en ligne` : null;
}

/** Gardes ouvertes en France, même population que la liste des annonces. */
export async function countOpenSits(): Promise<number | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { count, error } = await applyOpenPublicSitFilter((supabase as any).from(PUBLIC_OPEN_SITS).select("id", { count: "exact", head: true })).eq("country", "FR");
  return error ? null : count;
}
