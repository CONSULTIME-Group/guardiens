// Lot NUR2 (30/11/2026) : règles de lecture de la page /admin/nurturing.
//
// 1. Une action se mesure sur les emails partis : un clic sur l'email, ou
//    l'objectif de la séquence atteint après lui (publication, candidature,
//    retour sur le site). L'objectif atteint avant tout email ne compte pour
//    aucun email (audit du 30/11/2026 : 108 gardiens sortis à l'étape 1 avant
//    le premier envoi faisaient du « Bienvenue J+1 » le meilleur email).
// 2. Le dénominateur est toujours le nombre d'emails partis.
// 3. Une étape bloquée par le plafond de 48 h écrit une ligne à chaque passage
//    horaire : on compte une fois chaque couple (parcours, étape, motif).

export interface SentLike {
  id: string;
  journey_id: string;
  created_at: string;
  sent: boolean;
  message_id: string | null;
}

export interface JourneyOutcome {
  id: string;
  status: string;
  exit_reason: string | null;
  completed_at: string | null;
}

/** Sortie par objectif : motif « step_{n}_{type} » écrit par evaluate-journeys. */
export function isGoalExit(j: Pick<JourneyOutcome, "status" | "exit_reason">): boolean {
  return j.status === "exited" && typeof j.exit_reason === "string" && /^step_\d+_/.test(j.exit_reason);
}

/**
 * Pour chaque parcours sorti par objectif, l'email crédité est le dernier
 * email parti avant la sortie. Rend l'ensemble des identifiants de ligne
 * d'envoi crédités.
 */
export function creditGoalExits(sent: SentLike[], journeys: JourneyOutcome[]): Set<string> {
  const goal = new Map<string, number>();
  for (const j of journeys) {
    if (!isGoalExit(j) || !j.completed_at) continue;
    goal.set(j.id, new Date(j.completed_at).getTime());
  }
  const best = new Map<string, { id: string; at: number }>();
  for (const s of sent) {
    if (!s.sent) continue;
    const exitAt = goal.get(s.journey_id);
    if (exitAt === undefined) continue;
    const at = new Date(s.created_at).getTime();
    if (at >= exitAt) continue;
    const cur = best.get(s.journey_id);
    if (!cur || at > cur.at) best.set(s.journey_id, { id: s.id, at });
  }
  return new Set(Array.from(best.values()).map((b) => b.id));
}

/** Un email a créé de l'action : clic, ou objectif atteint après lui. */
export function actedOnSend(
  s: SentLike,
  clickedMessageIds: Set<string>,
  credited: Set<string>,
): boolean {
  if (!s.sent) return false;
  if (s.message_id && clickedMessageIds.has(s.message_id)) return true;
  return credited.has(s.id);
}

export interface SkipLike {
  journey_id: string;
  step_order: number;
  sent: boolean;
  reason: string | null;
}

/** Lignes non parties, une seule par (parcours, étape, motif). */
export function distinctNotSent<T extends SkipLike>(rows: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const r of rows) {
    if (r.sent) continue;
    const k = `${r.journey_id}::${r.step_order}::${r.reason ?? ""}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(r);
  }
  return out;
}

export function pct(n: number, d: number): number {
  return d > 0 ? Math.round((n / d) * 1000) / 10 : 0;
}
