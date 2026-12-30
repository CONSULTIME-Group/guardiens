/**
 * Lot REG2 (30/12/2026) : six rubriques, plus l'aide et le départ. Les
 * adresses d'avant (?section=alerts, data, appearance…) figurent dans des
 * emails déjà envoyés, chez Alma et dans les notifications : elles ouvrent
 * toujours la bonne rubrique, au bon endroit.
 */
export type RubricId =
  | "account" | "security" | "spaces" | "notifications" | "privacy" | "installation" | "help" | "danger";

export const RUBRICS: ReadonlyArray<{ id: RubricId; label: string }> = [
  { id: "account", label: "Mon compte" },
  { id: "security", label: "Identité et sécurité" },
  { id: "spaces", label: "Mes espaces" },
  { id: "notifications", label: "Emails et alertes" },
  { id: "privacy", label: "Confidentialité et données" },
  { id: "installation", label: "Application, affichage et Alma" },
];

export const SIDE_RUBRICS: ReadonlyArray<{ id: RubricId; label: string }> = [
  { id: "help", label: "Aide et contact" },
  { id: "danger", label: "Pause ou suppression du compte" },
];

/** Ancienne rubrique, et le titre de groupe où elle se trouve maintenant. */
export const FORMER_SECTIONS: Readonly<Record<string, { rubric: RubricId; group: string }>> = {
  alerts: { rubric: "notifications", group: "proximite" },
  "owner-pitch": { rubric: "spaces", group: "propositions" },
  emergency: { rubric: "spaces", group: "urgence" },
  billing: { rubric: "spaces", group: "gratuite" },
  data: { rubric: "privacy", group: "donnees" },
  appearance: { rubric: "installation", group: "couleurs" },
  alma: { rubric: "installation", group: "alma" },
};

export function resolveSection(param: string | null): { rubric: RubricId | null; group: string | null } {
  if (!param) return { rubric: null, group: null };
  const former = Object.prototype.hasOwnProperty.call(FORMER_SECTIONS, param) ? FORMER_SECTIONS[param] : undefined;
  if (former) return former;
  const known = [...RUBRICS, ...SIDE_RUBRICS].find((r) => r.id === param);
  return { rubric: known?.id ?? null, group: null };
}

export const rubricLabel = (id: RubricId) => [...RUBRICS, ...SIDE_RUBRICS].find((r) => r.id === id)!.label;
