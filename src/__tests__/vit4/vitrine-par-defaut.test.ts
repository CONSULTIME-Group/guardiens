import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { coverBeautyPoints, rankShowcaseGuards } from "@/components/landing/LiveListingsStrip";

/**
 * Lot VIT4 (29/11/2026, « comme tu le sens » de Jérémie) : sans épingle, la
 * vitrine de la home classe d'abord sur la photo de couverture ; les épingles
 * (VIT3) restent devant ; la destination ne fait que départager.
 */
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
type Listing = Parameters<typeof rankShowcaseGuards>[0][number];
const NOW = Date.parse("2026-11-29T12:00:00Z");
const daysAgo = (n: number) => new Date(NOW - n * 86_400_000).toISOString();
const guard = (id: string, extra: Partial<Listing> = {}): Listing => ({
  id, kind: "garde", title: id, city: "Lyon", date: null, endDate: null,
  photo: "https://example.test/p.jpg", href: `/${id}`, latitude: null, longitude: null,
  distance: null, photoCount: 3, createdAt: daysAgo(5), country: "FR", ownerId: `owner-${id}`, ...extra,
});

describe("VIT4 : vitrine par défaut", () => {
  it("paliers de la photo de couverture, neutre sans note", () => {
    expect(coverBeautyPoints(84)).toBe(3);
    expect(coverBeautyPoints(75)).toBe(2);
    expect(coverBeautyPoints(65)).toBe(1);
    expect(coverBeautyPoints(58)).toBe(0);
    expect(coverBeautyPoints(null)).toBe(1);
    expect(coverBeautyPoints(undefined)).toBe(1);
  });

  it("la plus belle couverture passe devant, la destination lointaine ne la double pas", () => {
    const ranked = rankShowcaseGuards([
      guard("papeete", { departementCode: "987" }),
      guard("belle-maison", { coverScore: 84 }),
      guard("photo-moyenne", { coverScore: 55 }),
    ], NOW);
    expect(ranked.map((l) => l.id)).toEqual(["belle-maison", "papeete", "photo-moyenne"]);
  });

  it("une annonce épinglée reste devant la plus belle couverture", () => {
    const ranked = rankShowcaseGuards([
      guard("belle-maison", { coverScore: 95 }),
      guard("epinglee", { featured: true, coverScore: 40, photoCount: 1, createdAt: daysAgo(60) }),
    ], NOW);
    expect(ranked[0].id).toBe("epinglee");
  });

  it("la note est lue dans la même requête que les gardes, par le champ calculé home_cover_score", () => {
    const hook = read("src/hooks/useRecentPublishedSits.ts");
    // Lot RGPD2 : la vue publique porte la note (public.home_cover_score(s) dans 0211).
    expect(hook).toContain("cover_score");
    expect(read("drizzle/migrations/0211_rgpd2_lecture_publique_annonces.sql")).toContain("public.home_cover_score(s) AS cover_score");
    const sql = read("drizzle/migrations/0188_vit4_note_couverture.sql");
    expect(sql).toContain("vit4_note_couverture");
    expect(sql).toContain("s.status = 'published'");
    expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.home_cover_score(public.sits) TO anon, authenticated, service_role;");
    const contracts = JSON.parse(read("scripts/db/production-contracts.json"));
    expect(contracts.contracts.some((c: { migration: string }) => c.migration === "0188_vit4_note_couverture.sql")).toBe(true);
  });
});
