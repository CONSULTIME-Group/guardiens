/** Lot SEO-OM (31/12/2026) : mots cherchés sur place, vétérinaires de garde, sources. */
import { describe, expect, it } from "vitest";
import { DEPARTMENT_LOCAL } from "@/data/departmentLocal";
import { DEPARTMENT_CORNERS } from "@/data/departmentCorners";

const PREFIX: Record<string, RegExp> = {
  "polynesie-francaise": /^\+689\d{8}$/, "nouvelle-caledonie": /^\+687\d{6}$/, "la-reunion": /^\+262\d{9}$/, "guadeloupe": /^\+590\d{9}$/, "martinique": /^\+596\d{9}$/,
};

describe("SEO-OM, pages département d'outre-mer", () => {
  it.each(Object.entries(DEPARTMENT_LOCAL))("%s : titres, numéros et charte", (slug, d) => {
    expect(DEPARTMENT_CORNERS[slug]).toBeDefined();
    expect(d.title.length).toBeLessThanOrEqual(60);
    expect(d.title).toMatch(slug === "la-reunion" ? /^Garde kaz/ : /^Gardiennage de maison/);
    expect(d.metaDescription.length).toBeLessThanOrEqual(160);
    for (const v of d.vets) expect(v.tel, v.name).toMatch(PREFIX[slug]);
    expect(new Set(d.vets.map((v) => v.phone)).size).toBe(d.vets.length);
    expect(d.sources.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(d)).not.toMatch(/[\u2013\u2014]|voisin|\d+ gardiens/i);
  });
  it("Tahiti reste à la page ville : le titre du département nomme le territoire", () => {
    expect(DEPARTMENT_LOCAL["polynesie-francaise"].title).not.toContain("Tahiti");
  });
});
