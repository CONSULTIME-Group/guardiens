import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Verrou W9 du 29/11/2026 : /search (en noindex) ne part plus chez Prerender.
const worker = readFileSync("cloudflare-worker-prerender.js", "utf8");
const page = readFileSync("src/pages/SearchPage.tsx", "utf8");

describe("W9, /search hors de Prerender", () => {
  it("la page /search reste en noindex", () => {
    expect(page).toMatch(/\bnoindex\b/);
  });

  it("le Worker range /search dans les chemins jamais rendus", () => {
    const list = worker.match(/const NEVER_PRERENDER_PREFIXES = \[([\s\S]*?)\];/)?.[1] ?? "";
    expect(list).toContain("'/search'");
    expect(list).not.toContain("'/annonces'");
  });
});
