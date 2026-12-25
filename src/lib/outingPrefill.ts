/**
 * Lot ALM6 : sortie préparée par Alma. L'adresse de /sorties/proposer porte
 * ce qu'elle a préparé, le formulaire s'ouvre rempli, le membre relit et
 * publie. Tout est nettoyé et vérifié ici : l'adresse vient du dehors.
 */
import { readFormPrefill } from "@/lib/formPrefill";
import {
  activitiesForCategory, OUTING_CAPACITY_MAX, OUTING_CAPACITY_MIN, OUTING_CATEGORIES, OUTING_DESCRIPTION_MAX, OUTING_PLACE_KINDS, OUTING_TITLE_MAX,
  type OutingActivity, type OutingCategory, type OutingDraft, type OutingPlaceKind,
} from "@/lib/outings";

export const OUTING_FORM_PATH = "/sorties/proposer";

const localToday = (now: Date) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

export function readOutingPrefill(params: URLSearchParams, now: Date = new Date()): Partial<OutingDraft> {
  const text = readFormPrefill(params, { titleMax: OUTING_TITLE_MAX, descriptionMax: OUTING_DESCRIPTION_MAX, categories: OUTING_CATEGORIES.map((c) => c.value) });
  const out: Partial<OutingDraft> = {};
  if (text.title) out.title = text.title;
  if (text.description) out.description = text.description;
  if (text.category) {
    out.category = text.category as OutingCategory;
    const activity = params.get("activite") as OutingActivity | null;
    if (activity && activity !== "autre" && activitiesForCategory(out.category).includes(activity)) out.activity = activity;
  }
  const day = params.get("jour") ?? "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(day) && day >= localToday(now) && !Number.isNaN(new Date(`${day}T12:00:00`).getTime())) out.date = day;
  const time = params.get("heure") ?? "";
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) out.time = time;
  const place = params.get("lieu");
  if (OUTING_PLACE_KINDS.some((p) => p.value === place)) out.placeKind = place as OutingPlaceKind;
  const seats = Number(params.get("places"));
  if (Number.isInteger(seats) && seats >= OUTING_CAPACITY_MIN && seats <= OUTING_CAPACITY_MAX) out.capacity = seats;
  return out;
}

/** La même préparation, un choix changé. */
export function withOutingChoice(path: string, key: "jour" | "lieu", value: string): string {
  const [base, search = ""] = path.split("?");
  const params = new URLSearchParams(search);
  params.set(key, value);
  return `${base}?${params.toString()}`;
}
