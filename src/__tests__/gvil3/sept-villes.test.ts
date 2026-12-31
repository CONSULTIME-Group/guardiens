/** Lot GVIL3 (30/12/2026) : chiffres publiés par les villes, retrouvés dans les listes. */
import { describe, expect, it } from "vitest";
import { CITY_FACTS } from "@/data/cityGuideFacts";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { breaksLine, seasonLines } from "@/lib/guideLocal";

const by = (city: string, status: string) => CITY_FACTS[city].parks.filter((p) => p.status === status).length;
const status = (city: string, name: string) => CITY_FACTS[city].parks.find((p) => p.name === name)?.status;

describe("GVIL3", () => {
  it("Nantes : 88 parcs ouverts, 43 fermés, 8 bois, 8 vallées, une rue avec caniparc", () => {
    const { parks } = CITY_FACTS.nantes;
    const wild = parks.filter((p) => ["Bois", "Vallée arborée"].includes(p.area)).length;
    expect(wild).toBe(16);
    expect(by("nantes", "ferme")).toBe(43);
    expect(parks.length - wild - 43 - 1).toBe(88);
    expect(status("nantes", "Jardin des Plantes")).toBe("laisse");
    expect(status("nantes", "Île de Versailles")).toBe("ferme");
  });
  it("Nice : 14 aires d'ébats, parc Phœnix fermé partout dans le guide", () => {
    expect(by("nice", "libre")).toBe(14);
    expect(status("nice", "Parc Phœnix")).toBe("ferme");
    expect(JSON.stringify(GUIDE_OVERRIDES.nice)).not.toMatch(/y compris le monastère/);
  });
  it("Grenoble : huit parcs avec zone sans laisse, sept fermés", () => {
    expect(by("grenoble", "libre")).toBe(8);
    expect(by("grenoble", "ferme")).toBe(7);
  });
  it("Paris : 48 espaces canins et deux bois", () => expect(by("paris", "canin")).toBe(50));
  it("La Réunion a sa saison chaude et son calendrier", () => {
    const f = CITY_FACTS["saint-denis-reunion"];
    expect(seasonLines(f.season!).figures).toContain("dont 18 en janvier et 19 en février");
    expect(seasonLines(CITY_FACTS.nice.season!).figures).toContain("en juillet");
    expect(breaksLine("Saint-Denis", f.zone, "2026-12-30")).toBe("À Saint-Denis, les vacances suivent le calendrier de La Réunion. Du 16 au 30 mars, puis du 5 au 19 mai.");
  });
});

describe("GVIL3, page", () => {
  it("les anciennes descriptions techniques des commerces ne s'affichent plus", async () => {
    const { readFileSync } = await import("node:fs");
    expect(readFileSync("src/pages/GuideDetail.tsx", "utf8")).toContain('commercial && /géocodage/.test(p.description ?? "")');
  });
});
