/**
 * Lot DEP4 (16/12/2026) : après une publication, « Racontez la journée »
 * (/sits/:id/raconter) passe avant la suite habituelle, sauf dans le parcours
 * d'arrivée d'un nouveau compte (/arrivee/…), qui garde son enchaînement.
 */
export const SIT_STORY_SEGMENT = "raconter";

export function storyTarget(sitId: string | null | undefined, target: string): string {
  if (!sitId || target.startsWith("/arrivee")) return target;
  return `/sits/${encodeURIComponent(sitId)}/${SIT_STORY_SEGMENT}?next=${encodeURIComponent(target)}`;
}
