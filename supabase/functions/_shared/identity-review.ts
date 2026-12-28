// Lot Y1 (P4-02, 13/10/2026), puis lot IDN1 (23/12/2026, décision de Jérémie) :
// - une pièce claire, valable et au bon nom est validée tout de suite ;
// - tout le reste passe devant une personne de l'équipe, photo illisible et
//   image sans rapport comprises : aucune pièce n'est refusée automatiquement ;
// - les dates et les noms sont lus par le modèle mais comparés ici, par le code ;
// - au plus un email de refus par membre et par 24 heures.
//
// Module sans Deno : importable par les fonctions Edge et par les tests.

// deno-lint-ignore no-explicit-any
type Client = any;

export const AUTO_APPROVE_THRESHOLD = 0.85;
export const IDENTITY_REJECTION_EMAIL_WINDOW_HOURS = 24;

export const ACCEPTED_DOCUMENTS = ["passport", "national_id", "drivers_license", "residence_permit"] as const;

export const AI_REJECTION_CATEGORIES = ["unreadable", "not_identity_document", "other"] as const;
export type AiRejectionCategory = (typeof AI_REJECTION_CATEGORIES)[number];

export type IdentityOutcomeStatus = "verified" | "needs_review";

/** Pourquoi une personne doit regarder la pièce, dans l'ordre d'affichage. */
export const REVIEW_REASONS = {
  not_identity_document: "Ce n'est peut-être pas une pièce d'identité",
  unreadable: "La photo est difficile à lire",
  last_name: "Le nom est différent",
  first_name: "Le prénom est différent",
  name_unread: "Le nom de la pièce reste à lire",
  name_missing: "Le nom du compte manque",
  expired: "La pièce est expirée",
  dates: "Les dates de la pièce sont à vérifier",
  document_type: "Le type de pièce est à vérifier",
  doubt: "L'outil a un doute sur la pièce",
  low_confidence: "L'outil n'est pas assez sûr de lui",
} as const;
export type IdentityReviewReason = keyof typeof REVIEW_REASONS;

/** Motif court pour le journal : jamais un nom ni un texte libre du modèle. */
export const reviewLabel = (reasons: readonly IdentityReviewReason[]): string => reasons.map((r) => REVIEW_REASONS[r]).join(" · ");

export type DateCheckStatus = "ok" | "unknown" | "issue_after_expiry" | "expired" | "issue_in_future";

export interface DateCheck {
  status: DateCheckStatus;
  issue: string | null;
  expiry: string | null;
  /** Phrase pour l'équipe, calculée par le code. */
  note: string;
}

export interface IdentityOutcome {
  status: IdentityOutcomeStatus;
  reasons: IdentityReviewReason[];
  confidence: number;
  documentType: string | null;
  dateCheck: DateCheck;
  /** Remarques du modèle pour l'équipe, sans aucune affirmation sur les dates. */
  notes: string[];
}

// ── Noms ────────────────────────────────────────────────────────────────────

export interface IdentityNames {
  /** Écrits par le membre au moment de l'envoi. */
  declaredFirst?: string | null;
  declaredLast?: string | null;
  /** Affichés sur le compte. */
  accountFirst?: string | null;
  accountLast?: string | null;
  /** Lus sur la pièce. */
  readFirst?: string | null;
  readLast?: string | null;
  readUsage?: string | null;
}
export type NameCheck = "match" | "different" | "unread" | "missing";

const PARTICLES = new Set(["de", "du", "des", "la", "le", "les", "van", "von", "der", "den", "di", "da", "el", "al", "ben", "nee", "epouse", "ep"]);

/** Mots d'un nom : sans accent, sans casse, traits d'union et apostrophes en espaces, initiales seules écartées. */
export function nameTokens(value: string | null | undefined): string[] {
  return String(value ?? "").replace(/œ/gi, "oe").replace(/æ/gi, "ae").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .split(/[^\p{L}]+/u).filter((t) => t.length > 1);
}

/** Tous les mots du plus court se retrouvent dans l'autre, avec au moins un vrai mot en commun. */
function sameName(a: string[], b: string[]): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.some((t) => !PARTICLES.has(t)) && short.every((t) => long.includes(t));
}

