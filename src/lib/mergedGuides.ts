/** Lot GVIL6 (30/12/2026) : adresses de guides créés en double, réunies au guide de la même ville. */
const MERGED_GUIDES: Record<string, { slug: string; city: string }> = {
  "st-etienne": { slug: "saint-etienne", city: "Saint-Étienne" },
};

export function mergedGuide(slug: string | undefined): { slug: string; city: string } | null {
  return slug && Object.hasOwn(MERGED_GUIDES, slug) ? MERGED_GUIDES[slug] : null;
}
