import { cityAt } from "@/lib/cityGrammar";
import { formatDistance } from "../../supabase/functions/_shared/guide-places/source.ts";

/** Témoins de la mesure GFMT1 : gabarit d'origine, sans aucun changement avant le 18/01/2027. */
export const GUIDE_WITNESSES: ReadonlySet<string> = new Set([
  "aix-les-bains", "roanne", "echirolles", "carpentras", "romans-sur-isere",
  "saint-chamond", "bourg-en-bresse", "annemasse", "frejus", "begles",
]);

/** Guides regroupés : l'ancienne adresse mène à la bonne, en 301. */
export const GUIDE_MOVED: Readonly<Record<string, string>> = { "st-etienne": "saint-etienne" };

/** Longueur au-delà de laquelle Google coupe une description. */
export const GUIDE_DESCRIPTION_MAX = 155;

interface MetaPlace {
  category: string;
  name: string;
  distance_km?: number | string | null;
}

const km = (p: MetaPlace): number => {
  const d = p.distance_km === null || p.distance_km === undefined || p.distance_km === "" ? NaN : Number(p.distance_km);
  return Number.isFinite(d) ? d : Number.POSITIVE_INFINITY;
};
const nearest = (list: MetaPlace[]) => [...list].sort((a, b) => km(a) - km(b))[0];
const away = (p: MetaPlace) => (Number.isFinite(km(p)) ? ` à ${formatDistance(km(p) * 1000)}` : "");

/**
 * Lot GVIL6 : description Google bâtie sur ce que le guide montre. Chaque morceau vient d'un lieu
 * affiché, la laisse n'est citée que si sa règle est connue, et rien n'affirme l'accueil des chiens.
 */
export function guideMetaDescription(city: string, places: MetaPlace[], hasLeashRule: boolean): string {
  const walks = places.filter((p) => ["dog_park", "general_park", "walk_trail"].includes(p.category));
  const dogPark = nearest(places.filter((p) => p.category === "dog_park"));
  const vet = nearest(places.filter((p) => p.category === "vet"));
  // Un chemin plutôt qu'un parc : la règle d'un parc n'est pas toujours connue. Un nom technique (« path1 ») est écarté.
  const first = nearest(places.filter((p) => p.category === "walk_trail" && /^\p{Lu}/u.test(p.name)));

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
