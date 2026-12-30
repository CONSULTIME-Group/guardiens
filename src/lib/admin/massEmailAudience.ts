/** Lot OUT3 : « Préparer un envoi ». À qui, d'abord ; rien n'est choisi d'avance. Règles pures. */
import type { MassEmailFilters, Segment } from "@/components/admin/mass-email/filters.types";

export type Audience = "place" | "role" | "wake" | "all" | "preset";
export interface RecentCounts { some: number; three: number }

export const AUDIENCES: { key: Exclude<Audience, "preset">; label: string; hint: string }[] = [
  { key: "place", label: "Un groupe près d'un lieu", hint: "Une ville et une distance." },
  { key: "role", label: "Les gardiens, ou les propriétaires", hint: "Avec ou sans annonce, avec ou sans candidature." },
  { key: "wake", label: "Des membres à réveiller", hint: "Profil incomplet, 30 jours sans visite, aucune candidature." },
  { key: "all", label: "Tous les membres", hint: "Toute la base." },
];

/** Le choix est-il complet ? Un rôle, un lieu ou un groupe se choisit avant tout calcul. */
export function audienceReady(audience: Audience | null, segment: Segment, filters: MassEmailFilters): boolean {
  if (!audience) return false;
  if (audience === "place") return !!filters.near;
  if (audience === "role") return segment !== "tous";
  if (audience === "wake") return segment !== "tous" || Object.values(filters).some((v) => v !== undefined && v !== false);
  return true;
}

const n = (v: number) => v.toLocaleString("fr-FR");
export const peopleText = (count: number): string => (count === 0 ? "Aucune personne ne correspond" : `${n(count)} personne${count > 1 ? "s" : ""}`);

/** Ce qu'elles ont déjà reçu sur 7 jours, tous emails confondus. */
export function recentText(recent: RecentCounts | null, count: number): string {
  if (!recent || count === 0) return "";
  if (recent.some === 0) return "Aucune n'a reçu d'email de Guardiens cette semaine.";
  const three = recent.three > 0 ? `, dont ${n(recent.three)} au moins trois` : "";
  const who = recent.some >= count ? "Toutes ont" : recent.some === 1 ? "1 a" : `${n(recent.some)} ont`;
  return `${who} déjà reçu un email de Guardiens cette semaine${three}.`;
}

/** Ce qui manque pour ouvrir l'envoi, une seule chose à la fois. */
export function missingBeforeSend(x: { ready: boolean; subject: string; body: string; count: number | null; counting: boolean; goal: string | null }): string {
  if (!x.ready) return "Il manque les destinataires.";
  if (!x.subject.trim()) return "Il manque l'objet.";
  if (x.body.trim().length < 20) return "Il manque le message, 20 caractères au moins.";
  if (!x.goal) return "Il manque ce que vous attendez de cet envoi.";
  if (!x.counting && x.count === 0) return "Élargissez les destinataires.";
  return "";
}