function checkName(given: (string | null | undefined)[], read: (string | null | undefined)[]): NameCheck {
  const mine = given.map(nameTokens).filter((t) => t.length > 0);
  if (mine.length === 0) return "missing";
  const readings = read.map(nameTokens).filter((t) => t.length > 0);
  if (readings.length === 0) return "unread";
  return mine.every((m) => readings.some((r) => sameName(m, r)) || sameName(m, readings.flat())) ? "match" : "different";
}

/** Le nom écrit à l'envoi et celui du compte doivent tous deux correspondre à la pièce. */
export function compareIdentityNames(n: IdentityNames): { first: NameCheck; last: NameCheck } {
  return {
    first: checkName([n.declaredFirst, n.accountFirst], [n.readFirst]),
    last: checkName([n.declaredLast, n.accountLast], [n.readLast, n.readUsage]),
  };
}

/** Retire espaces et ponctuation finale (évite « .. » après concaténation). */
export function stripTrailingPunctuation(text: string | null | undefined): string {
  return String(text ?? "").trim().replace(/[\s.;:,!]+$/u, "");
}

/** Une phrase terminée par un seul point. */
export function asSentence(text: string | null | undefined): string {
  const core = stripTrailingPunctuation(text);
  return core ? `${core}.` : "";
}

const DATE_CLAIM = /(date|[ée]mission|[ée]mis\b|expir|validit|p[ée]rim|d[ée]livr|\b(19|20)\d{2}\b)/iu;

/** Vrai si le texte du modèle porte sur des dates : le code les contrôle seul. */
export function isDateClaim(text: string | null | undefined): boolean {
  return DATE_CLAIM.test(String(text ?? ""));
}

function isRealDate(y: number, m: number, d: number): Date | null {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return date;
}

/** Lit une date de document : AAAA-MM-JJ, JJ/MM/AAAA ou JJ.MM.AAAA. */
export function parseDocumentDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (m) return isRealDate(Number(m[1]), Number(m[2]), Number(m[3]));
  m = /^(\d{2})[/.](\d{2})[/.](\d{4})$/.exec(v);
  if (m) return isRealDate(Number(m[3]), Number(m[2]), Number(m[1]));
  return null;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Contrôle de cohérence des dates, calculé par le code. */
export function checkDocumentDates(issueRaw: unknown, expiryRaw: unknown, now: Date = new Date()): DateCheck {
  const issue = parseDocumentDate(issueRaw);
  const expiry = parseDocumentDate(expiryRaw);
  const issueIso = issue ? iso(issue) : null;
  const expiryIso = expiry ? iso(expiry) : null;
  const today = iso(now);

  if (issue && expiry && issue.getTime() > expiry.getTime()) {
    return {
      status: "issue_after_expiry",
      issue: issueIso,
      expiry: expiryIso,
      note: `Dates lues à vérifier : émission ${issueIso} postérieure à l'expiration ${expiryIso} (contrôle du code)`,
    };
  }
  if (expiry && expiryIso! < today) {
    return {
      status: "expired",
      issue: issueIso,
      expiry: expiryIso,
      note: `Expiration lue au ${expiryIso}, date dépassée (contrôle du code)`,
    };
  }
  if (issue && issueIso! > today) {
    return {
      status: "issue_in_future",
      issue: issueIso,
      expiry: expiryIso,
      note: `Émission lue au ${issueIso}, date à venir (contrôle du code)`,
    };
  }
  if (!issue && !expiry) {
    return { status: "unknown", issue: null, expiry: null, note: "Dates à contrôler à l'oeil, illisibles pour l'IA" };
  }
  const parts = [issueIso ? `émission ${issueIso}` : null, expiryIso ? `expiration ${expiryIso}` : null].filter(Boolean);
  return {
    status: "ok",
    issue: issueIso,
    expiry: expiryIso,
    note: `Dates cohérentes : ${parts.join(", ")} (contrôle du code)`,
  };
}

