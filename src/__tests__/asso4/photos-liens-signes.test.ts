/**
 * Lot ASSO4 du 12/12/2026 : le bucket association-photos est privé (SEC1),
 * une adresse publique y répond « Bucket not found ». La copie des photos
 * d'une association pose un lien signé de 10 ans et garde le chemin du fichier.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync("supabase/functions/copy-association-photos/index.ts", "utf8");

describe("copy-association-photos", () => {
  it("n'utilise plus d'adresse publique sur le bucket privé", () => {
    expect(src).not.toContain("getPublicUrl");
  });
  it("signe chaque copie pour 10 ans et garde storage_path", () => {
    expect(src).toContain("createSignedUrl(path, SIGNED_URL_SECONDS)");
    expect(src).toContain("10 * 365 * 24 * 60 * 60");
    expect(src).toContain("storage_path: path");
  });
  it("répare une ancienne copie à adresse publique", () => {
    expect(src).toContain("/object/public/${BUCKET}/");
    expect(src).toContain("'resignee'");
  });
});
