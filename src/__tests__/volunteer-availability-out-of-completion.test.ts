/**
 * Verrou d'invariant : le bloc « Donner de mon temps à une association » reste
 * hors du barème de complétion du profil.
 *
 * Le barème a déjà connu un incident de barèmes divergents. Ajouter ces champs
 * au score ferait chuter les profils existants du jour au lendemain : la
 * déclaration de bénévolat est une déclaration d'intérêt, elle se range à part.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  computeOwnerCompletion,
  computeSitterCompletion,
} from "@/lib/profileCompletion";
import {
  VOLUNTEER_CHECKBOX_LABEL,
  VOLUNTEER_WAITING_SENTENCE,
  VOLUNTEER_CAUSES,
  VOLUNTEER_SKILLS,
  VOLUNTEER_FREQUENCIES,
} from "@/lib/volunteerAvailability";

const read = (p: string) => readFileSync(resolve(__dirname, "../..", p), "utf-8");

const baseSitter = { role: "sitter" as const, first_name: "Alma", postal_code: "75001" };
const baseOwner = { role: "owner" as const, first_name: "Alma", postal_code: "75001" };

const volunteerNoise = {
  available: true,
  causes: ["Les animaux"],
  skills: ["Conduire un animal"],
  departments: ["75"],
  frequency: "mensuel",
  notify_email: true,
};

describe("bénévolat en association, hors du barème de complétion", () => {
  it("les champs de bénévolat ne changent pas le score gardien", () => {
    const before = computeSitterCompletion(baseSitter).score;
    const after = computeSitterCompletion({ ...baseSitter, ...volunteerNoise } as any).score;
    expect(after).toBe(before);
  });

  it("les champs de bénévolat ne changent pas le score propriétaire", () => {
    const before = computeOwnerCompletion(baseOwner).score;
    const after = computeOwnerCompletion({ ...baseOwner, ...volunteerNoise } as any).score;
    expect(after).toBe(before);
  });

  it("le module de complétion ignore la table de bénévolat", () => {
    for (const f of [
      "src/lib/profileCompletion.ts",
      "src/hooks/useProfileCompletionMissing.ts",
      "supabase/functions/_shared/completion-steps/index.ts",
    ]) {
      const src = read(f);
      expect(src).not.toContain("volunteer_availability");
      expect(src).not.toContain("notify_email");
    }
  });

  it("le bloc est monté sur les deux profils", () => {
    for (const f of ["src/pages/SitterProfile.tsx", "src/pages/OwnerProfile.tsx"]) {
      expect(read(f)).toContain("<VolunteerAvailabilityBlock");
    }
  });

  it("la mesure est émise avec le rôle actif et les deux compteurs", () => {
    const src = read("src/components/profile/VolunteerAvailabilityBlock.tsx");
    expect(src).toContain("volunteer_availability_saved");
    expect(src).toContain("active_role");
    expect(src).toContain("causes_count");
    expect(src).toContain("skills_count");
  });
});

describe("bénévolat en association, libellés au mot près", () => {
  it("la case à cocher et la phrase d'attente sont exactes", () => {
    expect(VOLUNTEER_CHECKBOX_LABEL).toBe(
      "J'aimerais aider une association près de chez moi",
    );
    expect(VOLUNTEER_WAITING_SENTENCE).toBe(
      "Vos réponses nous aident à savoir où se trouvent les personnes prêtes à donner un coup de main.",
    );
  });

  it("les listes portent les options attendues", () => {
    expect(VOLUNTEER_CAUSES).toHaveLength(4);
    expect(VOLUNTEER_CAUSES[0]).toBe("Les animaux");
    expect(VOLUNTEER_SKILLS).toHaveLength(6);
    expect(VOLUNTEER_SKILLS[0]).toBe("Conduire un animal");
    expect(VOLUNTEER_FREQUENCIES.map((f) => f.label)).toEqual([
      "De temps en temps",
      "Une fois par mois",
      "Chaque semaine",
    ]);
  });

  it("aucun tiret cadratin ni demi-cadratin dans les libellés", () => {
    const all = [
      VOLUNTEER_CHECKBOX_LABEL,
      VOLUNTEER_WAITING_SENTENCE,
      ...VOLUNTEER_CAUSES,
      ...VOLUNTEER_SKILLS,
      ...VOLUNTEER_FREQUENCIES.map((f) => f.label),
    ].join(" ");
    expect(/[\u2013\u2014]/.test(all)).toBe(false);
  });
});
