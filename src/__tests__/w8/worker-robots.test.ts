import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync("cloudflare-worker-prerender.js", "utf8");

describe("Worker v7.8, miroir", () => {
  it("v9 (20/12/2026) : le code déployé n'appelle plus Prerender", () => {
    const deployed = src.slice(src.indexOf("// ═══ CODE DÉPLOYÉ"));
    expect(deployed).not.toMatch(/service\.prerender\.io|PRERENDER_TOKEN|fetchPrerender|alignBotHtml/);
  });
  it("connexion, inscription et espace privé reçus par un robot portent noindex", () => {
    expect(src).toContain("if (isBot && reasons.includes('non-indexable-route'))");
    expect(src).toContain("o.headers.set('x-robots-tag', 'noindex');");
  });
});
