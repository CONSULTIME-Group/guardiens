import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Lot ENT2 : un membre a rempli deux fois son coup de main sans pouvoir le publier.
 * La durée est facultative à l'écran ; la base refuse null et accepte un texte vide.
 */
describe("ENT2 : publier un coup de main sans indiquer de durée", () => {
  const source = readFileSync("src/pages/CreateSmallMission.tsx", "utf8");
  const start = source.indexOf('.from("small_missions").insert({');
  const payload = source.slice(start, source.indexOf("} as any)", start));

  it("trouve bien l'envoi du formulaire", () => {
    expect(start).toBeGreaterThan(0);
    expect(payload).toContain("user_id: user.id");
  });

  it.each(["title", "description", "category", "exchange_offer", "city", "postal_code", "duration_estimate", "photos", "mission_type"])(
    "n'envoie jamais null dans %s, que la base refuse",
    (column) => {
      const line = payload.split("\n").find((l) => new RegExp(`^\\s*${column}[:,]`).test(l)) ?? "";
      expect(line).not.toBe("");
      expect(line).not.toMatch(/\bnull\b/);
    },
  );
});
