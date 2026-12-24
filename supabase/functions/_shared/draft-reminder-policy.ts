/** Lot BRO1 (24/12/2026) : premier rappel le lendemain matin, second et dernier
 * trois jours après si le départ est dans moins de trois semaines, sept sinon.
 * Une réponse du propriétaire l'emporte : « J'ai trouvé une solution » ferme les
 * rappels, « Mes dates bougent encore » les suspend un mois puis en ouvre un seul.
 * Une intention en file bloque un nouvel envoi ; un échec ne consomme pas de relance.
 * Module pur : lu par send-sit-draft-reminder, nudge-stale-draft,
 * send-transactional-email (contrôle au moment de l'envoi) et l'admin.
 */
export interface DraftReminderLog { status: string; created_at: string; metadata?: Record<string, unknown> | null }

export const DRAFT_REMINDER_MAX = 2;
export const DRAFT_REMINDER_SPACING_MS = 7 * 86400000;
/** Départ proche : le second rappel part plus tôt. */
export const DRAFT_REMINDER_SHORT_SPACING_MS = 3 * 86400000;
export const DRAFT_REMINDER_NEAR_DAYS = 21;
/** La tâche passe à heure fixe : sans cette marge, « 7 jours » en donnait 8. */
export const DRAFT_REMINDER_TOLERANCE_MS = 12 * 3600_000;
export const DRAFT_DATES_HOLD_MS = 30 * 86400000;
export const DRAFT_REMINDER_ACTIVITY_MS = 30 * 86400000;

export type DraftReminderStage = 1 | 2 | 3;
/** Réponse donnée depuis le second rappel (table draft_reminder_replies). */
export interface DraftReply { answer: string; answered_at: string }
export interface DraftReminderContext { startDate?: string | null; reply?: DraftReply | null }

export type DraftReminderStageReason = 'owner_solution' | 'dates_hold' | 'send_in_progress' | 'reminder_cap' | 'reminder_spacing' | 'owner_inactive';
export type DraftReminderSkipReason =
  | 'draft_no_longer_relevant' | 'too_recent' | 'owner_already_published' | 'no_email' | 'suppressed'
  | 'product_emails_off' | 'departure_hold' | 'already_sent_today' | DraftReminderStageReason

/** Libellés lisibles, partagés par la réponse admin et le tableau de bord. */
export const DRAFT_REMINDER_SKIP_LABELS: Record<DraftReminderSkipReason, string> = {
  draft_no_longer_relevant: 'Annonce publiée, retirée, supprimée ou date de début dépassée',
  too_recent: 'Brouillon commencé il y a moins de 6 heures',
  owner_already_published: 'Le propriétaire a déjà publié une annonce',
  no_email: 'Aucune adresse email sur le compte',
  suppressed: 'Adresse en liste de suppression',
  product_emails_off: 'Relances désactivées par le propriétaire',
  departure_hold: 'Départ annoncé plus tard, relance en attente',
  already_sent_today: 'Une relance de brouillon est déjà partie aujourd’hui',
  owner_solution: 'Le propriétaire a trouvé une solution',
  dates_hold: 'Dates encore incertaines, rappel dans un mois',
  send_in_progress: 'Une relance est déjà en file d’envoi',
  reminder_cap: 'Deux relances déjà envoyées',
  reminder_spacing: 'Dernière relance encore récente',
  owner_inactive: 'Propriétaire sans visite depuis 30 jours',
}


/** Dernier état connu de chaque clé d'envoi, dans l'ordre chronologique. */
function latestByKey(logs: DraftReminderLog[]): DraftReminderLog[] {
  // Les logs de report restent dans l'historique après drainage. Seul le
  // dernier état de chaque clé compte, sinon un ancien report bloque à vie.
  const byKey = new Map<string, DraftReminderLog>();
  for (const [index, log] of [...logs].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)).entries()) {
    byKey.set(String(log.metadata?.idempotency_key ?? `legacy-${index}`), log);
  }
  return [...byKey.values()];
}

/** Écart avant le second rappel, selon le départ. */
export function draftReminderSpacingMs(startDate: string | null | undefined, now = Date.now()): number {
  const start = startDate ? Date.parse(`${startDate.slice(0, 10)}T12:00:00Z`) : NaN;
  const near = Number.isFinite(start) && start - now < DRAFT_REMINDER_NEAR_DAYS * 86400000;
  return near ? DRAFT_REMINDER_SHORT_SPACING_MS : DRAFT_REMINDER_SPACING_MS;
}

