/** Lot IDN1 (23/12/2026) : règles pures de l'écran « Pièces d'identité », ce que l'équipe lit avant de décider. */
import { REVIEW_REASONS, compareIdentityNames, stripTrailingPunctuation, type IdentityReviewReason, type NameCheck } from "../../../supabase/functions/_shared/identity-review.ts";

export interface IdentityCheckRow {
  user_id: string;
  declared_first: string | null; declared_last: string | null;
  read_first: string | null; read_last: string | null; read_usage: string | null;
  document_type: string | null; document_country: string | null; expires_on: string | null;
  is_complete: boolean | null; is_sharp: boolean | null; has_watermark: boolean | null;
  reasons: string[]; notes: string[]; read_at: string | null; checked_at: string;
}
export interface CaseMember { first_name: string | null; last_name: string | null; identity_verification_status: string | null; identity_document_url: string | null; identity_selfie_url: string | null }

const DOCUMENTS: Record<string, string> = { passport: "Passeport", national_id: "Carte d'identité", drivers_license: "Permis de conduire", residence_permit: "Titre de séjour" };
const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

export interface NameRow { label: string; account: string; piece: string; check: NameCheck }
export interface CaseReading { title: string; detail: string; rows: NameRow[]; toCheck: string[]; good: string[] }

const isReason = (r: string): r is IdentityReviewReason => r in REVIEW_REASONS;

const HELP: Partial<Record<IdentityReviewReason, string>> = {
  last_name: "Un nom d'épouse ou d'usage explique souvent cet écart.",
  first_name: "Un diminutif ou un deuxième prénom explique souvent cet écart.",
  name_unread: "Comparez vous-même le nom de la photo et celui du compte.",
  name_missing: "Le membre a envoyé sa pièce sans écrire son nom : demandez-le lui si besoin.",
  unreadable: "Si vous la lisez, validez. Sinon, refusez : le membre reçoit une demande de nouvelle photo.",
  not_identity_document: "Regardez la photo avant de décider.",
  expired: "Une carte d'identité française délivrée à un adulte de 2004 à 2013 reste valable 5 ans de plus.",
};

export function readCase(m: CaseMember, c: IdentityCheckRow | undefined): CaseReading {
  const names = compareIdentityNames({
    declaredFirst: c?.declared_first, declaredLast: c?.declared_last, accountFirst: m.first_name, accountLast: m.last_name,
    readFirst: c?.read_first, readLast: c?.read_last, readUsage: c?.read_usage,
  });
  const none = "Vide";
  const both = (account: string | null | undefined, written: string | null | undefined) => {
    const [a, w] = [account?.trim() ?? "", written?.trim() ?? ""];
    if (a && w && a.toLowerCase() !== w.toLowerCase()) return `${a} (écrit à l'envoi : ${w})`;
    return a || w || none;
  };
  const rows: NameRow[] = [
    { label: "Prénom", account: both(m.first_name, c?.declared_first), piece: c?.read_first || none, check: names.first },
    { label: "Nom", account: both(m.last_name, c?.declared_last), piece: [c?.read_last, c?.read_usage].filter(Boolean).join(", usage ") || none, check: names.last },
  ];
  if (!c?.read_at) {
    return { title: "L'outil n'a pas lu cette pièce", detail: "Comparez vous-même la photo et le compte, puis décidez.", rows, toCheck: [], good: [] };
  }
  const reasons = c.reasons.filter(isReason);
  const [main, ...others] = reasons;
  const lead = main === "last_name" && names.first === "match" ? "Le prénom correspond. " : main === "first_name" && names.last === "match" ? "Le nom correspond. " : "";
  const expiredSince = c.expires_on ? `La pièce est expirée depuis le ${day(c.expires_on)}` : REVIEW_REASONS.expired;
  const say = (r: IdentityReviewReason) => (r === "expired" ? expiredSince : REVIEW_REASONS[r]);
  const doc = c.document_type ? DOCUMENTS[c.document_type] : undefined;
  return {
    title: main ? say(main) : "Rien à signaler",
    detail: main ? `${lead}${HELP[main] ?? "Regardez la photo avant de décider."}` : "L'outil a tout trouvé en ordre.",
    rows,
    toCheck: [...others.map(say), ...c.notes.map(stripTrailingPunctuation)],
    good: [
      doc ? [doc, c.document_country, c.is_complete ? "entière sur la photo" : ""].filter(Boolean).join(", ") : "",
      c.expires_on && !reasons.includes("expired") && !reasons.includes("dates") ? `Valable jusqu'au ${day(c.expires_on)}` : "",
      c.is_sharp && !reasons.includes("unreadable") ? "Photo nette" : "",
      c.has_watermark ? "Filigrane posé par le membre : accepté" : "",
    ].filter(Boolean),
  };
}

