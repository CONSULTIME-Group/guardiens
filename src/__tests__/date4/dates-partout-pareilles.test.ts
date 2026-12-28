/** Lot DATE4 : même date écrite sur le serveur (UTC) et dans tout navigateur. */
import { afterAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { format } from "date-fns";
import { calendarDate, parisDate } from "@/lib/calendarDate";
import { reviewDepositLabel } from "@/lib/reviewDates";
import { needMetaLine, type EntraideNeed } from "@/components/entraide/EntraideCards";

const initial = process.env.TZ;
afterAll(() => { process.env.TZ = initial; });
const inZone = <T,>(tz: string, run: () => T): T => { process.env.TZ = tz; return run(); };
const ZONES = ["UTC", "Europe/Paris", "America/Montreal", "Pacific/Noumea", "Pacific/Tahiti"];

describe("parisDate", () => {
  it("le même jour partout, celui de Paris", () => {
    for (const tz of ZONES) {
      expect(inZone(tz, () => format(parisDate("2026-12-08T23:30:00+00:00"), "yyyy-MM-dd HH:mm")), tz).toBe("2026-12-09 00:30");
      expect(inZone(tz, () => format(parisDate("2026-07-01T10:00:00Z"), "yyyy-MM-dd HH:mm")), tz).toBe("2026-07-01 12:00");
    }
  });
  it("un jour du calendrier garde son jour", () => {
    for (const tz of ZONES) expect(inZone(tz, () => format(parisDate("2027-01-22"), "yyyy-MM-dd")), tz).toBe("2027-01-22");
    expect(parisDate("2027-01-22").getTime()).toBe(calendarDate("2027-01-22").getTime());
  });
  it("une valeur illisible reste invalide", () => {
    expect(Number.isNaN(parisDate("abc").getTime())).toBe(true);
  });
});

describe("écrans", () => {
  it("un besoin du 22 janvier se lit le 22 au Québec", () => {
    const need = { id: "1", title: "Chat", city: "Marly", date_needed: "2027-01-22", end_date: null, response_count: 0 } as unknown as EntraideNeed;
    for (const tz of ZONES) expect(inZone(tz, () => needMetaLine(need, null)), tz).toContain("22 janvier 2027");
  });
  it("la date d'un avis ne dépend pas du pays", () => {
    const labels = ZONES.map((tz) => inZone(tz, () => reviewDepositLabel("2026-12-02T14:00:00Z")));
    expect(new Set(labels)).toEqual(new Set(["Avis du 2 décembre 2026"]));
  });
  it("la fiche d'un gardien part du même état que le serveur", () => {
    const page = readFileSync("src/pages/PublicSitterProfile.tsx", "utf8");
    expect(page).toContain("const hasSession = hydrated && !!auth?.hasSession;");
  });
});
