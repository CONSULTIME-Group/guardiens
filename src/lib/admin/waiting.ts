import type { WaitingLine } from "./pilotage";

/** Lot ADM23 : le geste fait, dit comme le journal d'une ligne. */
export const GESTURE_WORDS: Record<string, string> = {
  owner_written: "Écrit au propriétaire",
  member_written: "Écrit au membre",
  broadcast_sent: "Annonce diffusée",
  candidates_notified: "Candidats prévenus",
  shared: "Annonce partagée",
  email_sent: "Email envoyé",
  email_sent_manual: "Email envoyé",
  resolved_sit_group: "Annonce traitée",
  relance_cp_manquant_sent: "Relance du lieu envoyée",
  dismissed: "Traité",
  snoozed: "Reporté",
};

const TYPE_WORDS: Record<string, string> = {
  pending_application: "Candidature sans réponse",
  no_applications: "Annonce sans candidature",
  stale_draft: "Brouillon en attente",
  owner_sit_unconfirmed: "Garde à confirmer",
};

const dayMonth = (iso: string): string =>
  new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "Europe/Paris" }).format(new Date(iso));

/** « Écrit au propriétaire le 20/12 par vous, retour le 23/12 en cas de silence » : une ligne du journal. */
export function waitingJournal(w: WaitingLine, meId?: string | null): string {
  const gesture = GESTURE_WORDS[w.gesture] ?? "Traité";
  const by = w.admin_id && meId && w.admin_id === meId ? " par vous" : "";
  return `${gesture} le ${dayMonth(w.at)}${by}, retour le ${dayMonth(w.until)} en cas de silence`;
}

export function waitingTitle(w: WaitingLine): string {
  const m = w.metadata ?? {};
  const base = TYPE_WORDS[w.signal_type] ?? "Ligne en attente";
  const who = m.owner_first_name || m.sitter_first_name;
  const where = m.sit_title || m.sit_city;
  return [base, who, where].filter(Boolean).join(" · ");
}
