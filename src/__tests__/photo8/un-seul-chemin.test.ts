/** Lot PHOTO8 : une photo de profil venue du téléphone est toujours cadrée, quel que soit l'écran. */
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  if (statSync(p).isDirectory()) return n === "__tests__" ? [] : files(p);
  return /\.tsx?$/.test(n) ? [p] : [];
});

describe("PHOTO8, un seul chemin", () => {
  it("un seul fichier envoie dans l'espace des photos de profil", () => {
    const senders = files("src").filter((f) => /from\("avatars"\)\s*\.upload\(/.test(readFileSync(f, "utf8")));
    expect(senders).toEqual(["src/lib/memberPhotoUpload.ts"]);
  });

  it.each([
    ["src/pages/arrival/ArriveeVousGardien.tsx", "arrival"],
    ["src/components/onboarding/OnboardingModal.tsx", "onboarding"],
  ])("%s passe par le cadrage et garde la saisie en cours", (file, surface) => {
    const src = readFileSync(file, "utf8");
    expect(src).toContain(`useMemberPhoto("${surface}", { keepAccount: true`);
    expect(src).toContain("{photo.node}");
  });

  it("les flèches du clavier ne changent pas d'étape pendant le cadrage ou la saisie", () => {
    const src = readFileSync("src/components/onboarding/OnboardingModal.tsx", "utf8");
    expect(src).toContain("if (!open || photo.cropping) return;");
    expect(src).toMatch(/closest\?\.\("input, textarea/);
  });

  it("la fenêtre de cadrage se pose au-dessus du bandeau cookies", () => {
    expect(readFileSync("src/components/photo/PhotoCropDialog.tsx", "utf8")).toContain("bottom-[var(--cookie-banner-h,0px)]");
  });
});
