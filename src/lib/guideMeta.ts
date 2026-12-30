import { cityAt } from "@/lib/cityGrammar";
import { bestWalks, formatDistance } from "../../supabase/functions/_shared/guide-places/source.ts";

/** Témoins de la mesure GFMT1 : gabarit d'origine, sans aucun changement avant le 18/01/2027. */
export const GUIDE_WITNESSES: ReadonlySet<string> = new Set([
  "aix-les-bains", "roanne", "echirolles", "carpentras", "romans-sur-isere",
  "saint-chamond", "bourg-en-bresse", "annemasse", "frejus", "begles",
]);

/** Longueur au-delà de laquelle Google coupe une description. */
export const GUIDE_DESCRIPTION_MAX = 155;

interface MetaPlace {
  category: string;
  name: string;
  distance_km?: number | string | null;
  place_kind?: string | null;
}

const km = (p: MetaPlace): number => {
  const d = p.distance_km === null || p.distance_km === undefined || p.distance_km === "" ? NaN : Number(p.distance_km);
  return Number.isFinite(d) ? d : Number.POSITIVE_INFINITY;
};
const nearest = (list: MetaPlace[]) => [...list].sort((a, b) => km(a) - km(b))[0];
const away = (p: MetaPlace) => (Number.isFinite(km(p)) ? ` à ${formatDistance(km(p) * 1000)}` : "");

/**
 * Lot GVIL7 : description Google bâtie sur ce que le guide montre. Chaque morceau vient d'un lieu
 * affiché, la laisse n'est citée que si sa règle est connue, et rien n'affirme l'accueil des chiens.
 */
export function guideMetaDescription(city: string, places: MetaPlace[], hasLeashRule: boolean): string {
  const walks = places.filter((p) => ["dog_park", "general_park", "walk_trail"].includes(p.category));
  const dogPark = nearest(places.filter((p) => p.category === "dog_park"));
  const vet = nearest(places.filter((p) => p.category === "vet"));
  // Même choix que l'introduction du guide : jamais un parc dont la règle est inconnue, ni un nom technique (« path1 »).
  const first = bestWalks(places.filter((p) => Number.isFinite(km(p))).map((p) => ({ category: p.category, name: p.name, place_kind: p.place_kind, distance_km: km(p) })))[0];

  const lead = walks.length > 1 ? `Avec un chien ${cityAt(city)} : ${walks.length} parcs et balades` : `Avec un chien ${cityAt(city)} : les adresses utiles`;
  const parts = [
    first && walks.length > 1 ? ` dont ${first.name}${away(first)}` : null,
    hasLeashRule ? "la règle de laisse" : null,
    dogPark ? `un espace pour chiens${away(dogPark)}` : null,
    vet ? `un vétérinaire${away(vet)}` : null,
  ];
  let text = lead;
  for (const part of parts) {
    if (!part) continue;
    const next = part.startsWith(" ") ? `${text},${part}` : `${text}, ${part}`;
    if (next.length + 1 <= GUIDE_DESCRIPTION_MAX) text = next;
  }
  const end = `${text}. Distances et itinéraires.`;
  return end.length <= GUIDE_DESCRIPTION_MAX ? end : `${text}.`;
}
