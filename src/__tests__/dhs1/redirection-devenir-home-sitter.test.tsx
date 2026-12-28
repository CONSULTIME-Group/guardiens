/**
 * Lot DHS1 (29/11/2026) : /devenir-home-sitter doublait l'article
 * « Devenir home sitter en France » sur la même requête. Une seule page par question :
 * 301 vers l'article pour les robots, liens internes, sitemap, llms.txt et Alma alignés.
 */
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { legacyAppSource } from "@/test/legacyAppSource";

const ARTICLE = "/actualites/comment-devenir-home-sitter-france-guide-debutant";

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "__tests__") continue;
      walk(p, out);
    } else if (/\.(tsx?|jsx?)$/.test(name)) out.push(p);
  }
  return out;
}

describe("DHS1, une seule page pour devenir home sitter", () => {
  it("la page statique est retirée et l'ancienne adresse redirige en 301 vers l'article", () => {
    expect(existsSync("src/pages/DevenirHomeSitter.tsx")).toBe(false);
    const app = legacyAppSource();
    expect(app).toContain(`const DEVENIR_HOME_SITTER_ARTICLE = "${ARTICLE}";`);
    expect(app).toContain('<Route path="/devenir-home-sitter" element={<RedirectDevenirHomeSitter />} />');
    const block = app.slice(app.indexOf("const RedirectDevenirHomeSitter"), app.indexOf("const PublicOnlyRoute"));
    expect(block).toContain("<LegacyProjetRedirect");
    expect(block).toContain("target={DEVENIR_HOME_SITTER_ARTICLE}");
    expect(block).toContain("location.search");
  });

  it("aucun lien du site ne mène plus à /devenir-home-sitter", () => {
    const offenders = walk("src").filter((f) => /to=["{`]+\/devenir-home-sitter/.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
    const footer = readFileSync("src/components/layout/PublicFooter.tsx", "utf8");
    expect(footer).toContain(`to: "${ARTICLE}"`);
  });

  it("sitemap, routes et llms.txt citent l'article seul", () => {
    expect(readFileSync("src/data/siteRoutes.ts", "utf8")).not.toContain('path: "/devenir-home-sitter"');
    expect(readFileSync("public/sitemap.xml", "utf8")).not.toContain("guardiens.fr/devenir-home-sitter<");
    expect(readFileSync("public/sitemap-routes.json", "utf8")).not.toContain('"/devenir-home-sitter"');
    const llms = readFileSync("public/llms.txt", "utf8");
    expect(llms).not.toContain("](/devenir-home-sitter)");
    expect(llms).toContain(`](${ARTICLE})`);
  });

  it("Alma décrit l'article, son lien passe par la redirection", () => {
    const k = readFileSync("supabase/functions/_shared/alma-site-knowledge.ts", "utf8");
    const entry = k.slice(k.indexOf('key: "devenir_gardien"'), k.indexOf('key: "gardiennage_quebec"'));
    expect(entry).toContain('path: "/devenir-home-sitter"');
    expect(entry).toContain("Devenir home sitter en France");
    // Lot INV1 : la version a avancé depuis, elle reste au moins celle du lot DHS1.
    const version = readFileSync("supabase/functions/_shared/alma-version.ts", "utf8").match(/"(\d{4}-\d{2}-\d{2})\./)?.[1] ?? "";
    expect(version >= "2026-11-29").toBe(true);
  });
});
