/** Lot PER4 : les groupes de sortie dans l'email du mardi. Module pur. */
export interface GroupPlanRow { user_id: string; email: string | null; first_name: string | null; city: string | null; fresh: number | null; groups: unknown }
interface Row { user_id: string; email: string | null; first_name: string | null; city: string | null; radius_km: number | null; nb_nouvelles: number | null; missions: unknown; groups?: unknown; nb_groupes?: number | null }

/** Ajoute ses groupes à chaque membre ; un membre sans coup de main proche entre avec ses seuls groupes. */
export function withGroups<T extends Row>(plan: T[], groups: GroupPlanRow[]): T[] {
  if (groups.length === 0) return plan
  const byId = new Map(groups.map((g) => [g.user_id, g]))
  const known = new Set(plan.map((r) => r.user_id))
  return [
    ...plan.map((r) => { const g = byId.get(r.user_id); return g ? { ...r, groups: g.groups, nb_groupes: g.fresh } : r }),
    ...groups.filter((g) => !known.has(g.user_id)).map((g) => ({ user_id: g.user_id, email: g.email, first_name: g.first_name, city: g.city, radius_km: null, nb_nouvelles: 0, missions: [], groups: g.groups, nb_groupes: g.fresh }) as unknown as T),
  ]
}
/** L'email part avec au moins une nouveauté de la semaine, coup de main ou groupe. */
export const newsOf = (r: { nb_nouvelles?: number | null; nb_groupes?: number | null }): number => Number(r.nb_nouvelles ?? 0) + Number(r.nb_groupes ?? 0)
