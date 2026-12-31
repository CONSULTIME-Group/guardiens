import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Lot CON2 : un lien vers un sujet (/conseils#garder, /actualites/…#premiere) doit y descendre. */
describe("Lot CON2 : les liens vers une ancre", () => {
  it.each(["src/pages/AlmaTips.tsx", "src/pages/ArticleDetail.tsx"])("%s descend à l'ancre après ScrollToTop", (file) => {
    expect(readFileSync(file, "utf8")).toMatch(/^\s+useScrollToHash\(\);$/m);
  });
});
