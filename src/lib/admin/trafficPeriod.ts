/**
 * Lot TRF-6, repris par TRF-7 (22/12/2026) : la période de /admin/traffic,
 * portée par l'adresse (?periode=). Deux fenêtres comparables à celle d'avant,
 * ou tout depuis le premier jour où la source est enregistrée.
 */
import { LEADS_TRACKING_START } from "@/lib/admin/channelLeads";

export const TRAFFIC_PERIODS = [14, 28, "suivi"] as const;
export type TrafficPeriod = (typeof TRAFFIC_PERIODS)[number];
export const TRAFFIC_PERIOD_PARAM = "periode";

/** Les anciens liens restent lus : 7 jours ouvre 14, 30 ouvre 28, 90 ouvre tout le suivi. */
export function trafficPeriodFromParam(param: string | null, fallback: TrafficPeriod = 14): TrafficPeriod {
  if (param === "suivi") return "suivi";
  const n = Number(param);
  if (!param || !Number.isInteger(n) || n <= 0) return fallback;
  return n <= 14 ? 14 : n <= 31 ? 28 : "suivi";
}

/** Nombre de jours de la période : « suivi » compte du 12/11/2026 à aujourd'hui, bornes comprises. */
export function trafficPeriodDays(p: TrafficPeriod, now = new Date()): number {
  if (p !== "suivi") return p;
  const start = Date.parse(`${LEADS_TRACKING_START}T00:00:00+01:00`);
  return Math.max(1, Math.ceil((now.getTime() - start) / 86_400_000));
}

/**
 * Durée exacte de la période, en jours décimaux : « suivi » part du 12/11/2026
 * à minuit, heure de Paris. Sert les fenêtres glissantes (onglet Entonnoir),
 * pour compter les mêmes inscrits que l'onglet Leads.
 */
export function trafficPeriodSpanDays(p: TrafficPeriod, now = new Date()): number {
  if (p !== "suivi") return p;
  const start = Date.parse(`${LEADS_TRACKING_START}T00:00:00+01:00`);
  return Math.max(1 / 24, (now.getTime() - start) / 86_400_000);
}

export function trafficPeriodLabel(p: TrafficPeriod): string {
  return p === "suivi" ? "Depuis le 12 novembre" : `${p} jours`;
}
