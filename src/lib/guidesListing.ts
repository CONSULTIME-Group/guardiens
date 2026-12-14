import { DEPT_NAMES } from "@/lib/departments";
const OVERSEAS_NAMES: Record<string, string> = { "987": "Polynésie française", "988": "Nouvelle-Calédonie", "975": "Saint-Pierre-et-Miquelon", "986": "Wallis-et-Futuna" };
/**
 * Liste des guides locaux (lot GL4, 14/10/2026) : groupes et nombre de lieux
 * affichés, alignés sur la page de chaque guide (src/lib/guidePlaces.ts).
 */
import { countryLabel } from "../../supabase/functions/_shared/guide-places/source.ts";

export interface ListedGuide {
  id: string;
  department?: string | null;
  country?: string | null;
  places_sourced_at?: string | null;
}

/** Groupe : département en France, nom du pays ailleurs, vide sinon. */
export function guideGroupLabel(g: ListedGuide): string {
  const c = (g.country || "FR").toUpperCase();
  if (c !== "FR") return countryLabel(c);
  // Lot LIS13 (14/12/2026) : la base mêle codes (« 06 ») et noms (« Alpes-Maritimes ») ; les deux
  // formaient deux groupes pour le même département. Le code devient le nom.
  const d = (g.department ?? "").trim();
  return /^\d{2,3}$|^2[AB]$/i.test(d) ? DEPT_NAMES[d.toUpperCase()] ?? OVERSEAS_NAMES[d] ?? d : d;
}

/** Lieux affichés par guide : les seuls lieux sourcés pour un guide sourcé ou à l'étranger. */
export function visiblePlaceCounts(
  guides: ListedGuide[],
  places: { city_guide_id: string; source_url: string | null }[],
): Record<string, number> {
  const sourcedOnly = new Set(
    guides.filter((g) => g.places_sourced_at || (g.country && g.country.toUpperCase() !== "FR")).map((g) => g.id),
  );
  const counts: Record<string, number> = {};
  for (const p of places) {
    if (sourcedOnly.has(p.city_guide_id) && !p.source_url) continue;
    counts[p.city_guide_id] = (counts[p.city_guide_id] ?? 0) + 1;
  }
  return counts;
}
