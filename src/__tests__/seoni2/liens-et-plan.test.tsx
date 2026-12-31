// Lot SEO-NI2 (28/12/2026) : Google ne suit plus les liens vers des écrans noindex,
// et le plan du site n'annonce plus un article redirigé.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { isUncrawledTarget, withNofollow } from "@/lib/crawlHints";
import { collectSitemapData } from "../../../supabase/functions/_shared/sitemap-data.js";

const db = vi.hoisted(() => ({ rows: {} as Record<string, any[]>, fail: "" }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (t: string) => ({
      select: () => ({ in: async () => (db.fail === t ? { data: null, error: { message: "panne" } } : { data: db.rows[t] ?? [], error: null }) }),
    }),
  },
}));
import { readIndexableSitterIds } from "@/hooks/useSitterLinkRel";
import DepartmentSitterLinks from "@/components/seo/DepartmentSitterLinks";

// Lot FIC1 : le site écarte toutes les fiches. `fiches.ouvertes` rejoue la règle de fond, prête pour une réouverture.
const fiches = vi.hoisted(() => ({ ouvertes: false }));
vi.mock("@/lib/sitterProfileIndexability.js", async (load) => {
  const real = await load<typeof import("@/lib/sitterProfileIndexability.js")>();
  return { ...real, isSitterProfileIndexable: (i: never) => (fiches.ouvertes ? real.isSitterProfileSubstantial(i) : real.isSitterProfileIndexable(i)) };
});

describe("écrans noindex à paramètre", () => {
  it.each(["/inscription?redirect=%2Fgardiens%2F1", "/login?redirect=/x", "/recherche-gardiens?ville=Lyon", "/balades/partager?ville=valence", "/inscription/?role=owner#haut"])("%s n'est pas suivi", (to) => {
    expect(isUncrawledTarget(to)).toBe(true);
  });
  it.each(["/inscription", "/recherche-gardiens", "/login#a?b=1", "/house-sitting/lyon", "/annonces?ville=Lyon", "?tab=1", "#avis"])("%s reste suivi", (to) => {
    expect(isUncrawledTarget(to)).toBe(false);
  });
  it("garde le rel déjà posé", () => {
    expect(withNofollow("noopener")).toBe("noopener nofollow");
    expect(withNofollow("nofollow")).toBe("nofollow");
    expect(withNofollow()).toBe("nofollow");
  });
});

describe("fiches gardien", () => {
  const bio = "Je garde des maisons et des animaux depuis dix ans, avec calme, soin et des nouvelles chaque jour.";
  beforeEach(() => {
    db.fail = "";
    db.rows = {
      public_profiles: [
        { id: "a", bio, identity_verified: true, role: "sitter" },
        { id: "b", bio: "Bonjour", identity_verified: true, role: "sitter" },
        { id: "c", bio, identity_verified: false, role: "both" },
      ],
      public_sitter_profiles: [],
      public_sitter_gallery_counts: [{ user_id: "c", photo_count: 2 }],
    };
  });

  it("suit la même règle que la fiche et le plan du site", async () => {
    expect(await readIndexableSitterIds(["a", "b", "c"])).toEqual([]);
    fiches.ouvertes = true;
    expect(await readIndexableSitterIds(["a", "b", "c"])).toEqual(["a", "c"]);
    fiches.ouvertes = false;
  });
  it.each(["public_profiles", "public_sitter_profiles", "public_sitter_gallery_counts"])("une panne de %s ne marque aucun lien", async (t) => {
    db.fail = t;
    expect(await readIndexableSitterIds(["a"])).toBeNull();
  });
  it("le lien d'une fiche noindex porte nofollow, l'autre reste suivi", () => {
    const client = new QueryClient();
    client.setQueryData(["sitter-link-rel", "a|b"], ["a"]);
    const rest = { departement_code: "73", identity_verified: false };
    const sitters = [{ id: "b", first_name: "Bea", ...rest }, { id: "a", first_name: "Ana", ...rest }];
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter><DepartmentSitterLinks deptIn="en Savoie" sitters={sitters} total={2} /></MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByRole("link", { name: /Bea/ })).toHaveAttribute("rel", "nofollow");
    expect(screen.getByRole("link", { name: /Ana/ })).not.toHaveAttribute("rel");
  });
});

describe("plan du site", () => {
  it("retire un article redirigé, garde les autres", async () => {
    const article = (slug: string) => ({ id: slug, slug, category: "conseil", canonical_url: null, content_updated_at: null });
    const data = await collectSitemapData({
      readAll: async (_s: string, table: string) => (table === "articles" ? [article("ancien"), article("garde")] : table === "redirects" ? [{ slug_from: "ancien" }] : []),
      fetchOrCache: async (_k: string, _c: unknown, _h: unknown, fetcher: any, builder: any) => builder(await fetcher()),
      maxUpdatedAtWithCount: async () => null,
    } as never);
    expect(data.articles.map((a: any) => a.loc)).toEqual(["/actualites/garde"]);
  });
});

describe("câblage", () => {
  it.each(["src/components/city/CitySittersGrid.tsx", "src/components/seo/DepartmentSitterLinks.tsx", "src/components/profile/sitter/SitterV2Sections.tsx"])("%s marque ses liens de fiche", (f) => {
    const src = readFileSync(resolve(process.cwd(), f), "utf8");
    const links = src.match(/to=\{`\/gardiens\/\$\{s\.id\}`\}/g) ?? [];
    expect(links.length).toBeGreaterThan(0);
    expect(src.match(/to=\{`\/gardiens\/\$\{s\.id\}`\}\s+rel=\{linkRel\(s\.id\)\}/g)).toHaveLength(links.length);
  });
});
