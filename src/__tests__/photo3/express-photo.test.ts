/** Lot PHOTO3 (05/12/2026) : l'express qui porte une photo publie sans la fenêtre. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { expressHasPhoto } from "@/lib/publishPhotoPrompt";

describe("PHOTO3, publication express", () => {
  it("une photo dans l'express suffit", () => {
    expect(expressHasPhoto(true, "https://x/photo.jpg")).toBe(true);
  });
  it("sans photo ou hors express, la fenêtre reste", () => {
    expect(expressHasPhoto(true, null)).toBe(false);
    expect(expressHasPhoto(true, "  ")).toBe(false);
    expect(expressHasPhoto(false, "https://x/photo.jpg")).toBe(false);
  });
  it("CreateSit lit la photo montrée par l'express avant la fenêtre", () => {
    const src = readFileSync("src/pages/CreateSit.tsx", "utf8");
    expect(src).toContain("const expressPhoto = coverPhotoUrl || ownerPhotos[0] || property?.photos?.[0] || null;");
    expect(src).toContain("!expressHasPhoto(expressActiveRef.current, expressPhoto)");
    expect(src).toContain("photoUrl={coverPhotoUrl || ownerPhotos[0] || property?.photos?.[0] || null}");
  });
});
