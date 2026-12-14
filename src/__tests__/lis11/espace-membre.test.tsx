import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/** Lot LIS11 (14/12/2026, revue de tous les écrans au téléphone, lot A « espace membre »). */
const read = (p: string) => readFileSync(p, "utf8");

describe("LIS11 · espace membre au téléphone", () => {
  it("notifications : les dix plus récentes, les autres repliées", () => {
    const src = read("src/pages/Notifications.tsx");
    expect(src).toContain("const LOOK_NOTIFS_FIRST = 10;");
    expect(src).toContain('<LookFold id="notifs-anciennes"');
  });
  it("alertes : jamais « null » à la place de la ville", () => {
    expect(read("src/components/settings/AlertsSection.tsx")).toContain("a.city ? `${a.city} · ${a.radius_km} km` : `Dans un rayon de ${a.radius_km} km`");
  });
  it("états vides au bouton peint, cibles de 44 px", () => {
    expect(read("src/pages/MesCandidatures.tsx")).toContain("look={lookPhone}");
    expect(read("src/pages/Favorites.tsx").split("look={lookPhone}").length - 1).toBe(2);
    expect(read("src/components/shared/FavoriteButton.tsx")).toContain("min-h-11 min-w-11");
    expect(read("src/pages/MesAvis.tsx")).toContain('className="min-h-11 gap-2"');
  });
});
