/** Lot SSR (20/12/2026) : seuls les domaines d'aperçu passent en noindex côté serveur. */
import { describe, expect, it } from "vitest";
import { isPreviewHost } from "@/server";

describe("domaine d'aperçu", () => {
  it("production en index, même vue par l'hébergement Lovable", () => {
    expect(isPreviewHost("guardiens.fr")).toBe(false);
    expect(isPreviewHost("guardiens.lovable.app")).toBe(false);
    expect(isPreviewHost("www.guardiens.fr")).toBe(false);
  });
  it("aperçus de l'éditeur en noindex", () => {
    expect(isPreviewHost("preview--guardiens.lovable.app")).toBe(true);
    expect(isPreviewHost("id-preview--71c949a9-436e-45af-9d49-b7cdedafa6da.lovable.app")).toBe(true);
    expect(isPreviewHost("71c949a9-436e-45af-9d49-b7cdedafa6da.lovableproject.com")).toBe(true);
    expect(isPreviewHost("PREVIEW--guardiens.lovable.app:443")).toBe(true);
  });
});
