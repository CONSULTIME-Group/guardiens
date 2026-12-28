/**
 * Lot ANN9 (26/12/2026, maquette https://claude.ai/artifact/3stLq9EeecbLXcxQtN1B7m
 * validée par Jérémie) : « Retirer, propriétaire sans réponse ».
 *
 * L'annonce repasse en brouillon avec un motif réservé à l'équipe. Les
 * candidatures restent en place et le propriétaire la remet en ligne lui-même.
 * « Masquer » (status cancelled) reste le geste de modération : la tâche
 * close-orphan-applications clôt alors les candidatures le lendemain.
 */
import { calendarDate } from "@/lib/calendarDate";
import { TEAM_WITHDRAWN_REASON } from "@/lib/unpublishReason";

export const canWithdrawListing = (status: string | null | undefined) => status === "published";

export function withdrawListingUpdate(now: string) {
  return { status: "draft", unpublished_at: now, last_unpublished_reason: TEAM_WITHDRAWN_REASON };
}

export interface WithdrawDraft { subject: string; body: string }

export interface WithdrawContext {
  name: string;
  city: string | null;
  startDate: string | null;
  endDate: string | null;
  /** Candidatures encore ouvertes. */
  candidates: number;
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
/** « 24 décembre », « 1er novembre ». */
export function longDay(d: string | null): string | null {
  if (!d) return null;
  const c = calendarDate(d);
  return `${c.getDate() === 1 ? "1er" : c.getDate()} ${MONTHS[c.getMonth()]}`;
}
const hello = (name: string) => (name ? `Bonjour ${name},` : "Bonjour,");
const at = (city: string | null) => (city ? ` à ${city}` : "");

/** Le même texte envoyé un autre jour que le retrait : « aujourd'hui » devient la date du retrait. */
export function resentWithdrawDrafts(c: WithdrawContext, withdrawnAt: string | null, today: Date = new Date()): WithdrawDraft[] {
  const drafts = ownerWithdrawDrafts(c, today);
  const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(d);
  if (!withdrawnAt || day(new Date(withdrawnAt)) === day(today)) return drafts;
  return drafts.map((d) => ({ ...d, body: d.body.replace("aujourd'hui", `le ${longDay(day(new Date(withdrawnAt)))}`) }));
}

/** Email au propriétaire, deux versions : aucun reproche, et le chemin pour revenir. */
export function ownerWithdrawDrafts(c: WithdrawContext, today: Date = new Date()): WithdrawDraft[] {
  const start = longDay(c.startDate);
  const end = longDay(c.endDate);
  const started = !!c.startDate && calendarDate(c.startDate).getTime() < today.getTime();
  const garde = `Votre garde${at(c.city)}${start ? ` ${started ? "devait commencer" : "commence"} le ${start}` : " est en ligne depuis quelque temps"}`;
  const waiting = c.candidates > 1 ? `, et ${c.candidates} gardiens attendent encore une réponse` : c.candidates === 1 ? ", et un gardien attend encore une réponse" : "";
  const kept = c.candidates > 1 ? ` Les ${c.candidates} candidatures sont conservées.` : c.candidates === 1 ? " La candidature est conservée." : "";
  const organize = c.candidates > 0 ? ", pour que chacun puisse s'organiser" : "";
  const until = end ? ` d'ici le ${end}` : "";
  const reply = "Une réponse à ce message me suffit pour vous aider, je vous lis.";
  const subject = `Votre garde${at(c.city)} : votre annonce est en pause`;
  return [
    { subject, body: [
      hello(c.name),
      `J'espère que tout va bien pour vous. ${garde}${waiting}. Comme je suis resté sans nouvelles de votre part, j'ai retiré votre annonce du site aujourd'hui${organize}.`,
      `Vous cherchez toujours quelqu'un${until} ? Vous pouvez la remettre en ligne quand vous voulez depuis « Mes annonces ».${kept}`,
      "Si vos projets ont changé, l'annonce reste simplement retirée.",
      reply,
    ].join("\n\n") },
    { subject, body: [
      hello(c.name),
      `Je pense à vous et à votre garde${at(c.city)}. Sans nouvelles depuis quelque temps, j'ai mis votre annonce en pause aujourd'hui${organize}.`,
      `Tout est gardé tel quel : un clic sur « Remettre en ligne », dans « Mes annonces », et elle repart${until ? ` pour vos dates, jusqu'au ${end}` : ""}.${kept}`,
      "Si vous avez trouvé une autre solution, tant mieux, l'annonce reste simplement retirée.",
      reply,
    ].join("\n\n") },
  ];
}

/** Message à chaque candidat, le prénom remplace le repère. */
export function candidateWithdrawDrafts(slot: string, city: string | null, ownerFirst: string): string[] {
  const to = ownerFirst ? `à ${ownerFirst}` : "au propriétaire";
  const from = ownerFirst ? `de ${ownerFirst}`.replace(/^de (?=[AEIOUYHÀÂÉÈÊËÎÏÔÛÜ])/i, "d'") : "du propriétaire";
  return [
    `Bonjour ${slot},\n\nLa réponse ${from} se fait attendre pour la garde${at(city)}. Nous avons donc mis l'annonce en pause aujourd'hui.\n\nVotre candidature est gardée si l'annonce revient en ligne. D'ici là, vous êtes libre d'accepter une autre garde.\n\nMerci pour votre proposition,\nL'équipe Guardiens`,
    `Bonjour ${slot},\n\nUn point sur votre candidature à la garde${at(city)} : l'annonce est en pause, le temps d'avoir des nouvelles ${from}.\n\nVotre proposition reste enregistrée, et le choix revient toujours ${to}. Les autres gardes ouvertes vous attendent sur https://guardiens.fr/annonces.\n\nMerci d'avoir répondu présent,\nL'équipe Guardiens`,
  ];
}
