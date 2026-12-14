import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/** Lot LIS17 (14/12/2026, revue de tous les écrans au téléphone : gestion d'annonce, paramètres, création). */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS17 · gestion de l'annonce au téléphone", () => {
  it("l'annonce telle que les gardiens la voient se replie quand il y a mieux à faire", () => {
    const src = read("src/components/sits/views/OwnerSitView.tsx");
    expect(src).toContain('on={lookPhone && (internalAppCount > 0 || sit.status === "published")}');
    expect(src).toContain("<Collapsible defaultOpen={!lookPhone}");
    expect(src).toContain('<LookMaybeFold on={lookPhone} id="avis"');
  });
  it("interrupteurs et étapes touchables au doigt", () => {
    expect(read("src/components/ui/switch.tsx")).toContain("after:-inset-y-2.5");
    expect(read("src/pages/CreateSit.tsx")).toContain('"flex-1 min-h-11 text-center text-xs');
  });
});
