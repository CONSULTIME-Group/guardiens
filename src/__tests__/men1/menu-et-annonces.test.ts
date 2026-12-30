import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import fr from "@/i18n/locales/fr/common.json";
import { MENU_MORE, SORTIES_APART, publicNav } from "@/lib/publicNav";
import { nearbyItems, onlineLine, type OnlineNow } from "@/lib/onlineNow";
import { ofCity } from "@/lib/cityWords";
import { noSitNearby } from "@/components/search/SearchSitter";
import type { PublicOuting } from "@/lib/outings";

const read = (p: string) => readFileSync(p, "utf8");
const nav = fr.nav as Record<string, string>;

describe("MEN1 : le menu", () => {
  it("les annonces d'abord, le prix toujours visible, les sorties à part à l'ouverture", () => {
    const labels = (apart: boolean) => publicNav(apart).map((l) => nav[l.shortKey ?? l.key]);
    expect(labels(false)).toEqual(["Annonces", "Faire garder sa maison", "Entraide & sorties", "Tarifs"]);
    expect(labels(true)).toEqual(["Annonces", "Faire garder sa maison", "Sorties", "Entraide", "Tarifs"]);
    expect(SORTIES_APART).toBe(true);
  });
  it("guides et journal restent au menu du téléphone et au pied de page", () => {
    expect(MENU_MORE.map((l) => l.to)).toEqual(["/guides", "/actualites", "/a-propos"]);
    const footer = read("src/components/layout/PublicFooter.tsx");
    for (const to of ["/guides", "/actualites", "/a-propos"]) expect(footer).toContain(to);
  });
  it("la ligne des annonces ne montre que des comptes connus", () => {
    expect(onlineLine(17, 5)).toBe("17 gardes et 5 coups de main en ligne");
    expect(onlineLine(1, 1)).toBe("1 garde et 1 coup de main en ligne");
    expect(onlineLine(3, 0)).toBe("3 gardes en ligne");
    expect(onlineLine(undefined, undefined)).toBeNull();
  });
});

describe("MEN1 : aussi près de chez vous", () => {
  const need = (id: string, latitude: number | null, longitude: number | null, title = "Tailler une haie") => ({ id, slug: id, title, description: null, city: "Lyon", category: "garden", date_needed: null, end_date: null, latitude, longitude });
  const outing = (id: string, lat: number, lng: number, taken = 1) => ({ id, slug: id, title: "Tarot", place_kind: "public", place_lat: lat, place_lng: lng, place_exact: true, capacity: 4, taken }) as unknown as PublicOuting;
  const now: OnlineNow = {
    needs: [need("loin", 47.2, -1.55), need("oullins", 45.71, 4.81), need("sans-lieu", null, null)],
    outings: [outing("villeurbanne", 45.77, 4.85), outing("complete", 45.76, 4.83, 4)],
  };
  const lyon = { lat: 45.76, lng: 4.83 };
  it("à 30 km ou moins, le plus proche d'abord, avec une place libre", () => {
    expect(nearbyItems(now, lyon, false).map((i) => (i.kind === "need" ? i.need.id : i.outing.id))).toEqual(["villeurbanne", "oullins"]);
  });
  it("sans lieu connu, rien ne s'affiche", () => {
    expect(nearbyItems(now, null, false)).toEqual([]);
    expect(nearbyItems(undefined, lyon, false)).toEqual([]);
  });
  it("quatre au plus", () => {
    const many: OnlineNow = { needs: Array.from({ length: 9 }, (_, i) => need(`n${i}`, 45.76, 4.83)), outings: [] };
    expect(nearbyItems(many, lyon, false)).toHaveLength(4);
  });
  it("en tête quand la garde la plus proche est à 30 km ou plus, jamais sans ville connue (relevé réel du 30/12, Annecy : 31 km)", () => {
    expect(noSitNearby([{ distance: 31 }, { distance: 106 }])).toBe(true);
    expect(noSitNearby([{ distance: 12 }, { distance: 106 }])).toBe(false);
    expect(noSitNearby([{ distance: 12, isAssigned: true }, { distance: 106 }])).toBe(true);
    expect(noSitNearby([{}, {}])).toBe(false);
    const search = read("src/components/search/SearchSitter.tsx");
    expect(search).toContain("{nothingNear && nearby?.(true)}");
    expect(search).toContain("{!nothingNear && nearby?.(false)}");
    expect(search).toMatch(/results\.length === 0 \? \(\s*<>\s*\{nearby\?\.\(true\)\}/);
    expect(read("src/pages/PublicListings.tsx")).toContain("nearby={alsoNearby}");
  });
  it("l'entrée Sorties est toujours là, avec son nombre quand il y en a", () => {
    expect(read("src/components/listings/OnlineTypes.tsx")).toContain('{ key: "outings", label: withCount("Sorties", data?.outings.length), to: "/sorties" }');
  });
  it("les villes s'accordent dans l'entraide", () => {
    expect([ofCity("Annecy"), ofCity("Lyon"), ofCity("Le Mans")]).toEqual(["d'Annecy", "de Lyon", "du Mans"]);
    expect(read("src/pages/EntraideHub.tsx")).not.toMatch(/ de (\$)?\{placeCity\}/);
  });
});
