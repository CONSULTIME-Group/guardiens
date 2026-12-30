/** Lot CON1 : la base écrit `animal_breed` (« berger-allemand » ou « berger_allemand »), /conseils lisait `breed`. */
export function tipBreed(filter: Record<string, unknown> | null): { breed: string; species: string } | null {
  const raw = filter?.animal_breed;
  if (typeof raw !== "string" || !raw) return null;
  return { breed: raw.replace(/[-_]+/g, " "), species: typeof filter?.animal_species === "string" ? filter.animal_species : "dog" };
}
