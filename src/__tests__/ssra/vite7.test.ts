import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

/**
 * Lot SSR-A (19/12/2026) : le site se construit avec Vite 7.
 * Première étape du passage au rendu serveur : TanStack Start demande
 * Vite 7 ou plus. Ce verrou empêche un retour silencieux à Vite 5.
 */
describe("SSR-A : Vite 7", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  const lock = readFileSync("bun.lock", "utf8");

  it("package.json demande Vite 7 ou plus", () => {
    const major = Number(String(pkg.devDependencies.vite).replace(/^[^0-9]*/, "").split(".")[0]);
    expect(major).toBeGreaterThanOrEqual(7);
  });

  it("le verrou bun installe la même version majeure", () => {
    const m = lock.match(/"vite": \["vite@(\d+)\./);
    expect(m).not.toBeNull();
    expect(Number(m![1])).toBeGreaterThanOrEqual(7);
  });

  it("le script de build garde sa chaîne et sa garde", () => {
    expect(pkg.scripts.build).toContain("vite build");
    expect(pkg.scripts.build).toContain("test:guard:build");
  });
});
