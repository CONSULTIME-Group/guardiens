/**
 * Lot DEP5 (29/12/2026) : qui montrer sur la page département. Un gardien dort
 * chez le propriétaire, son département compte donc moins que son visage et les
 * animaux qu'il accepte. Département d'abord, puis limitrophes, jamais la commune
 * (765 communes sur 912 n'ont qu'un gardien : un prénom y désigne une personne).
 */
export const DEPARTMENT_SITTERS_SHOWN = 6;
/** En dessous, les profils moins remplis du département complètent la section. */
const FLOOR = 3;
/** Les mieux classés tournent chaque semaine, pour que d'autres soient vus. */
const POOL = 24;

export interface DepartmentSitter {
  id: string;
  first_name: string | null;
  avatar_url: string | null;
  departement_code: string | null;
  identity_verified: boolean | null;
}

const ANIMALS: Record<string, string> = { Chiens: "chiens", Chats: "chats", Chevaux: "chevaux", Oiseaux: "oiseaux", "Animaux de ferme": "animaux de ferme" };

/** « Chiens, chats, chevaux » ; vide si rien n'est déclaré. */
export function animalsLabel(types: string[] | null | undefined): string {
  const list = types ?? [];
  if (list.includes("Tous")) return "Tous les animaux";
  const text = Object.keys(ANIMALS).filter((t) => list.includes(t)).slice(0, 3).map((t) => ANIMALS[t]).join(", ");
  return text.charAt(0).toLocaleUpperCase("fr") + text.slice(1);
}

function rotate<T>(rows: T[], turn: number): T[] {
  if (rows.length <= DEPARTMENT_SITTERS_SHOWN) return rows;
  const pool = rows.slice(0, POOL);
  const start = (turn * DEPARTMENT_SITTERS_SHOWN) % pool.length;
  return [...pool.slice(start), ...pool.slice(0, start)];
}

/** Identités vérifiées d'abord ; la rotation joue à l'intérieur de chaque groupe. */
const ranked = <T extends DepartmentSitter>(rows: T[], turn: number): T[] =>
  [...rotate(rows.filter((s) => s.identity_verified), turn), ...rotate(rows.filter((s) => !s.identity_verified), turn)];

/** `animals` vaut null si sa lecture a échoué : la photo et le prénom suffisent alors. */
export function pickDepartmentSitters<T extends DepartmentSitter>(own: T[], near: T[], animals: Map<string, string> | null, turn: number): T[] {
  const complete = (s: T) => !!s.avatar_url && !!s.first_name?.trim() && (animals === null || !!animals.get(s.id));
  const picked = [...ranked(own.filter(complete), turn), ...ranked(near.filter(complete), turn)].slice(0, DEPARTMENT_SITTERS_SHOWN);
  if (picked.length >= FLOOR) return picked;
  return [...picked, ...own.filter((s) => !complete(s))].slice(0, FLOOR);
}
