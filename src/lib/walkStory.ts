/** Lot PUBL3 : une balade se raconte en trois moments, réunis dans le texte unique de la balade (la base retire les retours à la ligne). */
export interface WalkMoments { leave: string; pause: string; back: string }
export const EMPTY_MOMENTS: WalkMoments = { leave: "", pause: "", back: "" };
export const WALK_MOMENTS: ReadonlyArray<{ key: keyof WalkMoments; label: string; hint?: string; example: string }> = [
  { key: "leave", label: "On part", example: "On longe l'eau, les canards suivent un moment." },
  { key: "pause", label: "On s'arrête", hint: "là où vous vous arrêtez toujours", example: "Au dernier banc. Tout le lac est là, on se tait un peu." },
  { key: "back", label: "On rentre", example: "Par la fontaine, où le chien boit toujours deux fois." },
];
const end = (s: string) => (/[.!?…]$/.test(s) ? s : `${s}.`);

export const composeWalkBody = (m: WalkMoments): string =>
  WALK_MOMENTS.filter((x) => m[x.key].trim()).map((x) => `${x.label} : ${end(m[x.key].trim().replace(/\s+/g, " "))}`).join(" ");

/** Une balade à reprendre retrouve ses trois moments ; un texte écrit d'un seul tenant revient en entier dans le premier. */
export function readWalkMoments(body: string): WalkMoments {
  const m = /^On part : ([\s\S]+?)\s+On s'arrête : ([\s\S]+?)\s+On rentre : ([\s\S]+)$/.exec(body.trim());
  return m ? { leave: m[1], pause: m[2], back: m[3] } : { ...EMPTY_MOMENTS, leave: body.trim() };
}
/** Aucun moment vide, sauf quand le texte d'avant tient en un seul champ. */
export const momentsReady = (m: WalkMoments, single: boolean): boolean => (single ? !!m.leave.trim() : WALK_MOMENTS.every((x) => m[x.key].trim().length > 0));
