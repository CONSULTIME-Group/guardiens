// Lot LM2 (04/12/2026) : le sitemap donne une date lastmod fiable aux
// articles du journal. La date vient de content_updated_at, posée par le
// déclencheur de la migration 0196 quand le contenu ou l'état d'indexation
// change, jamais sur une remise en file Prerender (seo_dirty_at), qui fait
// bouger updated_at.
import { beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Blob as NodeBlob, File as NodeFile } from "node:buffer";
import { PGlite } from "@electric-sql/pglite";
import { collectSitemapData } from "../../../supabase/functions/_shared/sitemap-data.js";
import { createSitemapDocument } from "../../../supabase/functions/sitemap/live.js";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const MIGRATION = "drizzle/migrations/0196_lm2_date_contenu_articles.sql";
const BACKFILL = "scripts/seo-lm2-rattrapage-04-12-2026.sql";

describe("LM2, migration 0196 : date de contenu des articles", () => {
  let db: PGlite;
  const dateOf = async (slug: string) =>
    (await db.query<{ d: string | null }>("SELECT content_updated_at::text AS d FROM articles WHERE slug = $1", [slug])).rows[0].d;

  beforeAll(async () => {
    // Sous jsdom, Blob et File sont ceux de jsdom, sans arrayBuffer : PGlite
    // ne peut pas lire son paquet de données. On lui prête ceux de Node le
    // temps du démarrage.
    const jsdomBlob = globalThis.Blob;
    const jsdomFile = globalThis.File;
    globalThis.Blob = NodeBlob as unknown as typeof Blob;
    globalThis.File = NodeFile as unknown as typeof File;
    try {
      db = new PGlite();
      await db.waitReady;
    } finally {
      globalThis.Blob = jsdomBlob;
      globalThis.File = jsdomFile;
    }
    await db.exec(`
      CREATE TABLE public.articles (
        id serial PRIMARY KEY, slug text, title text, excerpt text, content text,
        cover_image_url text, hero_image_alt text, category text, tags text[], author_name text,
        meta_title text, meta_description text, canonical_url text, internal_links jsonb,
        published boolean, published_at timestamptz, noindex boolean, seo_dirty_at timestamptz,
        admin_notes text, updated_at timestamptz DEFAULT now()
      );
      INSERT INTO public.articles (slug, title, content, published, noindex)
      VALUES ('ancien', 'Ancien', 'texte', true, false);
    `);
    await db.exec(read(MIGRATION));
  });

  it("une ligne existante garde une date vide : aucun lastmod inventé", async () => {
    expect(await dateOf("ancien")).toBeNull();
  });

  it("une remise en file Prerender laisse la date intacte", async () => {
    await db.exec("UPDATE articles SET seo_dirty_at = now(), updated_at = now(), admin_notes = 'note', tags = ARRAY['x'] WHERE slug = 'ancien'");
    expect(await dateOf("ancien")).toBeNull();
  });

  it("un changement de texte, de meta, d'image ou de liens avance la date", async () => {
    for (const col of ["content", "title", "excerpt", "meta_title", "meta_description", "cover_image_url", "hero_image_alt", "canonical_url"]) {
      await db.exec("UPDATE articles SET content_updated_at = '2026-01-01T00:00:00Z' WHERE slug = 'ancien'");
      await db.exec(`UPDATE articles SET ${col} = 'nouveau ${col}' WHERE slug = 'ancien'`);
      expect((await dateOf("ancien"))!.startsWith("2026-01-01"), col).toBe(false);
    }
    await db.exec("UPDATE articles SET content_updated_at = '2026-01-01T00:00:00Z' WHERE slug = 'ancien'");
    await db.exec(`UPDATE articles SET internal_links = '["/races/x"]'::jsonb WHERE slug = 'ancien'`);
    expect((await dateOf("ancien"))!.startsWith("2026-01-01")).toBe(false);
  });

  it("une sortie ou un retour dans l'index avance la date", async () => {
    await db.exec("UPDATE articles SET content_updated_at = '2026-01-01T00:00:00Z' WHERE slug = 'ancien'");
    await db.exec("UPDATE articles SET noindex = true WHERE slug = 'ancien'");
    expect((await dateOf("ancien"))!.startsWith("2026-01-01")).toBe(false);
  });

  it("une écriture identique laisse la date intacte", async () => {
    await db.exec("UPDATE articles SET content_updated_at = '2026-01-01T00:00:00Z' WHERE slug = 'ancien'");
    await db.exec("UPDATE articles SET content = content, title = title, published = true WHERE slug = 'ancien'");
    expect((await dateOf("ancien"))!.startsWith("2026-01-01")).toBe(true);
  });

  it("un article créé reçoit sa date de création", async () => {
    await db.exec("INSERT INTO articles (slug, title, published) VALUES ('nouveau', 'Nouveau', false)");
    expect(await dateOf("nouveau")).not.toBeNull();
  });

  it("la migration se rejoue sans erreur et garde les dates", async () => {
    const before = await dateOf("nouveau");
    await db.exec(read(MIGRATION));
    expect(await dateOf("nouveau")).toBe(before);
  });

  it("le déclencheur passe après les autres déclencheurs BEFORE (nom en zz_)", () => {
    expect(read(MIGRATION)).toContain("CREATE TRIGGER zz_articles_content_date");
    expect(read(MIGRATION)).toContain("lm2_date_contenu_articles");
  });
});

