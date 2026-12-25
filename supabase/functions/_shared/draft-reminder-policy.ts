/** Lots BRO1 (24/12/2026) et ALP1 (25/12/2026) : un seul rappel. Il part le lendemain
 * matin, ou le jour que le propriétaire a choisi avec Alma (« Dans deux semaines »,
 * « Mes dates bougent encore »). « J'ai trouvé une solution » ferme les rappels.
 * Une intention en file bloque un nouvel envoi ; un échec ne consomme pas le rappel.
 * Module pur : lu par send-sit-draft-reminder, nudge-stale-draft,
 * send-transactional-email (contrôle au moment de l'envoi) et l'admin.
 */
export interface DraftReminderLog { status: string; created_at: string; metadata?: Record<string, unknown> | null }

/** 1 : le lendemain matin. 3 : le jour choisi. 2 : ancien second rappel, gardé pour lire l'historique. */
export type DraftReminderStage = 1 | 2 | 3;
/** Réponse du propriétaire (table draft_reminder_replies). return_on : jour de Paris où revenir. */
export interface DraftReply { answer: string; answered_at: string; return_on: string | null }
export interface DraftReminderContext { reply?: DraftReply | null }

export type DraftReminderStageReason = 'owner_solution' | 'dates_hold' | 'send_in_progress' | 'reminder_cap';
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
  dates_hold: 'Rappel promis à une date choisie par le propriétaire',
  send_in_progress: 'Une relance est déjà en file d’envoi',
  reminder_cap: 'Rappel déjà envoyé',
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

/** Jour civil de Paris, AAAA-MM-JJ. */
export function parisDay(now = Date.now()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now));
}

/** Le propriétaire a demandé qu'on revienne : cette promesse passe devant les règles de silence ordinaires. */
export const isPromised = (reply: DraftReply | null | undefined): boolean => !!reply?.return_on && reply.answer !== 'solution';

export function draftReminderStageDecision(logs: DraftReminderLog[], now = Date.now(), ctx: DraftReminderContext = {}):
  { stage: 1 | 3; reason: null } | { stage: null; reason: DraftReminderStageReason } {
  const no = (reason: DraftReminderStageReason) => ({ stage: null, reason });
  const reply = ctx.reply ?? null;
  if (reply?.answer === 'solution') return no('owner_solution');
  if (reply?.return_on && parisDay(now) < reply.return_on) return no('dates_hold');
  const current = latestByKey(logs);
  if (current.some(l => l.status === 'pending' || l.status === 'deferred')) return no('send_in_progress');
  const sent = current.filter(l => l.status === 'sent');
  // Le jour choisi : un seul rappel après la réponse.
  if (reply) return sent.some(l => Date.parse(l.created_at) > Date.parse(reply.answered_at)) ? no('reminder_cap') : { stage: 3, reason: null };
  return sent.length ? no('reminder_cap') : { stage: 1, reason: null };
}

/** Clé d'envoi unique par annonce, et par jour choisi, quel que soit le chemin (automatique ou admin). */
export function draftReminderKey(sitId: string, stage: DraftReminderStage, returnOn?: string | null): string {
  if (stage === 1) return `sit-draft-reminder-${sitId}`;
  return `sit-draft-reminder-${sitId}-${stage}${stage === 3 && returnOn ? `-${returnOn.replace(/-/g, '')}` : ''}`;
}

/** Rang lu dans la clé d'envoi. */
export function draftReminderStageOfKey(key: string): DraftReminderStage {
  const m = /^sit-draft-reminder-[0-9a-f-]{36}-([23])(?:-\d{8})?$/i.exec(key);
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

/** Contrôle au moment réel de l'envoi (après un report compris) : la clé en cours est exclue. */
export function draftReminderSendTimeBlock(logs: DraftReminderLog[], currentKey: string, now = Date.now(), ctx: DraftReminderContext = {}):
  'owner_solution' | 'dates_hold' | 'reminder_cap' | null {
  const others = latestByKey(logs).filter(l => l.status === 'sent' && String(l.metadata?.idempotency_key ?? '') !== currentKey);
  const reply = ctx.reply ?? null;
  if (reply?.answer === 'solution') return 'owner_solution';
  if (reply?.return_on && parisDay(now) < reply.return_on) return 'dates_hold';
  const since = reply ? Date.parse(reply.answered_at) : -Infinity;
  return others.some(l => Date.parse(l.created_at) > since) ? 'reminder_cap' : null;
}

/** Une date de retour choisie vaut même si les anciennes dates sont passées, ou si l'annonce avait déjà été en ligne. */
export function draftReminderStillRelevant(sit: { status?: string; published_at?: string | null; unpublished_at?: string | null; start_date?: string | null } | null, today: string, reply: DraftReply | null = null): boolean {
  if (!sit || sit.status !== 'draft') return false;
  if (isPromised(reply)) return true;
  return !sit.published_at && !sit.unpublished_at && (!sit.start_date || sit.start_date >= today);
}

// deno-lint-ignore no-explicit-any
export async function loadDraftReply(client: any, sitId: string): Promise<DraftReply | null> {
  const { data, error } = await client.from('draft_reminder_replies').select('answer, answered_at, return_on').eq('sit_id', sitId).maybeSingle();
  if (error) throw new Error(`draft_reminder_replies_unavailable: ${error.message}`);
  return data ?? null;
}
