import { redrawKey, sanitizeUrlSecrets } from "@/lib/errorLogger";
import { networkFingerprintKey } from "@/lib/networkFingerprint";

export interface ErrorRecord {
  id: string;
  user_id: string | null;
  user_email: string | null;
  message: string;
  stack: string | null;
  source: string | null;
  line_no: number | null;
  col_no: number | null;
  url: string | null;
  user_agent: string | null;
  severity: string;
  context: any;
  fingerprint: string;
  occurrences: number;
  first_seen_at: string;
  last_seen_at: string;
  resolved_at: string | null;
  resolved_by: string | null;
  admin_notes: string | null;
  created_at: string;
  /** Lot ERR2 : correction confiée à Claude depuis l'admin. */
  fix_requested_at?: string | null;
  fix_requested_by?: string | null;
  fix_attempted_at?: string | null;
  fix_pr_url?: string | null;
}

/** Lot ERR2 : heure de passage de la tâche planifiée, affichée dans l'admin. */
export const FIX_TASK_SCHEDULE_LABEL = "chaque matin vers 7 h";

export type FixRequestState = "none" | "requested" | "pr_opened" | "attempted";

/**
 * Lot ERR2 : état d'une demande de correction confiée à Claude.
 * requested : en attente du prochain passage ; pr_opened : PR à fusionner ;
 * attempted : passage sans PR (la note dit pourquoi).
 */
export function fixRequestState(row: Pick<ErrorRecord, "fix_requested_at" | "fix_attempted_at" | "fix_pr_url">): FixRequestState {
  if (!row.fix_requested_at) return "none";
  const requested = new Date(row.fix_requested_at).getTime();
  const attempted = row.fix_attempted_at ? new Date(row.fix_attempted_at).getTime() : null;
  if (attempted === null || attempted < requested) return "requested";
  return row.fix_pr_url ? "pr_opened" : "attempted";
}

/** Lot ERR2 : incident que l'on peut confier (ni refus attendu, ni hors du site, ni déjà en attente). */
export function canRequestFix(row: { resolved_at: string | null; refusalReason?: string | null; hostingReason?: string | null } & Pick<ErrorRecord, "fix_requested_at" | "fix_attempted_at" | "fix_pr_url">): boolean {
  return !row.resolved_at && !row.refusalReason && !row.hostingReason && fixRequestState(row) !== "requested";
}

/** Lot ERR2 : lien de PR affichable (GitHub du dépôt seulement). */
export function safePrUrl(url: string | null | undefined): string | null {
  return typeof url === "string" && /^https:\/\/github\.com\/CONSULTIME-Group\/guardiens\/pull\/\d+$/.test(url) ? url : null;
}

export function safeLogText(text: string): string {
  return (sanitizeUrlSecrets(text) ?? "")
    .replace(/([?&#](?:password|authorization|api_key|client_secret|secret|[\w]*token))=[^&#\s]*/gi, "$1=[redacted]")
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [redacted]");
}

export function maskLogValue(value: unknown): unknown {
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      if (parsed && typeof parsed === "object") return JSON.stringify(maskLogValue(parsed));
    } catch { /* Non-JSON historical text. */ }
    return safeLogText(value);
  }
  if (Array.isArray(value)) return value.map(maskLogValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => {
      const sqlCode = key === "pg_code" || (key === "code" && typeof item === "string" && /^(?:[0-9]{2}[A-Z0-9]{3}|P[0-9]{4})$/.test(item));
      const secret = !sqlCode && /token|password|authorization|secret|api[_-]?key|^(?:code|oauth[_-]?code)$/i.test(key);
      return [safeLogText(key), secret ? "[redacted]" : maskLogValue(item)];
    }));
  }
  return value;
}

