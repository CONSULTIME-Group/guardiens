/**
 * Lot GVIL1 (30/12/2026) : textes courts tirés des faits locaux d'un guide de
 * ville (src/data/cityGuideFacts.ts). Un fait absent ne donne aucun texte.
 */
import type { CityFacts, CityPark, ParkStatus } from "@/data/cityGuideFacts";
import { cityAt } from "@/lib/cityGrammar";

export const PARK_FILTERS: { key: ParkStatus; label: string }[] = [
  { key: "libre", label: "Sans laisse" },
  { key: "canin", label: "Avec espace canin" },
  { key: "laisse", label: "En laisse" },
  { key: "ferme", label: "Fermés aux chiens" },
];

/** Règles présentes dans la ville, dans l'ordre d'affichage. */
export function parkFilters(parks: CityPark[]) {
  return PARK_FILTERS.map((f) => ({ ...f, count: parks.filter((p) => p.status === f.key).length })).filter((f) => f.count > 0);
}

/** Itinéraire vers un parc ouvert aux chiens, par son nom et sa ville. */
export function parkRouteUrl(park: CityPark, city: string): string | null {
  if (park.status === "ferme") return null;
  const target = [park.name, park.area, city].filter(Boolean).join(", ");
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target)}`;
}

const fr = (n: number) => String(Math.round(n));

export function seasonLines(season: CityFacts["season"]): { title: string; figures: string; advice: string | null } {
  const { station, km, hotDays, july, august, frostDays } = season;
  const from = `Moyennes relevées de 1991 à 2020 à la station ${station}, à ${km} km de la mairie.`;
  if (hotDays >= 10) {
    return {
      title: "L'été, sortez tôt",
      figures: `${fr(hotDays)} jours par an à 30 degrés ou plus, dont ${fr(july)} en juillet et ${fr(august)} en août. ${from}`,
      advice: "Sortez avant 9 heures, emportez de l'eau et touchez le sol de la main : s'il brûle, attendez le soir.",
    };
  }
  return {
    title: "Le temps qu'il fait",
    figures: `${fr(hotDays)} jours par an à 30 degrés ou plus et ${fr(frostDays)} jours de gel. ${from}`,
    advice: null,
  };
}

/** Vacances scolaires 2027, calendrier du ministère de l'Éducation nationale. */
const BREAKS: Record<CityFacts["zone"], string> = {
  A: "Hiver : du 13 février au 1er mars. Printemps : du 10 au 26 avril.",
  B: "Hiver : du 20 février au 8 mars. Printemps : du 17 avril au 3 mai.",
  C: "Hiver : du 6 au 22 février. Printemps : du 3 au 19 avril.",
};
export const BREAKS_TITLE = "Les départs à prévoir en 2027";
export const BREAKS_UNTIL = "2027-05-03";

export function breaksLine(city: string, zone: CityFacts["zone"], today: string): string | null {
  if (today > BREAKS_UNTIL) return null;
  return `${cityAt(city).replace(/^./, (c) => c.toUpperCase())}, les vacances suivent la zone ${zone}. ${BREAKS[zone]}`;
}

export function vetsLine(city: string, vets: number): string {
  return `L'Insee en compte ${vets} ${cityAt(city)}. Appelez avant de vous déplacer : les adresses sont plus bas.`;
}
