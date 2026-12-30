// Lot SIT1 (27/12/2026) : le sitemap annonce aussi les changements faits dans
// le code (gabarit des pages villes, page guide).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { GUIDE_WITNESSES } from "@/lib/guideMeta";
import { collectSitemapData } from "../../../supabase/functions/_shared/sitemap-data.js";
import { createSitemapDocument, validateRoutesConfig } from "../../../supabase/functions/sitemap/live.js";

const today = new Date("2026-12-27T12:00:00Z");
const page = (loc: string) => ({ loc, indexable: true, changefreq: "weekly", priority: "0.9" });
const base = { version: 1, siteUrl: "https://guardiens.fr", staticPages: [page("/"), page("/house-sitting")], cityLandingPages: ["lyon"] };
const contentDates = { cityTemplate: "2026-12-27", pages: { "/house-sitting": "2026-12-26" } };
const sources = (over: Record<string, any[]> = {}) => ({
  ...Object.fromEntries(["articles", "seoCity", "guides", "depts", "breeds", "profiles", "sits", "entraideMissions", "projetMissions", "associations", "entraideCities"].map((k) => [k, []])),
  ...over,
});
const city = (slug: string, lastmod: string | null) => ({ loc: `/house-sitting/${slug}`, lastmod, changefreq: "weekly", priority: "0.8" });
const dateOf = (config: any, collections: any, loc: string, now = today) =>
  createSitemapDocument(config, collections, now).entries.find((e: any) => e.loc === loc)?.lastmod;

describe("SIT1, dates portées par le code", () => {
  const config = { ...base, contentDates };

  it("une ville au texte ancien ou sans date prend celle du gabarit", () => {
    const c = sources({ seoCity: [city("annecy", "2026-11-16"), city("brest", null)] });
    for (const slug of ["annecy", "brest", "lyon"]) expect(dateOf(config, c, `/house-sitting/${slug}`), slug).toBe("2026-12-27");
  });

  it("un texte de ville plus récent que le gabarit garde sa date", () => {
    const later = new Date("2027-01-10T12:00:00Z");
    expect(dateOf(config, sources({ seoCity: [city("lyon", "2027-01-05")] }), "/house-sitting/lyon", later)).toBe("2027-01-05");
  });

  it("la page guide a sa date, une page sans date connue reste sans date", () => {
    expect(dateOf(config, sources(), "/house-sitting")).toBe("2026-12-26");
    expect(dateOf(config, sources(), "/")).toBeNull();
  });

  it("le gabarit des villes ne change la date d'aucune autre famille", () => {
    const c = sources({ articles: [{ loc: "/actualites/a", lastmod: "2026-10-01", changefreq: "monthly", priority: "0.6" }] });
    expect(dateOf(config, c, "/actualites/a")).toBe("2026-10-01");
  });

  it("une date future est écartée, un inventaire sans dates reste valable", () => {
    const early = new Date("2026-12-20T12:00:00Z");
    const c = sources({ seoCity: [city("annecy", "2026-11-16")] });
    expect(dateOf(config, c, "/house-sitting/annecy", early)).toBe("2026-11-16");
    expect(dateOf(base, c, "/house-sitting/annecy")).toBe("2026-11-16");
  });

  it("une date mal écrite est refusée", () => {
    expect(() => validateRoutesConfig({ ...base, contentDates: { cityTemplate: "27/12/2026", pages: {} } })).toThrow();
    expect(() => validateRoutesConfig({ ...base, contentDates: { pages: { "/": "hier" } } })).toThrow();
  });

  it("l'inventaire publié porte les dates du fichier, pour des pages qui existent", () => {
    const inventory = JSON.parse(readFileSync("public/sitemap-routes.json", "utf8"));
    const source = JSON.parse(readFileSync("src/data/pageContentDates.json", "utf8"));
    expect(inventory.contentDates).toEqual(source);
    const locs = inventory.staticPages.map((p: any) => p.loc);
    for (const loc of Object.keys(source.pages)) expect(locs).toContain(loc);
    expect(validateRoutesConfig(inventory)).toBe(inventory);
  });
});

describe("GSIT1, date des guides de ville", () => {
  const guide = (slug: string, lastmod: string | null) => ({ loc: `/guides/${slug}`, lastmod, changefreq: "weekly", priority: "0.7" });
  const config = { ...base, contentDates: { ...contentDates, guides: { lyon: "2026-12-20" } } };

  it("un guide écrit dans le code prend sa date, les autres gardent la leur", () => {
    const c = sources({ guides: [guide("lyon", "2026-10-14"), guide("roanne", "2026-10-14")] });
    expect(dateOf(config, c, "/guides/lyon")).toBe("2026-12-20");
    expect(dateOf(config, c, "/guides/roanne")).toBe("2026-10-14");
  });

  it("la date de contenu l'emporte sur celle des lieux, et la colonne peut encore manquer", async () => {
    const row = { id: "1", slug: "barjols", places_sourced_at: "2026-10-14T02:00:00Z" };
    const lire = async (withColumn: boolean) => {
      const data = await collectSitemapData({
        today,
        readAll: async (source: string, _t: string, columns: string) => {
          if (source !== "city_guides") return [];
          if (columns.includes("content_updated_at") && !withColumn) throw new Error("column does not exist");
          return [withColumn ? { ...row, content_updated_at: "2026-12-26T11:44:00Z" } : row];
        },
        fetchOrCache: async (_k: string, _c: unknown, _p: unknown, fetcher: any, builder: any) => builder(await fetcher()),
        maxUpdatedAtWithCount: async () => null,
      } as any);
      return data.guides[0].lastmod;
    };
    expect(await lire(true)).toBe("2026-12-26");
    expect(await lire(false)).toBe("2026-10-14");
  });

  it("chaque guide daté dans le code y est écrit, aucun témoin n'est daté", () => {
    const { guides } = JSON.parse(readFileSync("src/data/pageContentDates.json", "utf8"));
    expect(Object.keys(guides).sort()).toEqual(Object.keys(GUIDE_OVERRIDES).sort());
    for (const s of GUIDE_WITNESSES) expect(guides[s]).toBeUndefined();
  });

  it("une date de guide mal écrite est refusée", () => {
    expect(() => validateRoutesConfig({ ...base, contentDates: { pages: {}, guides: { lyon: "hier" } } })).toThrow();
  });
});
