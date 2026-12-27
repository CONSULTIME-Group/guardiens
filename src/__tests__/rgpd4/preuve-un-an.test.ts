import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { versionInForce } from "@/config/legalVersions";

const read = (p: string) => readFileSync(p, "utf8").replace(/\s+/g, " ");

describe("RGPD4 : la preuve d'effacement est gardée un an", () => {
  it("la page, le calendrier et la base disent la même version", () => {
    const v = versionInForce("privacy", "2026-12-24");
    expect(v.version).toBe("9");
    // Lot CGU11 : la page porte la version la plus récente, l'en-tête se calcule depuis le calendrier.
    expect(read("src/pages/Privacy.tsx")).toContain('legalVersionHeading("privacy", "10")');
    expect(read("scripts/db/a-appliquer/rgpd4.sql")).toContain(`('privacy', '9', '${v.publishedOn}', '${v.effectiveOn}', false)`);
  });

  it("les trois textes du membre annoncent la même durée", () => {
    for (const f of ["src/pages/Privacy.tsx", "src/pages/Settings.tsx", "supabase/functions/_shared/transactional-email-templates/account-deleted.tsx"]) {
      expect(read(f), f).toMatch(/à part pendant un an/);
    }
  });
});
