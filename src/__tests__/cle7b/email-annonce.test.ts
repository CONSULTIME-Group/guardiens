/**
 * Lot CLE7b (10/12/2026) : email d'annonce de « Les clés », gabarit seulement
 * (« ne l'envoie pas pour le moment » de Jérémie). Aucun envoi n'est branché.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const T = "supabase/functions/_shared/transactional-email-templates/lancement-les-cles.tsx";

describe("email d'annonce de Les clés", () => {
  it("gabarit inscrit, signé des fondateurs, en catégorie produit", () => {
    expect(read("supabase/functions/_shared/transactional-email-templates/registry.ts")).toContain("'lancement-les-cles': lancementLesCles");
    expect(read("supabase/functions/_shared/sender-address.ts")).toContain('"lancement-les-cles"');
    expect(read("supabase/functions/_shared/email-categories.ts")).toContain("'lancement-les-cles'");
  });

  it("effet d'annonce puis partie personnelle : prénom, grade, raisons, chiffres du carnet ; rien d'inventé", () => {
    const t = read(T);
    expect(t).toContain("Vos gestes ont maintenant leurs clés");
    expect(t).toContain("À quoi ça sert ?");
    expect(t.indexOf("À quoi ça sert ?")).toBeLessThan(t.indexOf("Vous partez de ${g.name}"));
    expect(t).toContain("Votre première clé vous attend");
    expect(t).toContain("Grâce à {reason}.");
    expect(t).toContain("/cles/cle-${g.level}-${g.slug}-320.webp");
    // Lot LANC1 : le bouton ouvre la visite d'Alma.
    expect(t).toContain("Faire la visite de mon centre de récompenses");
    expect(t).toContain("/recompenses?visite=1&");
    expect(t).toContain("<BrandHeader />");
    expect(t).toContain("<LegalFooter");
  });

  it("textes affirmatifs, sans tiret, sans « voisin »", () => {
    const t = read(T);
    expect(t).not.toMatch(/[—–]/);
    expect(t.replace(/\/\/.*$/gm, "")).not.toMatch(/voisin/i);
  });

  it("aucun envoi branché : le gabarit n'est appelé par aucune fonction", () => {
    const callers = ["supabase/functions/evaluate-journeys/index.ts", "supabase/functions/process-mass-email-queue/index.ts"]
      .map((f) => { try { return read(f); } catch { return ""; } })
      .join("\n");
    expect(callers).not.toContain("lancement-les-cles");
  });
});
