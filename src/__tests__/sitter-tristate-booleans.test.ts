/**
 * Garde-fou tri-état des dix questions oui/non de la fiche gardien.
 *
 * Doctrine : null = jamais répondu. Un false ne peut exister que si la
 * personne a explicitement choisi « Non ». Un Switch présélectionné écrit un
 * « non » implicite dès la première sauvegarde : interdit pour ces champs.
 * Ce test échoue si une coercion `|| false`, un défaut `false` ou un Switch
 * réapparaît sur l'un des dix champs.
 */
import { WORDS } from "@/lib/maPage";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const HOOK = readFileSync("src/hooks/useSitterProfile.ts", "utf8");

const TRISTATE_FIELDS = [
  "has_vehicle",
  "has_license",
  "smoker",
  "farm_animals_ok",
  "demanding_breeds_ok",
  "strict_rules_ok",
  "indoor_cats_only",
  "prefer_visitors",
  "travels_with_children",
  "travels_with_own_animals",
] as const;

describe("booléens gardien tri-état", () => {
  it("aucune coercion `|| false` au chargement du profil", () => {
    for (const f of TRISTATE_FIELDS) {
      const coercion = new RegExp(`${f}[^\\n]*\\|\\|\\s*false`);
      expect(coercion.test(HOOK), `${f} est encore coercé en false au chargement`).toBe(false);
    }
  });

  it("aucun défaut `: false` dans defaultData", () => {
    for (const f of TRISTATE_FIELDS) {
      expect(HOOK.includes(`${f}: false`), `${f} a encore un défaut false`).toBe(false);
    }
  });

  it("le typage du hook accepte null pour chaque champ", () => {
    for (const f of TRISTATE_FIELDS) {
      expect(HOOK, `${f} doit être typé boolean | null`).toContain(`${f}: boolean | null`);
    }
  });

  it("permis et véhicule passent par la question des trajets, qui garde le silence possible", () => {
    // Lot SC1 (10/11/2026) : une question à trois réponses, jamais un Switch. Sur le profil,
    // le mot « transport » (lot PRF4) : retirer la réponse rend le silence.
    expect(WORDS.transport.write([])).toEqual({ side: "sitter", patch: { has_license: null, has_vehicle: null } });
    for (const k of ["tabac", "visite", "ferme"] as const) expect(Object.values(WORDS[k].write([]).patch)).toEqual([null]);
    expect(readFileSync("src/components/profile/TripsQuestion.tsx", "utf8")).toContain("OptionCards");
    expect(readFileSync("src/components/profile/OptionCards.tsx", "utf8")).toContain('onChange(selected ? "" : o.value)');
  });

  it("chaque formulaire pose la question via YesNoChips, jamais via un Switch", () => {
    const steps: Record<string, readonly string[]> = {
      "src/components/profile/StepExperience.tsx": [
        "demanding_breeds_ok",
        "indoor_cats_only",
        "travels_with_own_animals",
        "travels_with_children",
      ],
    };
    for (const [file, fields] of Object.entries(steps)) {
      const src = readFileSync(file, "utf8");
      expect(src, `${file} doit utiliser YesNoChips`).toContain("YesNoChips");
      for (const f of fields) {
        const bound = new RegExp(`(checked|onCheckedChange)=[^\\n]*${f}`);
        const usesSwitchForField =
          bound.test(src) && new RegExp(`Switch[\\s\\S]{0,300}${f}|${f}[\\s\\S]{0,300}/>`).test(src);
        expect(
          usesSwitchForField && src.includes(`Switch`),
          `${file} utilise encore un Switch pour ${f}`,
        ).toBe(false);
      }
    }
  });
});
