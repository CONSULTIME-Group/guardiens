/**
 * Lot ANI1 (15/12/2026) : la fiche n'affiche que ce que le propriétaire a
 * déclaré sur ses animaux. Aucune valeur par défaut (« Jamais seul »,
 * « Aucune balade », « Modéré ») ne doit être inventée.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { petAgeLabel, petAloneLabel, petWalkLabel, petActivityLabel } from "@/lib/petLabels";
import { petWordView } from "@/lib/animauxEnPhrases";
import { ALONE_ROWS, GUARDIENS } from "@/lib/observatoire";

const read = (p: string) => readFileSync(p, "utf8");

describe("ANI1 · animaux non renseignés", () => {
  it("une valeur vide ne s'affiche pas", () => {
    expect(petAloneLabel(null)).toBeNull();
    expect(petWalkLabel(null)).toBeNull();
    expect(petActivityLabel(null)).toBeNull();
  });

  it("l'âge porte son unité", () => {
    expect(petAgeLabel(17)).toBe("17 ans");
    expect(petAgeLabel(1)).toBe("1 an");
    expect(petAgeLabel(0)).toBeNull();
    expect(petAgeLabel(null)).toBeNull();
    const tab = read("src/components/sits/views/tabs/TabAnimaux.tsx");
    expect(tab).toContain("petAgeLabel(pet.age)");
    expect(tab).not.toMatch(/· \{pet\.age\}/);
  });

  it("le formulaire du profil ne présélectionne rien", () => {
    const form = read("src/components/ma-page/Animaux.tsx");
    expect(form).toMatch(/alone_duration: null, walk_duration: null/);
    expect(form).toMatch(/activity_level: null/);
    const blank = { species: "dog", name: "Moka", breed: "", age: null, alone_duration: null, walk_duration: null, activity_level: null } as never;
    for (const k of ["race", "age", "balade", "allure", "seul"] as const) expect(petWordView(k, blank).said, k).toBe(false);
  });

  it("l'enregistrement garde le vide", () => {
    const hook = read("src/hooks/useOwnerProfile.ts");
    expect(hook).not.toMatch(/alone_duration \|\| "never"/);
    expect(hook).not.toMatch(/walk_duration \|\| "none"/);
    expect(hook).not.toMatch(/activity_level \|\| "moderate"/);
    expect(hook).not.toMatch(/: "never";/);
  });

  it("la migration retire les valeurs par défaut et vide le trio", () => {
    const sql = read("drizzle/migrations/0231_ani1_animaux_non_renseignes.sql");
    expect(sql).toContain("ani1_animaux_non_renseignes");
    expect(sql).toMatch(/ALTER COLUMN alone_duration DROP DEFAULT/);
    expect(sql).toMatch(/ALTER COLUMN walk_duration DROP DEFAULT/);
    expect(sql).toMatch(/ALTER COLUMN activity_level DROP DEFAULT/);
    expect(sql).toMatch(/backup\._backup_pets_trio_20261215/);
    expect(sql).toMatch(/WHERE alone_duration = 'never' AND walk_duration = 'none' AND activity_level = 'moderate'/);
    expect(sql).toMatch(/NULLIF\(\(SELECT n FROM tot_seul\),0\)/);
  });

  it("l'Observatoire dit sur quelle population la part est calculée", () => {
    // Lot OBS1 : les parts portent sur les seuls animaux renseignés, et l'effectif est affiché.
    for (const { total, ...answers } of Object.values(GUARDIENS.alone)) {
      expect(Object.values(answers).reduce<number>((a, b) => a + b, 0)).toBe(total);
    }
    expect(ALONE_ROWS).toHaveLength(4);
    expect(read("src/pages/Observatoire.tsx")).toContain("dont le propriétaire a répondu");
  });
});
