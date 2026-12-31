/**
 * Lot TDB3 (31/12/2026) : les prochaines vacances scolaires de la zone du membre, pour lui proposer des dates.
 * Dates officielles, lues le 31/12/2026 : https://www.service-public.gouv.fr/particuliers/vosdroits/F31952
 * `end` est le dernier jour de vacances, la veille de la reprise. L'été n'a pas de fin publiée.
 * À compléter quand le calendrier 2028-2029 paraît : sans date à venir, l'accueil propose les saisons sans jour.
 */
import type { DeparturePeriod } from "@/lib/ownerDeparture";

export type SchoolZone = "A" | "B" | "C" | "Corse";
export type HolidayKey = "toussaint" | "noel" | "hiver" | "printemps" | "ete";
export interface Holiday { key: HolidayKey; start: string; end: string | null }

/** Académies de chaque zone, en départements. */
const ZONES: Readonly<Record<SchoolZone, string>> = {
  A: "01 03 07 15 16 17 19 21 23 24 25 26 33 38 39 40 42 43 47 58 63 64 69 70 71 73 74 79 86 87 89 90",
  B: "02 04 05 06 08 10 13 14 18 22 27 28 29 35 36 37 41 44 45 49 50 51 52 53 54 55 56 57 59 60 61 62 67 68 72 76 80 83 84 85 88",
  C: "09 11 12 30 31 32 34 46 48 65 66 75 77 78 81 82 91 92 93 94 95",
  Corse: "20",
};

/** Null hors de France métropolitaine, ou sans code postal français. */
export function schoolZone(postalCode: string | null | undefined, country?: string | null): SchoolZone | null {
  if (country && !/^(fr|france)$/i.test(country.trim())) return null;
  const code = (postalCode ?? "").trim();
  if (!/^\d{5}$/.test(code)) return null;
  return (Object.keys(ZONES) as SchoolZone[]).find((z) => ZONES[z].split(" ").includes(code.slice(0, 2))) ?? null;
}

const h = (key: HolidayKey, start: string, end: string | null): Holiday => ({ key, start, end });
const CALENDAR: Readonly<Record<SchoolZone, readonly Holiday[]>> = {
  A: [h("hiver", "2027-02-13", "2027-02-28"), h("printemps", "2027-04-10", "2027-04-25"), h("ete", "2027-07-03", null), h("toussaint", "2027-10-23", "2027-11-07"), h("noel", "2027-12-18", "2028-01-02"), h("hiver", "2028-02-19", "2028-03-05"), h("printemps", "2028-04-22", "2028-05-08"), h("ete", "2028-07-04", null)],
  B: [h("hiver", "2027-02-20", "2027-03-07"), h("printemps", "2027-04-17", "2027-05-02"), h("ete", "2027-07-03", null), h("toussaint", "2027-10-23", "2027-11-07"), h("noel", "2027-12-18", "2028-01-02"), h("hiver", "2028-02-05", "2028-02-20"), h("printemps", "2028-04-08", "2028-04-23"), h("ete", "2028-07-04", null)],
  C: [h("hiver", "2027-02-06", "2027-02-21"), h("printemps", "2027-04-03", "2027-04-18"), h("ete", "2027-07-03", null), h("toussaint", "2027-10-23", "2027-11-07"), h("noel", "2027-12-18", "2028-01-02"), h("hiver", "2028-02-12", "2028-02-27"), h("printemps", "2028-04-15", "2028-05-01"), h("ete", "2028-07-04", null)],
  Corse: [h("hiver", "2027-02-13", "2027-02-28"), h("printemps", "2027-04-10", "2027-04-25"), h("ete", "2027-07-03", null)],
};

/** Les trois prochaines, celles qui commencent dans moins d'une semaine laissées de côté. */
export function nextHolidays(zone: SchoolZone, today: string, n = 3): Holiday[] {
  const from = new Date(Date.parse(`${today}T12:00:00Z`) + 7 * 86_400_000).toISOString().slice(0, 10);
  return CALENDAR[zone].filter((x) => x.start >= from).slice(0, n);
}

export const HOLIDAY_LABEL: Readonly<Record<HolidayKey, string>> = {
  toussaint: "Vacances de la Toussaint", noel: "Vacances de Noël", hiver: "Vacances d'hiver", printemps: "Vacances de printemps", ete: "Vacances d'été",
};
/** Réponse enregistrée pour ces vacances. La Toussaint n'a pas de période à elle. */
export const holidayPeriod = (key: HolidayKey): DeparturePeriod | null => (key === "toussaint" ? null : key);
export const zoneLabel = (z: SchoolZone): string => (z === "Corse" ? "Corse" : `Zone ${z}`);

/** Le brouillon s'ouvre sur ces dates. L'été reste à dater par le membre. */
export function holidayUrl(x: Holiday): string {
  const qs = new URLSearchParams({ express: "1" });
  const period = holidayPeriod(x.key);
  if (period) qs.set("periode", period);
  if (x.end) { qs.set("debut", x.start); qs.set("fin", x.end); }
  return `/sits/create?${qs.toString()}`;
}
