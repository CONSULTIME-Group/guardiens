import type { LeashSeason, Outing } from "@/data/cityGuideOutings";
import type { CitySitter } from "@/lib/citySitters";
import { cityAt } from "@/lib/cityGrammar";

/** Lot GVIL14 : calculs des guides bâtis autour de sorties, sans affichage. */

/** « AAAA-MM-JJ » en mois × 100 + jour. */
const dayKey = (iso: string) => Number(iso.slice(5, 7)) * 100 + Number(iso.slice(8, 10));

export function leashEverywhere(season: Pick<LeashSeason, "from" | "to">, iso: string): boolean {
  const key = dayKey(iso);
  return key >= season.from && key <= season.to;
}

/** Aquarelle de neige de décembre à février. */
export const isSnowSeason = (iso: string) => ["12", "01", "02"].includes(iso.slice(5, 7));

export const outingRouteUrl = (o: Pick<Outing, "to">) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.to)}`;

/** « 04 50 23 36 95 » en lien d'appel. Les numéros de La Réunion ont leur propre indicatif. */
export const telHref = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return `tel:+${/^0(26|69)[23]/.test(digits) ? "262" : "33"}${digits.slice(1)}`;
};

/** Gardiens montrés sous les sorties : une photo, et des chiens parmi les animaux déclarés. */
export const dogSitters = (sitters: CitySitter[]) =>
  sitters.filter((s) => s.avatar_url && /^(Tous les animaux|Chiens)/.test(s.facts[0] ?? "")).slice(0, 3);

/** Dit combien ils sont et où ils sont, selon ceux qui s'affichent. Vide sans gardien. */
export function dogSittersLine(sitters: Pick<CitySitter, "nearby">[], city: string): string {
  const n = sitters.length;
  if (n === 0) return "";
  const near = sitters.filter((s) => s.nearby).length;
  const where = near === 0 ? `, ${cityAt(city)}` : near === n ? ` et ${n === 1 ? "intervient" : "interviennent"} ${cityAt(city)}` : `, ${cityAt(city)} et à proximité`;
  return n === 1 ? `Ce gardien accueille les chiens${where}.` : `Ces ${n === 2 ? "deux" : "trois"} gardiens accueillent les chiens${where}.`;
}
