// Lot GVIL10 (30/12/2026) : la description de Bordeaux annonce autant de lieux que la page en montre.
import { expect, it } from "vitest";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { CITY_FACTS } from "@/data/cityGuideFacts";

it("Bordeaux annonce autant de lieux que la liste en compte", () => {
  const listed = CITY_FACTS.bordeaux.parks.filter((p) => p.status === "canin").length;
  const { metaDescription } = GUIDE_OVERRIDES.bordeaux;
  expect(metaDescription).toContain(`${listed} lieux avec leur surface`);
  expect(metaDescription.length).toBeLessThanOrEqual(155);
});
