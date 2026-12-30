/** Lot GVIL6 : description honnête, bloc propriétaire partout, noms officiels, guide en double redirigé. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { GUIDE_DESCRIPTION_MAX, GUIDE_MOVED, GUIDE_WITNESSES, guideMetaDescription } from "@/lib/guideMeta";
import { baseSlug, expandSaint, resolveGuideCenter } from "../../../supabase/functions/_shared/guide-places/source";

const places = [
  { category: "general_park", name: "Parc de la Mairie", distance_km: "0.3" },
  { category: "walk_trail", name: "Chemin des Bartavelles", distance_km: 1.2 },
  { category: "dog_park", name: "Espace canin", distance_km: 2 },
  { category: "vet", name: "Clinique A", distance_km: 18 },
  { category: "vet", name: "Clinique B", distance_km: 6.5 },
];

describe("description Google", () => {
  it("dit ce que le guide contient, avec les distances les plus courtes", () => {
    const d = guideMetaDescription("Barjols", places, false);
    expect(d).toContain("Avec un chien à Barjols : 3 parcs et balades, dont Chemin des Bartavelles à 1,2 km");
    expect(d).not.toContain("Parc de la Mairie");
    expect(d).toContain("un espace pour chiens à 2,0 km");
    expect(d).toContain("un vétérinaire à 6,5 km");
    expect(d).not.toMatch(/laisse/);
  });
  it("cite la laisse seulement quand la règle est connue", () => {
    expect(guideMetaDescription("Troyes", places, true)).toContain("la règle de laisse");
  });
  it("tient dans la limite, même avec des noms longs, et sans aucun lieu", () => {
    const long = places.map((p) => ({ ...p, name: `${p.name} de la forêt domaniale de Saint-Germain-en-Laye et de ses environs` }));
    for (const list of [places, long, []]) {
      const d = guideMetaDescription("Saint-Didier-au-Mont-d'Or", list, true);
      expect(d.length).toBeLessThanOrEqual(GUIDE_DESCRIPTION_MAX);
      expect(d).toMatch(/\.$/);
      expect(d).not.toMatch(/undefined|Infinity|NaN|[–—]/);
    }
  });
  it("ne cite pas un nom technique d'OpenStreetMap", () => {
    expect(guideMetaDescription("Marrakech, Maroc", [places[0], { category: "walk_trail", name: "path1", distance_km: 11 }], false)).not.toContain("path1");
  });
  it("suit l'article de la ville", () => {
    expect(guideMetaDescription("Le Val", places, false)).toContain("Avec un chien au Val");
  });
});

describe("témoins et guide en double", () => {
  it("les dix témoins gardent le gabarit d'origine", () => {
    expect(GUIDE_WITNESSES.size).toBe(10);
    for (const s of GUIDE_WITNESSES) expect(GUIDE_OVERRIDES[s], s).toBeUndefined();
    const page = readFileSync("src/pages/GuideDetail.tsx", "utf8");
    expect(page).toContain("!isWitness ? guideMetaDescription(");
    expect(page).toContain("{!isWitness && <GuideOwnerBlock");
  });
  it("chaque guide déplacé mène à un autre guide, en 301", () => {
    for (const [from, to] of Object.entries(GUIDE_MOVED)) {
      expect(GUIDE_MOVED[to]).toBeUndefined();
      expect(from).not.toBe(to);
    }
    expect(readFileSync("src/pages/GuideDetail.tsx", "utf8")).toMatch(/if \(moved\)[\s\S]{0,700}statusCode=\{301\}/);
  });
});

describe("noms officiels à la création", () => {
  it("St et Ste s'écrivent Saint et Sainte", () => {
    expect(baseSlug(expandSaint("St Etienne"))).toBe("saint-etienne");
    expect(baseSlug(expandSaint("STE-MAXIME"))).toBe("sainte-maxime");
    expect(baseSlug(expandSaint("Bourg St. Maurice"))).toBe("bourg-saint-maurice");
    for (const same of ["Strasbourg", "Stains", "Brest", "Saint-Étienne", "Ernest"]) expect(expandSaint(same)).toBe(same);
  });
  it("la commune trouvée donne son nom, un nom voisin ne le remplace pas", async () => {
    const ban = (name: string) => async (url: string) =>
      url.includes("geo.api") ? new Response("{}", { status: 200 }) : new Response(JSON.stringify({ features: [{ geometry: { coordinates: [4.39, 45.43] }, properties: { name, score: 0.95, citycode: "42218", postcode: "42000", context: "42, Loire, Auvergne-Rhône-Alpes" } }] }), { status: 200 });
    const ask = (city: string, name: string) => resolveGuideCenter({ city, postalCode: "42000", country: "FR", hint: null }, ban(name));
    expect((await ask("ST ETIENNE", "Saint-Étienne"))?.name).toBe("Saint-Étienne");
    expect((await ask("Oullins", "Oullins-Pierre-Bénite"))?.name).toBeUndefined();
  });
});