/** Réponse brute de l'outil verify_document (non typée : vient du modèle). */
export interface AiVerification {
  is_valid?: unknown;
  document_type?: unknown;
  confidence?: unknown;
  red_flags?: unknown;
  rejection_reason?: unknown;
  rejection_category?: unknown;
  issue_date?: unknown;
  expiry_date?: unknown;
  first_names?: unknown;
  last_name?: unknown;
  usage_name?: unknown;
  document_country?: unknown;
  is_complete?: unknown;
  is_sharp?: unknown;
  has_watermark?: unknown;
}

function normalizeCategory(value: unknown): AiRejectionCategory {
  return (AI_REJECTION_CATEGORIES as readonly string[]).includes(String(value))
    ? (value as AiRejectionCategory)
    : "other";
}

/**
 * Décision finale. Le modèle lit, le code décide : validée si tout est clair,
 * sinon relue par une personne. Aucun chemin ne mène à un refus.
 */
export function decideIdentityOutcome(ai: AiVerification | null | undefined, names: IdentityNames, now: Date = new Date()): IdentityOutcome {
  const input = ai ?? {};
  const isValid = input.is_valid === true;
  const confidence = typeof input.confidence === "number" && Number.isFinite(input.confidence)
    ? Math.min(1, Math.max(0, input.confidence))
    : 0;
  const documentType = typeof input.document_type === "string" ? input.document_type : null;
  const category = normalizeCategory(input.rejection_category);
  const dateCheck = checkDocumentDates(input.issue_date, input.expiry_date, now);

  const notes = [input.rejection_reason, ...(Array.isArray(input.red_flags) ? input.red_flags : [])]
    .filter((f): f is string => typeof f === "string")
    .map((f) => stripTrailingPunctuation(f).slice(0, 200))
    .filter((f, i, all) => f.length > 0 && !isDateClaim(f) && all.indexOf(f) === i)
    .slice(0, 6);

  const found = new Set<IdentityReviewReason>();
  const foreign = documentType === "not_a_document" || (!isValid && category === "not_identity_document");
  if (foreign) found.add("not_identity_document");
  else if (!isValid) found.add(category === "unreadable" ? "unreadable" : "doubt");
  else {
    if (!(ACCEPTED_DOCUMENTS as readonly string[]).includes(documentType ?? "")) found.add("document_type");
    if (confidence < AUTO_APPROVE_THRESHOLD) found.add("low_confidence");
  }
  if (dateCheck.status === "expired") found.add("expired");
  else if (dateCheck.status === "issue_after_expiry" || dateCheck.status === "issue_in_future") found.add("dates");

  const { first, last } = compareIdentityNames(names);
  if (last === "different") found.add("last_name");
  if (first === "different") found.add("first_name");
  if (first === "missing" || last === "missing") found.add("name_missing");
  if ((first === "unread" || last === "unread") && !foreign && !found.has("unreadable")) found.add("name_unread");

  const reasons = (Object.keys(REVIEW_REASONS) as IdentityReviewReason[]).filter((r) => found.has(r));
  return { status: reasons.length === 0 ? "verified" : "needs_review", reasons, confidence, documentType, dateCheck, notes };
}

/**
 * Au plus un email de refus d'identité par membre et par 24 heures, refus décidé
 * par l'équipe. Lit email_send_log (sent, pending,
 * deferred). Lecture en échec : créneau pris, comme les relances (lot R1).
 */
export async function identityRejectionEmailAllowed(
  client: Client,
  email: string | null | undefined,
  now: number = Date.now(),
): Promise<boolean> {
  const key = String(email ?? "").trim().toLowerCase();
  if (!key) return false;
  const since = new Date(now - IDENTITY_REJECTION_EMAIL_WINDOW_HOURS * 3600 * 1000).toISOString();
  try {
    const { data, error } = await client
      .from("email_send_log")
      .select("id")
      .eq("recipient_email", key)
      .eq("template_name", "identity-rejected")
      .in("status", ["sent", "pending", "deferred"])
      .gte("created_at", since)
      .limit(1);
    if (error) {
      console.error("[identity-review] email log lookup failed", error.message ?? error);
      return false;
    }
    return !data || data.length === 0;
  } catch (e) {
    console.error("[identity-review] email log lookup failed", e);
    return false;
  }
}
