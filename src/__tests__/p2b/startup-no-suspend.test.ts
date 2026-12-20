/** Lot P2b : aucun rendu suspendu au réseau avant le premier affichage. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { preloadList } from "@/lib/bootSchedule";
import { legacyAppSource } from "@/test/legacyAppSource";

const read = (p: string) => readFileSync(p, "utf8");

describe("P2b, premier rendu sans attente réseau", () => {
  it("le dictionnaire fr est importé statiquement et prêt immédiatement", async () => {
    const src = read("src/i18n/index.ts");
    // Lot P5 : import statique limité aux textes du premier écran.
    expect(src).toMatch(/import \{ a11y, article, footer, nav \} from "\.\/locales\/fr\/common\.json"/);
    const i18n = await import("@/i18n");
    await expect(i18n.i18nReady).resolves.toBeUndefined();
    expect(i18n.default.hasResourceBundle("fr", "common")).toBe(true);
    for (const k of ["nav.login", "footer.tagline", "a11y.skip_to_content"]) {
      expect(i18n.default.t(k), k).not.toBe(k);
    }
  });

  it("main.tsx rend sans attendre de promesse", () => {
    const src = read("src/app/client-boot.ts");
    expect(src).not.toMatch(/i18nReady/);
    expect(src).not.toMatch(/await[^\n]*render|\.then\([^)]*render/);
    // Lot SSR (20/12/2026) : le montage revient au cadre ; le démarrage reste synchrone.
    expect(src).toMatch(/export function runClientBoot\(\): void/);
    expect(src).not.toMatch(/async function runClientBoot/);
  });

  it("en-tête et pied de page publics dans l'entrée, coquille membre à la demande", () => {
    const app = legacyAppSource();
    expect(app).toMatch(/^import PublicHeader from/m);
    expect(app).toMatch(/^import PublicFooter from/m);
    expect(app).not.toMatch(/^import AppLayout from/m);
  });

  it("liste de préchargement : vide tant que le repère n'est pas remplacé", () => {
    expect(preloadList("__P2B_PRELOAD_DASHBOARD__")).toEqual([]);
    expect(preloadList('["assets/Dashboard-x.js"]')).toEqual(["assets/Dashboard-x.js"]);
    expect(preloadList("pas du json")).toEqual([]);
  });
});
