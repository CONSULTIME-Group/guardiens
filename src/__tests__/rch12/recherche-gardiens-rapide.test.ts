/**
 * Lot RCH12 (12/12/2026) : recherche de gardiens en nombre fixe de requêtes,
 * repli de géocodage hors du chemin de la première carte.
 */
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { readAllPages } from "@/lib/sitterSearchEnrichment";

const read = (f: string) => readFileSync(f, "utf8");
const owner = read("src/components/search/SearchOwner.tsx");
const lib = read("src/lib/sitterSearchEnrichment.ts");
const pool = read("src/lib/sitterSearch.ts");

describe("RCH12 lecture d'une source entière", () => {
  it("lit par pages de 1 000, deux à la fois, et s'arrête à la page incomplète", async () => {
    const calls: Array<[number, number]> = [];
    const total = 2300;
    const res = await readAllPages(async (from, to) => {
      calls.push([from, to]);
      const n = Math.max(0, Math.min(to, total - 1) - from + 1);
      return { data: Array.from({ length: n }, (_, i) => from + i), error: null };
    });
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(total);
    expect(calls).toEqual([[0, 999], [1000, 1999], [2000, 2999], [3000, 3999]]);
  });

  it("une page en erreur rend la source en erreur", async () => {
    const res = await readAllPages(async (from) => (from === 0 ? { data: [1], error: null } : { data: null, error: { message: "boom" } }));
    expect(res.data).toBeNull();
    expect(res.error).toEqual({ message: "boom" });
  });
});

describe("RCH12 recherche de gardiens", () => {
  it("aucune source d'enrichissement lue par lots d'identifiants pour tout le vivier", () => {
    for (const source of ["public_badge_attributions", "public_emergency_sitter_profiles", "reviews", "public_responsiveness", "public_profiles", "sitter_profiles_affinity"]) {
      expect(owner).not.toContain(`supabase.from("${source}")`);
    }
    expect(owner).toContain("const enrichmentPromise = fetchPopulationEnrichment();");
    expect(owner).toContain("viewerOwner ? fetchAffinityRows() : Promise.resolve(null)");
    expect(lib).toContain('.from("sitter_profiles_affinity")');
  });

  it("galerie lue pour les cartes affichées seulement", () => {
    expect(owner).toContain("const shownIds = useMemo(() => results.slice(0, visibleCount)");
    expect(owner).toContain("const idChunks = chunkArray(missing, 100);");
    expect(owner).toContain("photos={cardPhotos(s)}");
  });

  it("le repli de géocodage ne retient la liste que 300 ms", () => {
    expect(owner).toContain("setTimeout(() => resolve(false), 300)");
    expect(owner).toContain("if (!fallbackInTime) {");
    expect(owner).not.toContain("GEOCODE_CONCURRENCY");
  });

  it("une seule recherche au chargement, sans attente pour la première", () => {
    expect(owner).toContain("if (!initialLoaded || viewerOwnerLoading) return;");
    expect(owner).toContain("searchSeqRef.current === 0 ? 0 : 400");
  });

  it("vivier lu deux pages à la fois", () => {
    expect(pool).toContain("await Promise.all([readPage(page), readPage(page + 1)])");
  });

  it("jalon FIRST_CARD mesuré sur /recherche-gardiens seulement", () => {
    expect(owner).toContain('location.pathname.startsWith("/recherche-gardiens")');
    expect(owner).toMatch(/markMilestone\("FIRST_CARD", \{\s*sitters_loaded: rawResults\.length/);
  });

  it("ponctuation des fichiers du lot", () => {
    for (const src of [owner, lib]) expect(src).not.toMatch(/[–—]/);
  });
});
