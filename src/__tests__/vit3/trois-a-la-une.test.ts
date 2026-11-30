import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { composeHomeListings } from "@/components/landing/LiveListingsStrip";
import { HOME_FEATURED_MAX, isFeaturedLimitError } from "@/lib/homeFeatured";

/**
 * Lot VIT3 (29/11/2026, « option B » de Jérémie) : l'admin met à la une de
 * la home jusqu'à trois annonces, les plus belles maisons, choisies à la main.
 */
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

type Listing = Parameters<typeof composeHomeListings>[0][number];
const NOW = Date.parse("2026-11-29T12:00:00Z");
const daysAgo = (n: number) => new Date(NOW - n * 86_400_000).toISOString();
const guard = (id: string, extra: Partial<Listing> = {}): Listing => ({
  id, kind: "garde", title: id, city: "Lyon", date: null, endDate: null,
  photo: "https://example.test/p.jpg", href: `/${id}`, latitude: null, longitude: null,
  distance: null, photoCount: 12, createdAt: daysAgo(1), country: "FR", ownerId: `owner-${id}`, ...extra,
});

describe("VIT3 : trois annonces à la une", () => {
  it("le plafond est de trois, côté site comme côté base", () => {
    expect(HOME_FEATURED_MAX).toBe(3);
    const sql = read("drizzle/migrations/0187_vit3_trois_a_la_une.sql");
    expect(sql).toContain("vit3_trois_a_la_une");
    expect(sql).toContain("vit2_a_la_une");
    expect(sql).toMatch(/count\(\*\) FROM public\.home_featured_sit\) >= 3/);
    expect(sql).not.toContain("sit_id <> p_sit");
    expect(sql).toContain("HINT = 'home_featured_limit'");
  });

  it("le refus de la quatrième épingle est reconnu", () => {
    expect(isFeaturedLimitError({ message: "featured_limit", hint: "home_featured_limit" })).toBe(true);
    expect(isFeaturedLimitError({ message: "sit_not_published" })).toBe(false);
    expect(isFeaturedLimitError(null)).toBe(false);
  });

  it("les trois annonces épinglées ouvrent la vitrine nationale, même anciennes et peu illustrées", () => {
    const others = Array.from({ length: 6 }, (_, i) => guard(`recente-${i}`));
    const pinned = ["a", "b", "c"].map((id) => guard(`epinglee-${id}`, { featured: true, photoCount: 1, createdAt: daysAgo(60) }));
    const result = composeHomeListings([...others, ...pinned], [], null, NOW);
    expect(result.slice(0, 3).map((l) => l.id).sort()).toEqual(["epinglee-a", "epinglee-b", "epinglee-c"]);
  });

  it("le hook partagé suit plusieurs épingles et explique le plafond", () => {
    const src = read("src/hooks/useHomeFeatured.ts");
    expect(src).toContain("useState<Set<string>>");
    expect(src).toContain("isFeaturedLimitError(error)");
    expect(src).toContain("annonces sont déjà à la une. Retirez-en une pour épingler celle-ci.");
    expect(src).toContain('rpc("admin_set_home_featured"');
  });

  it("VIT3b : le geste vit dans le menu de la page Annonces, là où sont les annonces publiées", () => {
    const listings = read("src/pages/admin/AdminListings.tsx");
    expect(listings).toContain("useHomeFeatured()");
    expect(listings).toContain('data-testid="menu-home-featured"');
    expect(listings).toContain("Mettre à la une de la home (${HOME_FEATURED_MAX} au plus)");
    expect(listings).toContain('data-testid="listing-home-featured"');
    // Lot ANN-7 : une seule pastille, posée sur la vignette commune à la ligne et à la carte.
    expect(listings.match(/data-testid="listing-home-featured"/g)).toHaveLength(1);
    expect(listings.slice(listings.indexOf("const coverThumb"), listings.indexOf("const rowPlan"))).toContain('data-testid="listing-home-featured"');
    // Lot GAR1 (30/11/2026) : la page Gardes ne lit plus d'annonce publiée, l'étoile y était morte et en sort.
    const sits = read("src/pages/admin/AdminSitsManagement.tsx");
    expect(sits).not.toContain("useHomeFeatured");
    expect(sits).not.toMatch(/featuredSitId\b/);
  });

  it("le contrat de production de la migration 0187 existe", () => {
    const contracts = JSON.parse(read("scripts/db/production-contracts.json"));
    const vit3 = contracts.contracts.find((c: { migration: string }) => c.migration === "0187_vit3_trois_a_la_une.sql");
    expect(vit3?.checks.length).toBeGreaterThanOrEqual(4);
  });
});