export function draftReminderStageDecision(logs: DraftReminderLog[], lastSeen: string | null, now = Date.now(), ctx: DraftReminderContext = {}):
  { stage: DraftReminderStage; reason: null } | { stage: null; reason: DraftReminderStageReason } {
  const no = (reason: DraftReminderStageReason) => ({ stage: null, reason });
  const reply = ctx.reply ?? null;
  if (reply?.answer === 'solution') return no('owner_solution');
  if (reply && now - Date.parse(reply.answered_at) < DRAFT_DATES_HOLD_MS) return no('dates_hold');
  const current = latestByKey(logs);
  if (current.some(l => l.status === 'pending' || l.status === 'deferred')) return no('send_in_progress');
  const sent = current.filter(l => l.status === 'sent');
  // Un mois après « Mes dates bougent encore » : le rappel promis, une seule fois.
  if (reply) return sent.some(l => Date.parse(l.created_at) > Date.parse(reply.answered_at)) ? no('reminder_cap') : { stage: 3, reason: null };
  if (!sent.length) return { stage: 1, reason: null };
  if (sent.length >= DRAFT_REMINDER_MAX || sent.some(l => Number(l.metadata?.reminder_stage) >= 2)) return no('reminder_cap');
  const latest = Math.max(...sent.map(l => Date.parse(l.created_at)));
  const activity = lastSeen ? Date.parse(lastSeen) : NaN;
  if (!Number.isFinite(latest) || now - latest < draftReminderSpacingMs(ctx.startDate, now) - DRAFT_REMINDER_TOLERANCE_MS) return no('reminder_spacing');
  if (!Number.isFinite(activity) || now - activity > DRAFT_REMINDER_ACTIVITY_MS) return no('owner_inactive');
  return { stage: 2, reason: null };
}

export function nextDraftReminderStage(logs: DraftReminderLog[], lastSeen: string | null, now = Date.now(), ctx: DraftReminderContext = {}): DraftReminderStage | null {
  return draftReminderStageDecision(logs, lastSeen, now, ctx).stage;
}

/** Clé d'envoi unique par annonce et par rang, quel que soit le chemin (automatique ou admin). */
export function draftReminderKey(sitId: string, stage: DraftReminderStage): string {
  return `sit-draft-reminder-${sitId}${stage === 1 ? '' : `-${stage}`}`;
}

/** Rang lu dans la clé d'envoi. */
export function draftReminderStageOfKey(key: string): DraftReminderStage {
  const m = /^sit-draft-reminder-[0-9a-f-]{36}-([23])$/i.exec(key);
  return m ? (Number(m[1]) as DraftReminderStage) : 1;
}

/** Filtre PostgREST de l'historique d'une annonce, clés anciennes comprises
 * (reports sans sit_id, relances admin « stale-draft-manual-<id>-<horodatage> »). */
export function draftReminderHistoryFilter(sitId: string): string {
  if (!/^[0-9a-f-]{36}$/i.test(sitId)) throw new Error('draft_id_invalid');
  return [
    `metadata->>sit_id.eq.${sitId}`,
    `metadata->>idempotency_key.like.sit-draft-reminder-${sitId}*`,
    `metadata->>idempotency_key.like.stale-draft-manual-${sitId}*`,
  ].join(',');
}

/** Contrôle au moment réel de l'envoi (après un report compris) : la clé en
 * cours est exclue, les autres envois réussis bornent le nombre et l'espacement. */
export function draftReminderSendTimeBlock(logs: DraftReminderLog[], currentKey: string, now = Date.now(), ctx: DraftReminderContext = {}):
  'owner_solution' | 'dates_hold' | 'reminder_cap' | 'reminder_spacing' | null {
  const others = latestByKey(logs).filter(l => l.status === 'sent' && String(l.metadata?.idempotency_key ?? '') !== currentKey);
  const reply = ctx.reply ?? null;
  if (reply?.answer === 'solution') return 'owner_solution';
  if (reply) {
    if (now - Date.parse(reply.answered_at) < DRAFT_DATES_HOLD_MS) return 'dates_hold';
    return others.some(l => Date.parse(l.created_at) > Date.parse(reply.answered_at)) ? 'reminder_cap' : null;
  }
  if (others.length >= DRAFT_REMINDER_MAX) return 'reminder_cap';
  const spacing = draftReminderSpacingMs(ctx.startDate, now) - DRAFT_REMINDER_TOLERANCE_MS;
  if (others.some(l => now - Date.parse(l.created_at) < spacing)) return 'reminder_spacing';
  return null;
}

/** « Mes dates bougent encore » : les anciennes dates ne ferment pas le rappel promis. */
export function draftReminderStillRelevant(sit: { status?: string; published_at?: string | null; unpublished_at?: string | null; start_date?: string | null } | null, today: string, reply: DraftReply | null = null): boolean {
  return Boolean(sit && sit.status === 'draft' && !sit.published_at && !sit.unpublished_at
    && (!sit.start_date || sit.start_date >= today || reply?.answer === 'dates'));
}

// deno-lint-ignore no-explicit-any
export async function loadDraftReply(client: any, sitId: string): Promise<DraftReply | null> {
  const { data, error } = await client.from('draft_reminder_replies').select('answer, answered_at').eq('sit_id', sitId).maybeSingle();
  if (error) throw new Error(`draft_reminder_replies_unavailable: ${error.message}`);
  return data ?? null;
}
