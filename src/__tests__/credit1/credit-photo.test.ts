import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { wikimediaCredit } from "@/lib/wikimediaCredit";
import { LYON_HERO_IMAGE } from "@/components/city/CityHero";

// Lot du 20/12/2026 : les photos Wikimedia des pages ville portent un crédit.
describe("crédit des photos Wikimedia", () => {
  it("une vignette et un original mènent à la même fiche Commons", () => {
    const thumb = wikimediaCredit("https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Notre_Dame_de_la_Garde.jpg/3840px-Notre_Dame_de_la_Garde.jpg");
    const orig = wikimediaCredit("https://upload.wikimedia.org/wikipedia/commons/4/40/Notre_Dame_de_la_Garde.jpg");
    expect(thumb?.href).toBe("https://commons.wikimedia.org/wiki/File:Notre_Dame_de_la_Garde.jpg");
    expect(orig?.href).toBe(thumb?.href);
    expect(thumb?.label).toBe("Wikimedia Commons");
  });

  it("la photo de Lyon cite son auteur et sa licence", () => {
    const credit = wikimediaCredit(LYON_HERO_IMAGE);
    expect(credit?.label).toBe("Otourly, CC BY-SA 3.0, Wikimedia Commons");
    expect(credit?.href).toContain("commons.wikimedia.org/wiki/File:01._Panorama_de_Lyon");
  });

  it("une image d'une autre origine reste sans crédit", () => {
    expect(wikimediaCredit("https://erhccyqevdyevpyctsjj.supabase.co/storage/v1/object/public/x/y.webp")).toBeNull();
    expect(wikimediaCredit(null)).toBeNull();
  });

  it("les deux gabarits ville affichent le crédit", () => {
    expect(readFileSync("src/components/city/CityPilotV2Body.tsx", "utf8")).toContain("<CityPhotoCredit url={cover.original || cover.src} />");
    expect(readFileSync("src/pages/CityPage.tsx", "utf8")).toContain("<CityPhotoCredit url={dbPage.cover_image_url}");
  });
});
