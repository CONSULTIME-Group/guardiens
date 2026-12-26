import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Lot LIS5 (14/12/2026, « Oui go » de Jérémie) : les deux boutons du hero de l'accueil au pinceau. */
const root = resolve(__dirname, "../../..");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");

describe("LIS5 · hero de l'accueil", () => {
  it("« Voir » prend le lavis de sauge, aligné sur le champ de ville", () => {
    const s = read("src/components/landing/HomeProximitySearch.tsx");
    expect(s).toContain("{...lavisProps()} data-look-hero-voir");
    const css = read("src/styles.css");
    expect(css).toContain('html[data-look="pinceau"][data-season="hiver"] [data-look-btn="lavis"][data-look-hero-voir]');
    expect(css).toMatch(/\[data-look-hero-voir\] \{\s*margin-top: 0 !important;\s*min-height: 48px;/);
  });

  it("le bouton principal passe par Button, donc par le coup de pinceau (variante pleine)", () => {
    const s = read("src/pages/Landing.tsx");
    expect(s).toMatch(/<Button\s+asChild[\s\S]{0,1200}landing\.hero\.cta_visitor_owner/);
  });
});
