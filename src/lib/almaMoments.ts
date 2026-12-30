/** Lot CON1 : quand Alma donne un conseil dans un parcours. */
import { daysBetween } from "@/lib/calendarDate";
import { isIsoDay } from "@/lib/sitExpress";

/** En dessous de ce délai, les annonces restent plus souvent sans candidature (relevé du 30/12/2026, petits effectifs). */
export const SHORT_NOTICE_DAYS = 14;

/** Conseil à donner quand le départ est proche, null sinon ou si la date est incomplète ou passée. */
export function shortNoticeTip(start: string, today: string): string | null {
  if (!isIsoDay(start)) return null;
  const days = daysBetween(today, start);
  if (days === null || days < 0 || days >= SHORT_NOTICE_DAYS) return null;
  return "Votre départ est proche. Dès que l'annonce est en ligne, invitez vous-même quelques gardiens à proximité : vous gagnerez du temps.";
}

/** Conseil du guide de la maison : les deux numéros qui manquent, et la piscine quand il y en a une. */
export function houseGuideTip(g: { vet_phone?: string | null; emergency_contact_phone?: string | null }, hasPool: boolean): string | null {
  const vet = !g.vet_phone?.trim();
  const close = !g.emergency_contact_phone?.trim();
  const numbers = vet && close
    ? "Commencez par deux numéros : votre vétérinaire, et un proche à appeler en cas d'urgence."
    : vet ? "Il manque le téléphone de votre vétérinaire : c'est le premier numéro que votre gardien cherchera."
    : close ? "Ajoutez le téléphone d'un proche à appeler en cas d'urgence."
    : null;
  const pool = hasPool ? "Pour la piscine, montrez le local à votre gardien et laissez-le filmer pendant que vous expliquez." : null;
  return [numbers, pool].filter(Boolean).join(" ") || null;
}

/** Question ajoutée d'un toucher au mot de candidature. */
export function dayQuestion(petNames: string[]): string {
  const names = petNames.map((n) => n.trim()).filter(Boolean);
  return names.length === 1
    ? `À quoi ressemble une journée habituelle avec ${names[0]} ?`
    : names.length > 1 ? "À quoi ressemble une journée habituelle avec vos animaux ?"
    : "À quoi ressemble une journée habituelle chez vous ?";
}
