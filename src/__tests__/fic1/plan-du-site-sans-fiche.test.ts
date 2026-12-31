/** FIC1 a retiré les fiches gardien du plan du site : le script de publication ne doit plus les exiger. */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("fiches gardien hors de Google : la liste vide n'arrête pas la publication", () => {
  const s = readFileSync("scripts/generate-sitemap.mjs", "utf8");
  const off = s.indexOf("if (!SITTER_PROFILES_IN_SEARCH) return (liveIds = []);");
  expect(off).toBeGreaterThan(0);
  expect(off).toBeLessThan(s.indexOf('throw new Error("plan du site en ligne sans fiche gardien")'));
});
