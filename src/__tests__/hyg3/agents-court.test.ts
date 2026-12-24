/** Lot HYG3 : AGENTS.md reste court, l'historique vit dans docs/decisions. */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";

const agents = readFileSync("AGENTS.md", "utf8");

describe("AGENTS.md court", () => {
  it("reste lisible en entier (20 Ko au plus, hors entrées de Lovable)", () => {
    const own = agents.replace(/<!-- LOVABLE:BEGIN -->[\s\S]*<!-- LOVABLE:END -->/, "");
    expect(Buffer.byteLength(own)).toBeLessThan(20_000);
  });
  it("garde les repères de Lovable et mène à l'historique", () => {
    expect(agents.indexOf("<!-- LOVABLE:BEGIN -->")).toBeGreaterThan(-1);
    expect(agents.indexOf("<!-- LOVABLE:END -->")).toBeGreaterThan(agents.indexOf("<!-- LOVABLE:BEGIN -->"));
    expect(agents).toContain("docs/decisions/");
  });
  it("les tests cités existent", () => {
    for (const [, path] of agents.matchAll(/`(src\/__tests__\/[^`<]+)`/g)) expect(existsSync(path), path).toBe(true);
  });
  it("l'historique est entier", () => {
    const total = ["2026-10", "2026-11", "2026-12", "bloc-lovable"].reduce((a, f) => a + statSync(`docs/decisions/${f}.md`).size, 0);
    expect(total).toBeGreaterThan(890_000);
  });
});
