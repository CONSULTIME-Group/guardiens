/** Lot AUT1 (05/12/2026) : les pages auteurs listent leurs articles. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { AUTHORS, buildAuthorOrFilter, quotePostgrestValue } from "@/data/authors";

describe("AUT1, filtre des articles d'un auteur", () => {
  it("met chaque nom entre guillemets, virgule comprise", () => {
    const jeremie = AUTHORS.find((a) => a.slug === "jeremie")!;
    const filter = buildAuthorOrFilter(jeremie);
    expect(filter).toContain('author_name.eq."Elisa & Jérémie, fondateurs de Guardiens"');
    expect(filter).toContain('author_name.eq."Jérémie"');
    expect(filter).not.toContain("\\,");
  });
  it("chaque terme du filtre est un nom entier entre guillemets", () => {
    for (const a of AUTHORS) {
      const terms = buildAuthorOrFilter(a).split(/,(?=author_name\.eq\.)/);
      for (const term of terms) expect(term).toMatch(/^author_name\.eq\."[^"]+"$/);
    }
  });
  it("échappe guillemet et barre oblique", () => {
    expect(quotePostgrestValue('a"b\\c')).toBe('"a\\"b\\\\c"');
  });
  it("la page passe par le filtre partagé", () => {
    const page = readFileSync("src/pages/AuthorPage.tsx", "utf8");
    expect(page).toContain("buildAuthorOrFilter(author)");
    expect(page).not.toContain('replace(/,/g, "\\\\,")');
  });
});
