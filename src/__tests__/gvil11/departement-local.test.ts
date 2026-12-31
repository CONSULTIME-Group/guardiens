/** Lot SEO-OM (31/12/2026) : mots cherchés sur place, vétérinaires de garde, sources. */
import { describe, expect, it } from "vitest";
import { DEPARTMENT_LOCAL } from "@/data/departmentLocal";
import { pilotFaq, pilotIntro } from "@/data/cityPilotV2";
import { DEPARTMENT_CORNERS } from "@/data/departmentCorners";

const PREFIX: Record<string, RegExp> = {
  "polynesie-francaise": /^\+689\d{8}$/, "nouvelle-caledonie": /^\+687\d{6}$/, "la-reunion": /^\+262\d{9}$/, "guadeloupe": /^\+590\d{9}$/, "martinique": /^\+596\d{9}$/,
};

describe("SEO-OM, pages département d'outre-mer", () => {
  it.each(Object.entries(DEPARTMENT_LOCAL))("%s : titres, numéros et charte", (slug, d) => {
    expect(DEPARTMENT_CORNERS[slug]).toBeDefined();
    expect(d.title.length).toBeLessThanOrEqual(60);
    expect(d.title).toMatch(/^Gardiennage de maison/);
    expect(d.metaDescription.length).toBeLessThanOrEqual(160);
    for (const v of d.vets) expect(v.tel, v.name).toMatch(PREFIX[slug]);
    expect(new Set(d.vets.map((v) => v.phone)).size).toBe(d.vets.length);
    expect(d.sources.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(d)).not.toMatch(/[\u2013\u2014]|voisin|\d+ gardiens/i);
  });
  it("une recherche par page : « garde kaz » reste à l'article, les articles fusionnés n'ont plus de lien", () => {
    const r = DEPARTMENT_LOCAL["la-reunion"];
    expect(`${r.title} ${r.h1} ${r.metaDescription}`).not.toMatch(/garde kaz/i);
    expect(JSON.stringify(DEPARTMENT_CORNERS)).not.toMatch(/garde-maison-animaux-(tahiti|nouvelle-caledonie)/);
  });
  it("prix calédoniens : le mois est bien trente fois le jour", () => {
    const n = (t: string) => (t.match(/\d[\d ]*(?= à| F CFP)/g) ?? []).map((x) => Number(x.replace(/ /g, "")));
    for (const row of DEPARTMENT_LOCAL["nouvelle-caledonie"].prices!.rows.slice(1)) expect(n(row.month), row.solution).toEqual(n(row.price).map((x) => x * 30));
  });
  it("la page ville reprend le mot de son H1", () => {
    expect(pilotIntro("Nouméa", {}, "Nouvelle-Calédonie")).toMatch(/^Le gardiennage de maison à Nouméa, c'est/);
    expect(pilotFaq("Nouméa", {}, "Nouvelle-Calédonie").some((f) => /home sit/.test(f.q + f.a))).toBe(false);
    expect(pilotIntro("Lyon", {}, "Rhône")).toMatch(/^Vous partez de Lyon \? Un gardien loge chez vous/);
  });
  it("Tahiti reste à la page ville : le titre du département nomme le territoire", () => {
    expect(DEPARTMENT_LOCAL["polynesie-francaise"].title).not.toContain("Tahiti");
  });
});
