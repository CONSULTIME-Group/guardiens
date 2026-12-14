/**
 * Lot SORT-CH1 (14/12/2026) : qui recevra une sortie ou un chantier, et
 * raccourcis de jour et d'heure du formulaire des sorties.
 *
 * Le compte lit home_members_nearby (membres actifs à 30 km du point arrondi,
 * même règle que la recherche de ville de l'accueil). Le point est celui du
 * profil du membre, qui figure lui-même dans le compte : on le retire.
 */
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const NEARBY_MEMBERS_RADIUS_KM = 30;
/** Sous ce nombre d'autres membres, le formulaire parle d'abord des proches. */
export const NEARBY_DENSE_MIN = 5;

type Rpc = (fn: string, args: Record<string, number>) => Promise<{ data: unknown; error: unknown }>;

export async function fetchNearbyMembersCount(lat: number, lng: number): Promise<number | null> {
  const { data, error } = await (supabase.rpc as unknown as Rpc)("home_members_nearby", { p_lat: lat, p_lng: lng });
  if (error || typeof data !== "number") return null;
  return Math.max(0, data - 1);
}

/** Autres membres à 30 km du point du profil ; null tant que rien n'est lu. */
export function useNearbyMembersCount(lat: number | null | undefined, lng: number | null | undefined): number | null {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    if (typeof lat !== "number" || typeof lng !== "number") return;
    let cancelled = false;
    fetchNearbyMembersCount(lat, lng).then((n) => { if (!cancelled) setCount(n); }, () => {});
    return () => { cancelled = true; };
  }, [lat, lng]);
  return count;
}

export interface NearbyCopy {
  dense: boolean;
  figure: string | null;
  title: string;
  body: string;
  footer: string;
}

const membres = (n: number) => `${n} ${n > 1 ? "membres" : "membre"}`;
const habitent = (n: number) => (n > 1 ? "habitent" : "habite");

/** Textes du bloc « Qui recevra votre sortie », selon le nombre de membres proches. */
export function outingNearbyCopy(count: number, city: string): NearbyCopy {
  const where = city ? `de ${city}` : "de chez vous";
  if (count >= NEARBY_DENSE_MIN) {
    return {
      dense: true,
      figure: membres(count),
      title: `${habitent(count)} à moins de ${NEARBY_MEMBERS_RADIUS_KM} km ${where}.`,
      body: "Ceux qui suivent les sorties la reçoivent dès sa publication. Vous recevez aussi son lien, à envoyer à vos proches : ils prennent leur place gratuitement.",
      footer: `${membres(count)} à moins de ${NEARBY_MEMBERS_RADIUS_KM} km`,
    };
  }
  const near = city ? `près de ${city}` : "près de chez vous";
  const people = count === 0 ? "" : ` : ${membres(count)} ${habitent(count)} à moins de ${NEARBY_MEMBERS_RADIUS_KM} km`;
  return {
    dense: false,
    figure: null,
    title: "Votre sortie peut lancer le mouvement",
    body: `Guardiens démarre ${near}${people}. Dès la publication, vous recevez le lien de votre sortie : envoyez-le à vos proches et voisins, ils prennent leur place gratuitement.`,
    footer: "Vous recevez son lien à partager",
  };
}

/** Textes du bloc « Qui verra votre chantier ». */
export function projetNearbyCopy(count: number): NearbyCopy {
  if (count >= NEARBY_DENSE_MIN) {
    return {
      dense: true,
      figure: membres(count),
      title: `${habitent(count)} à moins de ${NEARBY_MEMBERS_RADIUS_KM} km de chez vous.`,
      body: "Votre chantier leur apparaît dès sa publication, et son lien se partage avec vos proches.",
      footer: "",
    };
  }
  return {
    dense: false,
    figure: null,
    title: "Votre chantier peut lancer le mouvement",
    body: "Guardiens démarre près de chez vous. Dès la publication, vous recevez le lien de votre chantier : envoyez-le à vos proches et voisins, ils créent un compte gratuit pour venir participer.",
    footer: "",
  };
}

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Samedi et dimanche à venir (à partir de demain), au format du champ date. */
export function weekendChips(now: Date = new Date()): Array<{ value: string; label: string }> {
  const out: Array<{ value: string; label: string }> = [];
  for (const [day, name] of [[6, "Samedi"], [0, "Dimanche"]] as const) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    while (d.getDay() !== day) d.setDate(d.getDate() + 1);
    out.push({ value: iso(d), label: `${name} ${d.getDate()}` });
  }
  return out.sort((a, b) => a.value.localeCompare(b.value));
}

export const OUTING_HOUR_CHIPS: ReadonlyArray<{ value: string; label: string }> = [
  { value: "10:00", label: "10 h" },
  { value: "14:00", label: "14 h" },
  { value: "19:00", label: "19 h" },
];
