// Lot ART4 (26/12/2026) : la page publique lit des colonnes nommées et donne
// les vraies dates de parution et de changement de contenu.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PUBLIC_ARTICLE_COLUMNS, articleModifiedAt, articlePublishedAt } from "@/pages/ArticleDetail";
import {
  EMPTY_HOME_WINTER_ARTICLE_SLUG,
  GUIDE_ARTICLE_SLUGS,
  OWNER_GUIDE_ARTICLE_SLUGS,
  POLICE_WATCH_OWNER_ARTICLE_SLUG,
  RETIREES_OWNER_ARTICLE_SLUG,
  SECOND_HOME_OWNER_ARTICLE_SLUG,
} from "@/components/articles/ArticleRenderer";

const page = readFileSync(resolve(process.cwd(), "src/pages/ArticleDetail.tsx"), "utf8");

describe("ART4, lecture publique d'un article", () => {
  it("laisse les notes internes hors de la page", () => {
    expect(PUBLIC_ARTICLE_COLUMNS).not.toContain("admin_notes");
    expect(page).not.toMatch(/\.select\(["']\*["']\)/);
  });

  it("lit toutes les colonnes que la page affiche", () => {
    const lues = PUBLIC_ARTICLE_COLUMNS.split(", ");
    const affichees = [...new Set([...page.matchAll(/\barticle\.([a-z_]+)/g)].map((m) => m[1]))]
      .filter((c) => /_/.test(c) || ["title", "content", "excerpt", "tags", "city", "region", "category", "slug"].includes(c));
    for (const c of affichees) expect(lues).toContain(c);
  });
});

describe("ART4, dates d'un article", () => {
  const a = {
    created_at: "2026-10-01T08:00:00Z",
    published_at: "2026-12-26T08:00:00Z",
    updated_at: "2026-12-30T08:00:00Z",
    content_updated_at: "2026-12-27T08:00:00Z",
  };
  it("prend la parution, puis la création", () => {
    expect(articlePublishedAt(a)).toBe(a.published_at);
    expect(articlePublishedAt({ ...a, published_at: null })).toBe(a.created_at);
  });
  it("prend le dernier changement de contenu, puis la mise à jour technique", () => {
    expect(articleModifiedAt(a)).toBe(a.content_updated_at);
    expect(articleModifiedAt({ ...a, content_updated_at: null })).toBe(a.updated_at);
  });
});

describe("ART4, guides propriétaires", () => {
  it.each([RETIREES_OWNER_ARTICLE_SLUG, SECOND_HOME_OWNER_ARTICLE_SLUG, EMPTY_HOME_WINTER_ARTICLE_SLUG, POLICE_WATCH_OWNER_ARTICLE_SLUG])(
    "%s porte le gabarit et le bouton de publication",
    (slug) => {
      expect(GUIDE_ARTICLE_SLUGS.has(slug)).toBe(true);
      expect(OWNER_GUIDE_ARTICLE_SLUGS.has(slug)).toBe(true);
    },
  );
});