/** Une pièce est là : à l'équipe de décider. Sinon, le dossier attend le membre. */
export const hasPiece = (m: CaseMember) => !!m.identity_document_url;

export function queueTitle(pieces: number, incomplete: number): string {
  if (pieces > 0) return `${pieces} pièce${pieces > 1 ? "s" : ""} d'identité à relire`;
  return incomplete > 0 ? `${incomplete} dossier${incomplete > 1 ? "s" : ""} incomplet${incomplete > 1 ? "s" : ""}` : "Rien à relire";
}

/** Sur 30 jours : ce que l'outil a validé seul et ce qu'il a transmis. */
export function monthLine(logs: { result: string; channel?: string | null }[]): string {
  const auto = logs.filter((l) => l.result === "verified" && l.channel !== "team").length;
  const sent = logs.filter((l) => l.result === "needs_review").length;
  if (auto + sent === 0) return "Aucune pièce lue sur les 30 derniers jours.";
  const s = (n: number) => (n > 1 ? "s" : "");
  return `Sur les 30 derniers jours : ${auto} pièce${s(auto)} validée${s(auto)} par l'outil, ${sent === 0 ? "aucune transmise" : `${sent} transmise${s(sent)}`} à l'équipe.`;
}

export const TOOL_RULES: [string, string][] = [
  ["Pièce claire, valable et au même nom", "Validée tout de suite"],
  ["Prénom ou nom différent", "Vous décidez"],
  ["Pièce expirée ou doute sur la photo", "Vous décidez"],
  ["Photo illisible, ou autre chose qu'une pièce", "Vous décidez"],
];

/** Motifs lus par le membre, dans la notification et l'email. */
export const REFUSAL_REASONS = ["Photo floue ou incomplète", "Pièce expirée", "Autre chose qu'une pièce d'identité", "Nom différent de celui du compte", "Selfie différent de la photo de la pièce", "Autre"];

/** Message proposé avant de décider ; aucun nom lu sur la pièce n'y figure. */
export function questionDraft(m: CaseMember, reasons: string[]): { subject: string; body: string } {
  const hello = `Bonjour${m.first_name ? ` ${m.first_name.trim()}` : ""},`;
  const ask = reasons.includes("last_name") || reasons.includes("first_name")
    ? "Merci pour votre pièce d'identité. Le nom inscrit dessus est différent de celui de votre compte : est-ce un nom d'épouse, un nom d'usage ou un diminutif ?"
    : reasons.includes("expired")
      ? "Merci pour votre pièce d'identité. Elle est arrivée à expiration : avez-vous une autre pièce en cours de validité, un passeport ou un permis par exemple ?"
      : "Merci pour votre pièce d'identité. J'ai un peu de mal à la lire : pouvez-vous m'en dire plus, ou envoyer une nouvelle photo de la pièce entière ?";
  return { subject: "Votre pièce d'identité sur Guardiens", body: `${hello}\n\n${ask}\n\nRépondez simplement à cet email et je termine la vérification.` };
}
