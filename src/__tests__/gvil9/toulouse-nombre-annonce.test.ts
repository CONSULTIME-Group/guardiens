// Lot GVIL9 (30/12/2026) : le guide de Toulouse annonçait 50 espaces canins et en listait 43.
import { expect, it } from "vitest";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { CITY_FACTS } from "@/data/cityGuideFacts";

it("Toulouse annonce autant d'espaces canins que la page en montre", () => {
  const several: Record<string, number> = { Deux: 2, Trois: 3 };
  const listed = CITY_FACTS.toulouse.parks
    .filter((p) => p.status === "canin")
    .reduce((n, p) => n + (several[p.rule.split(" ")[0]] ?? 1), 0);
  // Lot GVIL15 : le nombre est passé du titre de la page au titre de la liste. Ailleurs, aucun autre total.
  expect(CITY_FACTS.toulouse.parksTitle).toContain(`${listed} espaces canins`);
  const { h1, metaDescription, intro } = GUIDE_OVERRIDES.toulouse;
  for (const [, n] of `${h1} ${metaDescription} ${intro}`.matchAll(/(\d+) espaces canins/g)) expect(Number(n)).toBe(listed);
});
