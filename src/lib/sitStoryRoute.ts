/**
 * Lot DEP4 (16/12/2026) : après une publication, « Racontez la journée »
 * (/sits/:id/raconter) passe avant la suite habituelle, sauf dans le parcours
 * d'arrivée d'un nouveau compte (/arrivee/…), qui garde son enchaînement.
 * Lot BAL2 (22/12/2026) : ce parcours y passe à sa fin (storyThenSit). Avant,
 * trois des quatre membres ayant publié depuis le 16/12 ne l'avaient jamais vue.
 */
export const SIT_STORY_SEGMENT = "raconter";

export function storyTarget(sitId: string | null | undefined, target: string): string {
  if (!sitId || target.startsWith("/arrivee")) return target;
  return `/sits/${encodeURIComponent(sitId)}/${SIT_STORY_SEGMENT}?next=${encodeURIComponent(target)}`;
}

/** Fin de l'arrivée : « Racontez la journée », puis l'annonce. */
export const storyThenSit = (sitId: string): string => storyTarget(sitId, `/sits/${sitId}`);
