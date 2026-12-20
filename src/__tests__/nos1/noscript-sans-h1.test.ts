import { legacyIndexHtml } from "@/test/legacyIndexHtml";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Lot NOS1 (29/11/2026) : le bloc <noscript> d'index.html est servi par
 * Prerender sur toutes les pages. Un <h1> à cet endroit donnait à chaque
 * page un second titre, celui de la home, lu par les robots qui ne
 * lancent pas le JavaScript. Le titre du bloc est un <p><strong>.
 */
const html = legacyIndexHtml();
const script = readFileSync(resolve(process.cwd(), "scripts/sync-index-html.mjs"), "utf8");
const noscript = html.match(/<noscript>([\s\S]*?)<\/noscript>/i)?.[1] ?? "";

describe("NOS1 : bloc noscript d'index.html", () => {
  it("existe et garde son titre, sa description et sa navigation", () => {
    expect(noscript).not.toBe("");
    expect(noscript).toMatch(/<p><strong>Garde de maison et d'animaux, entraide et sorties \| Guardiens<\/strong><\/p>/);
    expect(noscript).toContain("<nav>");
    expect(noscript).toContain('href="/petites-missions"');
  });

  it("ne contient aucun titre de niveau h1 à h6", () => {
    expect(noscript).not.toMatch(/<h[1-6][\s>]/i);
  });

  it("la synchronisation cible le titre en <p><strong>", () => {
    expect(script).toContain("<p><strong>)");
    expect(script).not.toMatch(/<noscript>\[\\s\\S\]\*\?<h1>/);
  });
});
