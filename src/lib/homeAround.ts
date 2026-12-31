/** Lot TDB3 : ce que l'accueil dit des membres autour de soi, et l'ordre du chemin des prochaines semaines. */
import type { AffinitySitCard } from "@/hooks/useSitterTopAffinitySits";
import { capFirst, inLetters } from "@/lib/homeV2";
import { ofCity } from "@/lib/cityWords";
import { capitalizeFirstName } from "@/lib/displayName";

export interface AroundPerson { id: string; first_name: string | null; avatar_url: string | null; km: number }
export interface MembersAround { city: string | null; members: number; tastes: Array<{ activity: string; n: number }>; people: AroundPerson[] }

/** « Huit aiment marcher », « on y aime marcher ». */
const LIKES: Readonly<Record<string, [many: string, infinitive: string]>> = {
  randonnee: ["aiment marcher", "marcher"], cuisine: ["cuisinent", "cuisiner"], lecture: ["lisent", "lire"], jardinage: ["jardinent", "jardiner"],
  cinema: ["aiment le cinéma", "aller au cinéma"], velo: ["roulent à vélo", "rouler à vélo"], yoga: ["font du yoga", "faire du yoga"], bricolage: ["bricolent", "bricoler"],
  course: ["courent", "courir"], jeux_societe: ["aiment les jeux de société", "jouer"], couture: ["cousent ou tricotent", "coudre"],
};
export const FEW = 5;
export const likesWords = (activity: string): string | null => LIKES[activity]?.[0] ?? null;

/** Un nombre seulement à partir de cinq membres. */
export const aroundTitle = (a: MembersAround | null): string => {
  if (!a?.city) return "Près de chez vous";
  return a.members >= FEW ? `${a.members.toLocaleString("fr-FR")} membres autour ${ofCity(a.city)}` : `Autour ${ofCity(a.city)}`;
};

const join = (parts: string[], last: string): string => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")}${last}${parts[parts.length - 1]}`);

/** « Huit aiment marcher, six jardinent, cinq cuisinent. » Sous cinq, les goûts se disent sans chiffre. */
export function tastesLine(a: MembersAround | null): string | null {
  const known = (a?.tastes ?? []).filter((t) => LIKES[t.activity]);
  if (!known.length) return null;
  const many = known.filter((t) => t.n >= FEW);
  if (many.length) return `${capFirst(join(many.map((t) => `${inLetters(t.n)} ${LIKES[t.activity][0]}`), ", "))}.`;
  return `On y aime ${join(known.map((t) => LIKES[t.activity][1]), " et ")}.`;
}

/** Côté propriétaire : ceux qui gardent des maisons, par leur prénom. Sans promettre leur venue : la plupart n'ont pas déclaré de disponibilité. */
export function sittersLine(a: MembersAround | null): string | null {
  const names = (a?.people ?? []).slice(0, 3).map((p) => capitalizeFirstName(p.first_name)).filter(Boolean) as string[];
  if (!names.length) return null;
  return names.length === 1 ? `${names[0]} propose de garder des maisons.` : `${join(names, " et ")} proposent de garder des maisons.`;
}

const day = (s: string | null | undefined): string => String(s ?? "").slice(0, 10);
interface Dates { start_date?: string | null; end_date?: string | null }
export const overlaps = (a: Dates, b: Dates): boolean =>
  !!day(a.start_date) && !!day(b.start_date) && day(a.start_date) < (day(b.end_date) || day(b.start_date)) && day(b.start_date) < (day(a.end_date) || day(a.start_date));

/** Les gardes du chemin : les mieux placées, sans celles qui tombent aux dates d'une candidature, rangées par date. */
export function sitsOnPath(free: AffinitySitCard[], room: number, busy: Dates | null): AffinitySitCard[] {
  return free.filter((s) => !busy || !overlaps(s, busy)).slice(0, Math.max(0, room))
    .sort((a, b) => (day(a.start_date) || "9999").localeCompare(day(b.start_date) || "9999"));
}

/** Une garde « à côté » : jusque-là, la distance se dit dans le titre. */
export const NEAR_KM = 60;
/** Au-delà, la maison laisse la tête de page aux membres du coin. */
export const FAR_KM = 150;
