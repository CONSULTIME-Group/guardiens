import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sitterSummarySub, SITTER_PROFILE_SECTION_TITLES } from "@/components/look/OwnerProfileSummary";

/** Lot LIS16 (14/12/2026, revue de tous les écrans au téléphone) : sommaire du profil gardien. */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS16 · profil gardien au téléphone", () => {
  it("sommaire puis une rubrique par écran, comme le profil propriétaire", () => {
    const src = read("src/pages/SitterProfile.tsx");
    expect(src).toContain('const summaryMode = lookPhone && !searchParams.get("section") && !searchParams.get("focus");');
    expect(src).toContain('<OwnerProfileSummary\n            role="sitter"');
    expect(src).toContain('<ProfileSectionHeader role="sitter"');
    expect(src).toContain("{nextSection && !lookPhone && (");
  });
  it("une rubrique ouverte depuis le sommaire est reconnue (?section=identity)", () => {
    expect(read("src/pages/SitterProfile.tsx")).toContain("SECTIONS_BASE.some((s) => s.id === section)");
  });
  it("titres et phrases des rubriques", () => {
    expect(Object.keys(SITTER_PROFILE_SECTION_TITLES)).toEqual(["identity", "sitter", "experience", "mobility", "gallery", "experiences", "skills"]);
    expect(sitterSummarySub("mobility", ["Rayon"], { galleryCount: 0 })).toBe("À compléter : rayon");
    expect(sitterSummarySub("gallery", [], { galleryCount: 3 })).toBe("3 photos");
  });
});