describe("LM2, rattrapage sur preuves", () => {
  const sql = read(BACKFILL);

  it("ne pose une date que sur une ligne encore vide", () => {
    expect(sql).toContain("AND a.content_updated_at IS NULL");
  });

  it("ne lit jamais updated_at, qui bouge sans changement de contenu", () => {
    expect(sql.split("content_updated_at").join("")).not.toContain("updated_at");
  });

  it("n'écrit aucune date dans le futur", () => {
    expect(sql).toContain("published_at <= now()");
  });
});

describe("LM2, sitemap : lastmod des articles", () => {
  const config = { version: 1, siteUrl: "https://guardiens.fr", staticPages: [{ loc: "/", indexable: true, changefreq: "daily", priority: "1.0" }], cityLandingPages: ["lyon"] };
  const today = new Date("2026-12-04T12:00:00Z");
  const collect = (articles: any[]) => collectSitemapData({
    today, cache: {}, maxUpdatedAtWithCount: () => null,
    fetchOrCache: async (_k: string, _c: object, _p: unknown, fetcher: () => Promise<any[]>, builder: (rows: any[]) => any[]) => builder(await fetcher()),
    readAll: async (_source: string, table: string) => (table === "articles" ? articles : []),
  });
  const entry = async (row: any) => {
    const doc = createSitemapDocument(config, await collect([{ id: "a", category: "guide", canonical_url: null, published: true, noindex: false, ...row }]), today);
    return { entry: doc.entries.find((e: any) => e.loc === `/actualites/${row.slug}`), xml: doc.xml };
  };

  it("une date de contenu devient le lastmod de l'article", async () => {
    const { entry: e, xml } = await entry({ slug: "garde-chat-domicile-house-sitting", content_updated_at: "2026-11-29T11:00:00+00:00", updated_at: "2026-12-03T05:00:00Z" });
    expect(e.lastmod).toBe("2026-11-29");
    expect(xml).toContain("<loc>https://guardiens.fr/actualites/garde-chat-domicile-house-sitting</loc>\n    <lastmod>2026-11-29</lastmod>");
  });

  it("sans date de contenu, lastmod est omis, même avec updated_at", async () => {
    const { entry: e } = await entry({ slug: "checklist-partir-vacances-animaux", content_updated_at: null, updated_at: "2026-11-12T04:00:00Z" });
    expect(e.lastmod).toBeNull();
  });

  it("une date dans le futur est écartée", async () => {
    const { entry: e } = await entry({ slug: "a-venir", content_updated_at: "2026-12-20T00:00:00Z" });
    expect(e.lastmod).toBeNull();
  });
});

describe("LM2, câblage", () => {
  const data = read("supabase/functions/_shared/sitemap-data.js");

  it("la lecture des articles demande content_updated_at et l'emploie pour lastmod", () => {
    expect(data).toContain('readAll("articles", "articles", "id, slug, category, canonical_url, updated_at, published_at, content_updated_at"');
    expect(data).toContain("lastmod: normalizeLastmod(a.content_updated_at, today)");
    expect(data).toContain('"articles_v2", cache,');
  });

  it("updated_at ne sert jamais de lastmod aux articles", () => {
    expect(data).not.toMatch(/lastmod: normalizeLastmod\(a\.updated_at/);
  });

  it("la migration porte son contrat de production", () => {
    const manifest = JSON.parse(read("scripts/db/production-contracts.json"));
    const contract = manifest.contracts.find((c: any) => c.migration === "0196_lm2_date_contenu_articles.sql");
    expect(contract?.checks.map((c: any) => c.name)).toEqual(["colonne_date_contenu", "fonction_date_contenu", "declencheur_date_contenu"]);
  });
});
