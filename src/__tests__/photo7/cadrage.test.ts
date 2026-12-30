/** Lot PHOTO7 : le cadre reste dans l'image, au format du tirage, quel que soit le geste. */
import { describe, expect, it } from "vitest";
import { applyCrop, cropRect, maxZoom, PRINT_RATIO, roundRect, startCrop, windowStyle } from "@/lib/photoCrop";

const SIZES = [{ width: 1800, height: 2400 }, { width: 2400, height: 1350 }, { width: 900, height: 900 }, { width: 180, height: 200 }];

describe("PHOTO7, cadrage", () => {
  it("le cadre tient dans l'image et garde le format 4:5, même après de grands gestes", () => {
    for (const size of SIZES) {
      let s = startCrop(size);
      for (const c of [{ zoom: 99 }, { dx: 9999, dy: 9999 }, { dx: -99999 }, { dy: -99999 }, { zoom: 0 }]) {
        s = applyCrop(size, s, c);
        const r = cropRect(size, s);
        expect(r.x).toBeGreaterThanOrEqual(0);
        expect(r.y).toBeGreaterThanOrEqual(0);
        expect(r.x + r.width).toBeLessThanOrEqual(size.width + 1e-6);
        expect(r.y + r.height).toBeLessThanOrEqual(size.height + 1e-6);
        expect(r.width / r.height).toBeCloseTo(PRINT_RATIO, 6);
      }
    }
  });

  it("une photo en hauteur s'ouvre plus près du haut que du milieu", () => {
    const size = { width: 1000, height: 2000 };
    const r = cropRect(size, startCrop(size));
    expect(r.y).toBeCloseTo(0.15 * (2000 - 1250), 6);
  });

  it("un geste au-delà du bord ne s'accumule pas", () => {
    const size = { width: 2000, height: 1000 };
    const bord = applyCrop(size, startCrop(size), { dx: 99999 });
    const retour = applyCrop(size, bord, { dx: -100 });
    expect(cropRect(size, retour).x).toBeCloseTo(cropRect(size, bord).x - 100, 6);
  });

  it("une petite image ne s'agrandit pas", () => {
    expect(maxZoom({ width: 180, height: 200 })).toBe(1);
    expect(maxZoom({ width: 4000, height: 5000 })).toBe(5);
  });

  it("le petit rond montre le carré central du tirage, celui des candidatures", () => {
    expect(roundRect({ x: 10, y: 20, width: 80, height: 100 })).toEqual({ x: 10, y: 30, width: 80, height: 80 });
  });

  it("la fenêtre montre exactement le cadre", () => {
    const style = windowStyle({ width: 1000, height: 2000 }, { x: 100, y: 500, width: 400, height: 500 });
    expect(style).toMatchObject({ width: "250%", height: "400%", left: "-25%", top: "-100%" });
  });
});
