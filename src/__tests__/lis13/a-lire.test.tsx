import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { guideGroupLabel } from "@/lib/guidesListing";

/** Lot LIS13 (14/12/2026, revue de tous les écrans au téléphone, lot C « À lire »). */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS13 · pages « À lire » au téléphone", () => {
  it("guides : un département par ligne repliée, codes et noms fusionnés", () => {
    expect(read("src/pages/GuidesListing.tsx")).toContain('data-testid="guides-look"');
    expect(guideGroupLabel({ department: "06", country: "FR" } as never)).toBe("Alpes-Maritimes");
    expect(guideGroupLabel({ department: "Alpes-Maritimes", country: "FR" } as never)).toBe("Alpes-Maritimes");
    expect(guideGroupLabel({ department: "987", country: "FR" } as never)).toBe("Polynésie française");
  });
  it("races : une espèce par ligne repliée", () => {
    expect(read("src/pages/BreedsListing.tsx")).toContain('id={`espece-${species}`}');
  });
  it("associations : huit fiches puis « Voir les suivantes », le reste replié", () => {
    const src = read("src/pages/AssociationsListing.tsx");
    expect(src).toContain("const LOOK_ASSOS_PAGE = 8;");
    expect(src).toContain('<LookFold id="faq"');
  });
  it("conseils : saison repliée, six conseils au téléphone", () => {
    const src = read("src/pages/AlmaTips.tsx");
    expect(src).toContain('<LookMaybeFold on={lookPhone} id="saison"');
    expect(src).toContain("useState(6)");
  });
  it("journal : un article par ligne", () => {
    expect(read("src/pages/News.tsx")).toContain('data-testid="news-look-list"');
  });
});
