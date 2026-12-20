/**
 * Lot SLUG1 (20/12/2026) : ancienne adresse d'une annonce renommée redirigée en 301,
 * /balades vers /guides. Relevé Cloudflare du 20/12 : Googlebot recevait une 404 sur
 * /annonces/gardien-ne-pour-3-semaines-…-1cb120, devenue …-4-semaines-…-1cb120.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { movedSlug, sitIdRange, sitSlugSuffix } from "@/lib/sitSlugSuffix";

const OLD = "gardien-ne-pour-3-semaines-dans-un-village-aux-portes-de-nim-rodilhan-1cb120";
const NEW = "gardien-ne-pour-4-semaines-dans-un-village-aux-portes-de-nim-rodilhan-1cb120";

describe("SLUG1, suffixe d'une annonce", () => {
  it("lit les 6 derniers signes, en minuscules, et rien sans suffixe", () => {
    expect(sitSlugSuffix(OLD)).toBe("1cb120");
    expect(sitSlugSuffix("garde-ABCDEF")).toBe("abcdef");
    expect(sitSlugSuffix("garde-a-lyon")).toBeNull();
    expect(sitSlugSuffix("garde-12345")).toBeNull();
    expect(sitSlugSuffix("garde-1cb12g")).toBeNull();
  });

  it("bornes d'identifiant sur le premier groupe de 8 signes", () => {
    expect(sitIdRange("1cb120")).toEqual([
      "1cb12000-0000-0000-0000-000000000000",
      "1cb120ff-ffff-ffff-ffff-ffffffffffff",
    ]);
  });

  it("redirige seulement vers une seule annonce, autre adresse, même suffixe", () => {
    expect(movedSlug(OLD, [{ slug: NEW }])).toBe(NEW);
    expect(movedSlug(OLD, [{ slug: OLD }])).toBeNull();
    expect(movedSlug(OLD, [])).toBeNull();
    expect(movedSlug(OLD, null)).toBeNull();
    expect(movedSlug(OLD, [{ slug: NEW }, { slug: "autre-1cb120" }])).toBeNull();
    expect(movedSlug(OLD, [{ slug: null }])).toBeNull();
    expect(movedSlug(OLD, [{ slug: "autre-annonce-2ab3c4" }])).toBeNull();
  });
});

describe("SLUG1, branchements", () => {
  const page = readFileSync("src/pages/PublicSitDetail.tsx", "utf8");
  it("la fiche cherche l'annonce par son suffixe quand l'adresse est inconnue, puis redirige", () => {
    expect(page).toMatch(/sitSlugSuffix\(param\)/);
    expect(page).toMatch(/\.gte\("id", lo\)\.lte\("id", hi\)\.limit\(2\)/);
    expect(page).toMatch(/if \(!bundle\.sit && bundle\.redirectSlug\)/);
    // Le rendu serveur passe par LegacyProjetRedirect : 301 avec Location.
    expect(page).toMatch(/if \(canonicalRedirect\) return <LegacyProjetRedirect/);
  });
  it("/balades mène aux guides", () => {
    const route = readFileSync("src/routes/balades/index.tsx", "utf8");
    expect(route).toMatch(/createFileRoute\("\/balades\/"\)/);
    expect(route).toMatch(/<Navigate to="\/guides" replace \/>/);
    expect(readFileSync("src/routeTree.gen.ts", "utf8")).toMatch(/from '\.\/routes\/balades\/index'/);
  });
});