export function expectedRefusal(row: Pick<ErrorRecord, "context" | "url">): string | null {
  const ctx = row.context ?? {};
  let body: any = {};
  try { body = typeof ctx.response_body === "string" ? JSON.parse(ctx.response_body) : ctx.response_body ?? {}; } catch { /* Missing proof remains an incident. */ }
  if ((ctx.pg_code ?? body?.code) === "P0001" && (ctx.pg_hint ?? body?.hint) === "duplicate_small_mission") {
    return "Publication refusée : un coup de main identique existe déjà.";
  }
  const url = typeof ctx.url === "string" ? ctx.url : row.url ?? "";
  if (ctx.status === 410 && /\/send-owner-activation-campaign(?:[?#]|$)/.test(url) && body?.retired === true) {
    return "Cette campagne d'activation a été retirée.";
  }
  return null;
}

/**
 * Lot ERR1 : dossier né hors du code du site (mesure d'audience de
 * l'hébergeur). Le site ne l'enregistre plus depuis le lot ERR1 ; les
 * dossiers anciens s'affichent comme tels.
 */
export function hostingNoise(row: Pick<ErrorRecord, "context" | "message">): string | null {
  const ctx = row.context ?? {};
  const url = typeof ctx.url === "string" ? ctx.url : row.message ?? "";
  if (/\/__l5e\//.test(url)) return "Mesure d'audience de l'hébergeur, hors du code du site. Rien à corriger.";
  return null;
}

/**
 * Lot ERR1 : famille d'un dossier, stable d'une mise en ligne à l'autre
 * (réseau : méthode, chemin, statut ; application : message sans nom de
 * fichier compilé). Sert à repérer une récidive après résolution.
 */
export function errorFamilyKey(row: Pick<ErrorRecord, "context" | "message" | "source"> & { url?: string | null }): string {
  const ctx = row.context ?? {};
  if (row.source === "NetworkErrorMonitor" && typeof ctx.status === "number" && typeof ctx.url === "string") {
    return networkFingerprintKey(typeof ctx.method === "string" ? ctx.method : "GET", ctx.url, ctx.status);
  }
  // Lot DIFF1 : un réaffichage n'est une récidive que sur la même famille de pages, avec la même cause.
  const redraw = redrawKey(row.message ?? "", typeof ctx.cause === "string" ? ctx.cause : null, typeof ctx.pathname === "string" ? ctx.pathname : (row.url ?? "").replace(/^https?:\/\/[^/]+/, "").replace(/[?#].*$/, ""));
  if (redraw) return redraw;
  return `app|${(row.message ?? "").replace(/-[A-Za-z0-9_-]{8}\.js/g, ".js").trim()}`;
}

export function presentError(row: ErrorRecord) {
  const safe = maskLogValue(row) as ErrorRecord;
  let safeHref: string | null = null;
  if (row.url && safe.url === row.url && !/\[redacted\]/i.test(safe.url)) {
    try { const url = new URL(row.url); if (/^https?:$/.test(url.protocol) && !url.username && !url.password) safeHref = safe.url; } catch { /* Text only. */ }
  }
  return { ...safe, safeHref, refusalReason: expectedRefusal(row), hostingReason: hostingNoise(safe), familyKey: errorFamilyKey(safe) };
}

export type PriorResolution = { resolved_at: string; admin_notes: string | null };

/**
 * Lot ERR1 : pour chaque dossier non résolu, la dernière résolution d'un
 * dossier de la même famille, vue avant sa première occurrence (récidive).
 */
export function priorResolutions(rows: Array<{ id: string; familyKey: string; resolved_at: string | null; admin_notes: string | null; first_seen_at: string }>): Map<string, PriorResolution> {
  const resolvedByFamily = new Map<string, PriorResolution[]>();
  for (const r of rows) {
    if (!r.resolved_at) continue;
    const list = resolvedByFamily.get(r.familyKey) ?? [];
    list.push({ resolved_at: r.resolved_at, admin_notes: r.admin_notes });
    resolvedByFamily.set(r.familyKey, list);
  }
  const out = new Map<string, PriorResolution>();
  for (const r of rows) {
    if (r.resolved_at) continue;
    const firstSeen = new Date(r.first_seen_at).getTime();
    const prior = (resolvedByFamily.get(r.familyKey) ?? [])
      .filter(p => new Date(p.resolved_at).getTime() <= firstSeen)
      .sort((a, b) => b.resolved_at.localeCompare(a.resolved_at))[0];
    if (prior) out.set(r.id, prior);
  }
  return out;
}

export type PresentedError = ReturnType<typeof presentError>;
