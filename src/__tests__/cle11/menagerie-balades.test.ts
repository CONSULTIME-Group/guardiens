import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MENAGERIE_SPECIES_PLURAL, recordLines, speciesImage, type SitterMenagerie } from "@/lib/keysMenagerie";
import { GRADE_THRESHOLDS } from "@/lib/keysGrades";
import { walkAfterSitIntro, walkAfterSitMeta, walkAfterSitTitle, walkThankError } from "@/lib/walkAfterSit";

const read = (p: string) => readFileSync(p, "utf8");
const base: SitterMenagerie = {
  animals: 12, by_species: { dog: 6, cat: 4, farm_animal: 2 }, breeds: 5, days: 80, gardes: 6, communes: 4, since: "2026-06-01",
  longest: { days: 19, city: "Annecy", names: ["Moka"] } as never, tribe: { count: 3, city: "Caluire", by_species: { dog: 1, cat: 1, farm_animal: 1 } } as never,
  first: { date: "2026-06-01", city: "Caluire", pet: { name: "Rio", species: "dog", breed: "Beagle" } } as never,
  farthest: { km: 1012, city: "Annecy" }, species_mix: { count: 3, city: "Caluire", species: ["cat", "dog", "farm_animal"] },
  loyal: { count: 2, first_name: "SOPHIE", city: "Caluire" },
};

describe("CLE11 : ménagerie illustrée et records", () => {
  it("chaque espèce a son aquarelle dans public/, une espèce inconnue prend celle des NAC", () => {
    for (const sp of Object.keys(MENAGERIE_SPECIES_PLURAL)) {
      expect(existsSync(`public${speciesImage(sp)}`), sp).toBe(true);
    }
    expect(speciesImage("lama")).toBe(speciesImage("nac"));
  });

  it("six records dans l'ordre, textes lisibles", () => {
    const r = recordLines(base, new Date("2026-12-13"));
    expect(r.map((x) => x.key)).toEqual(["farthest", "longest", "tribe", "species_mix", "loyal", "first"]);
    expect(r[0].text.replace(/\s/g, " ")).toBe("1 012 km, à Annecy.");
    expect(r.find((x) => x.key === "species_mix")!.text).toBe("Chat, chien et animal de ferme dans la même garde, à Caluire.");
    expect(r.find((x) => x.key === "loyal")!.text).toBe("2 gardes chez Sophie, à Caluire.");
  });

  it("records absents avant la migration : rien ne casse", () => {
    const { farthest, species_mix, loyal, ...old } = base;
    void farthest; void species_mix; void loyal;
    expect(recordLines(old as SitterMenagerie).map((x) => x.key)).toEqual(["longest", "tribe", "first"]);
  });

  it("la page montre les aquarelles d'espèces", () => {
    expect(read("src/pages/Recompenses.tsx")).toContain("speciesImage(c.species)");
  });
});

describe("CLE11 : parcours propriétaire", () => {
  it("gestes confirmés de toutes les familles dont des gardes chez soi, page /grades alignée", () => {
    expect(GRADE_THRESHOLDS.owner[4]).toMatchObject({ points: 250, facts: 3, ownerSits: 1 });
    expect(GRADE_THRESHOLDS.owner[5]).toMatchObject({ points: 500, facts: 6, ownerSits: 3, returning: true });
    expect(GRADE_THRESHOLDS.owner[6]).toMatchObject({ points: 1000, facts: 12, ownerSits: 6 });
    const g = read("src/pages/GradesGuardiens.tsx");
    expect(g).toContain("250 points et 3 gestes confirmés, dont 1 garde avec avis chez vous");
    expect(g).toContain("1 000 points et 12 gestes confirmés, dont 6 gardes avec avis");
  });

  it("le grade du propriétaire s'affiche sur la carte de recherche et la photo de l'annonce", () => {
    expect(read("src/components/search/SearchSitter.tsx")).toContain("ownerGradeLevel={tab === \"sits\"");
    expect(read("src/components/search/listing/SearchListingCard.tsx")).toContain("<GradeShort level={ownerGradeLevel}");
    expect(read("src/components/sits/views/tabs/SitHero.tsx")).toContain('data-testid="sit-hero-owner-grade"');
    expect(read("src/lib/keysCarnet.ts")).toContain("vos candidatures et vos annonces");
  });
});

describe("CLE11 : balade en fin de garde", () => {
  it("titre et phrases", () => {
    expect(walkAfterSitTitle({ dog_names: ["Rio"] })).toBe("Où avez-vous promené Rio ?");
    expect(walkAfterSitTitle({ dog_names: [] })).toBe("Où avez-vous promené le chien ?");
    expect(walkAfterSitIntro({ owner_first_name: "sophie", guide_city: "Lyon", walks: [{} as never] })).toContain("Sophie la retrouvera");
    expect(walkAfterSitIntro({ owner_first_name: null, guide_city: "Lyon", walks: [] })).toContain("La première balade du guide de Lyon");
    expect(walkAfterSitMeta({ city: "Lyon", duration_min: 60, shape: "boucle", water: true, shade: false })).toBe("Lyon · 1 h · boucle · eau");
    expect(walkThankError("WALK_THANKS_LIMIT")).toContain("demain");
  });

  it("le bloc lit walk_sit_context, remercie par walk_thank_from_sit, n'apparaît qu'avec un chien", () => {
    const c = read("src/components/walks/WalkAfterSit.tsx");
    expect(c).toContain('"walk_sit_context"');
    expect(c).toContain('"walk_thank_from_sit"');
    expect(c).toContain("if (!ctx || !ctx.has_dog) return null;");
    expect(c.indexOf("useKeysEnabled()")).toBeLessThan(c.indexOf("if (!ctx || !ctx.has_dog) return null;"));
  });
});
