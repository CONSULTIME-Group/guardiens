/**
 * Lot RCM2 (29/11/2026) : les pages statiques (accueil, hubs, À propos…) sont
 * rendues en téléphone et en ordinateur, la copie ordinateur au plus une fois
 * par 24 heures ; toute autre adresse reste en téléphone seul (lot RCM1).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = readFileSync("supabase/functions/consume-seo-dirty/index.ts", "utf8");

describe("RCM2, copie ordinateur des pages statiques", () => {
  it("le téléphone reste l'appareil par défaut", () => {
    expect(src).toContain('const RECACHE_ADAPTIVE_TYPE = "mobile";');
    expect(src).toContain('const RECACHE_DESKTOP_TYPE = "desktop";');
    expect(src).toMatch(/const recache: Recacher = async \(input, device = RECACHE_ADAPTIVE_TYPE\)/);
  });

  it("la copie ordinateur se limite aux pages statiques, une fois par 24 heures", () => {
    expect(src).toContain("const DESKTOP_MIN_RENDER_INTERVAL_HOURS = 24;");
    expect(src).toContain("const STATIC_URL_SET: ReadonlySet<string> = new Set(STATIC_SEO_URLS);");
    expect(src).toContain("if (!desktopReadable || !STATIC_URL_SET.has(url)) return;");
    expect(src).toContain("if (desktopRecent.has(url))");
    expect(src).toContain('.like("source", "%:desktop")');
  });

  it("elle suit un recache téléphone réussi, dans la file et dans le passage des pages statiques", () => {
    expect(src).toContain('if (res.ok) await recacheDesktop(url, "consume-seo-dirty:outbox");');
    expect(src).toContain("if (res.ok) await recacheDesktop(url, STATIC_LOG_SOURCE);");
    expect(src.match(/recacheDesktop\(url,/g)?.length).toBe(2);
  });

  it("elle est journalisée à part et comptée dans le résumé du passage", () => {
    expect(src).toContain("source: `${source}:desktop`");
    expect(src).toContain("...desktopMetrics,");
  });
});
