/** Lot PUBL2 : la barre d'action des dépôts reste au-dessus du bandeau cookies. */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
it("la barre commune des dépôts suit la hauteur du bandeau", () => {
  expect(readFileSync("src/components/publier/publier.css", "utf8")).toMatch(/\.pb-act \{ position: sticky; bottom: var\(--cookie-banner-h, 0px\)/);
});
