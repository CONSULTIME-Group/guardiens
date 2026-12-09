/**
 * Lot CLE5b2b (09/12/2026) : balades sur la page ville et les articles,
 * fiches indexables au sitemap, carte « Le carnet de balades », quête
 * « Partagez votre balade ». Base : chaîne PGlite scripts/test-cle5b2-balades-membres.mjs.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readWalkSitemap } from "../../../supabase/functions/_shared/sitemap-data.js";
import { questHref, questWhy } from "@/lib/keysQuests";

const read = (p: string) => readFileSync(p, "utf8");
const migration = read("drizzle/migrations/0219_cle5b2b_balades_suite.sql");

describe("migration 0219", () => {
  it("garde les fonctions d'origine sous _base et les appelle", () => {
    for (const [fn, sig] of [
      ["keys_card_conditions", "uuid"],
      ["keys_quest_candidates", "uuid, date"],
      ["keys_quest_profile_done", "uuid, text, date"],
    ]) {
      expect(migration).toContain(`ALTER FUNCTION public.${fn}(${sig}) RENAME TO ${fn}_base;`);
      expect(migration).toContain(`public.${fn}_base(`);
    }
  });

  it("vue du sitemap en lecture seule, même seuil que la fiche", () => {
    expect(migration).toMatch(/char_length\(w\.body\) >= 300 AND cardinality\(w\.photos\) >= 1/);
    expect(migration).toContain("GRANT SELECT ON public.public_walk_sitemap TO anon, authenticated;");
    expect(migration).toContain("REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_walk_sitemap FROM anon, authenticated;");
  });

  it("aucune écriture sans WHERE", () => {
    expect(migration).toMatch(/UPDATE public\.keys_cards SET active = true WHERE code = 'carnet_de_balades';/);
  });
});

describe("sitemap des balades", () => {
  it("une fiche par ligne de la vue, date de relecture", async () => {
    const readAll = async () => [{ guide_slug: "lyon", slug: "du-rosaire-82bdc8", reviewed_at: "2026-12-09T18:00:00Z" }];
    const out = await readWalkSitemap(readAll, new Date("2026-12-10T00:00:00Z"));
    expect(out).toEqual([{ loc: "/guides/lyon/balades/du-rosaire-82bdc8", lastmod: "2026-12-09", changefreq: "monthly", priority: "0.6" }]);
  });

  it("vue illisible : aucune fiche, le build passe", async () => {
    const readAll = async () => { throw new Error("relation does not exist"); };
    expect(await readWalkSitemap(readAll)).toEqual([]);
  });
});

describe("quête Partagez votre balade", () => {
  const quest = { code: "partager_balade", why: "catalogue", cta_href: "/balades/partager?ville={guide_slug}", context: { guide_slug: "lyon", city: "lyon" } };
  it("lien vers le guide de la ville et phrase de la ville", () => {
    expect(questHref(quest)).toBe("/balades/partager?ville=lyon");
    expect(questWhy(quest)).toBe("Le parcours que vous aimez faire avec un chien rejoint le guide de Lyon, après relecture.");
  });
});

describe("blocs balades", () => {
  it("page ville et article lisent le guide de la commune", () => {
    expect(read("src/pages/CityPage.tsx")).toMatch(/<NearbyWalksBlock guideSlug=\{cityGuide\.slug\} city=\{cityGuide\.city\} source="city_page" \/>/);
    expect(read("src/pages/ArticleDetail.tsx")).toMatch(/<NearbyWalksBlock guideSlug=\{cityGuideSlug\} city=\{article\.city\} source="article" \/>/);
  });

  it("rien tant qu'aucune balade n'est publiée", () => {
    const src = read("src/components/walks/GuideWalksBlock.tsx");
    const i = src.indexOf("export function NearbyWalksBlock");
    expect(src.slice(i)).toContain("if (walks.length === 0) return null;");
  });
});

describe("balades dans la copie Prerender", () => {
  it("guide, page ville et article attendent la lecture des balades", () => {
    expect(read("src/pages/GuideDetail.tsx")).toMatch(/placesLoaded && !walksPending\(guide\.slug, guideWalks\)/);
    expect(read("src/pages/CityPage.tsx")).toMatch(/walksPending\(cityGuide\?\.slug, nearbyWalks\)( \|\| coinPending\(cityGuide\?\.slug, cityCoin\))?\) return;/);
    expect(read("src/pages/ArticleDetail.tsx")).toMatch(/ready=\{cityLookupDone && !contentStatsLoading && !walksPending\(cityGuideSlug, articleWalks\)\}/);
  });
});
