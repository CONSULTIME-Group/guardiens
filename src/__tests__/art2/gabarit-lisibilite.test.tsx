import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ArticleRenderer from "@/components/articles/ArticleRenderer";
import { dropEmptyTableHead } from "@/lib/articleTableCards";
import { transformDownloadBlocks, withoutFreeMention } from "@/lib/articleDownloads";

const BLOC = [
  "Avant.",
  "",
  ":::telechargement",
  "- [Livret « Ma maison, mode d'emploi », à remplir (Word, 3 pages)](/telechargements/livret-maison-guardiens.docx)",
  "- [Checklist de départ, à imprimer (PDF, 1 page)](/telechargements/checklist-depart-guardiens.pdf)",
  "",
  "Gratuits, sans inscription. Le livret rassemble contacts et accès.",
  ":::",
  "",
  "Après.",
].join("\n");

function renderArticle(content: string) {
  return render(
    <MemoryRouter>
      <ArticleRenderer content={content} slug="article-de-test-art2" />
    </MemoryRouter>,
  ).container;
}

describe("ART2, cartes de téléchargement", () => {
  it("transforme chaque lien vers /telechargements/ en carte", () => {
    const html = transformDownloadBlocks(BLOC);
    expect(html.match(/class="article-download-item"/g)).toHaveLength(2);
    expect(html).toContain('<span class="article-download-badge">Word</span>');
    expect(html).toContain('<span class="article-download-badge">PDF</span>');
    expect(html).toContain("Word, 3 pages · Gratuit, sans inscription");
    expect(html).toContain('data-download-file="checklist-depart-guardiens.pdf"');
    expect(html).toContain("Modèles gratuits à télécharger");
    expect(html).not.toContain(":::");
  });

  it("ne répète pas la gratuité dans la note", () => {
    expect(withoutFreeMention("Gratuit, sans inscription. Page 1 : la grille.")).toBe("Page 1 : la grille.");
    expect(withoutFreeMention("Gratuite, sans inscription : de l'annonce au retour.")).toBe("De l'annonce au retour.");
    expect(withoutFreeMention("Gratuits, sans inscription.")).toBe("");
  });

  it("laisse tel quel un bloc sans fichier du site", () => {
    const html = transformDownloadBlocks(":::telechargement\n- [Ailleurs](https://exemple.fr/x.pdf)\n:::");
    expect(html).not.toContain("article-download-item");
    expect(html).not.toContain(":::");
  });

  it("garde la carte et l'attribut download après le rendu complet", () => {
    const root = renderArticle(BLOC);
    const items = root.querySelectorAll("a.article-download-item");
    expect(items).toHaveLength(2);
    expect(items[0].getAttribute("href")).toBe("/telechargements/livret-maison-guardiens.docx");
    expect(items[0].hasAttribute("download")).toBe(true);
    expect(root.textContent).toContain("Avant.");
    expect(root.textContent).toContain("Après.");
  });
});

describe("ART2, tableaux clé et valeur", () => {
  it("retire un en-tête sans texte", () => {
    const table =
      "<table><thead><tr><th></th><th> </th></tr></thead><tbody><tr><td>Joueurs</td><td>1 à 6</td></tr></tbody></table>";
    const out = dropEmptyTableHead(table);
    expect(out).not.toContain("<thead");
    expect(out).toContain('class="article-table-keyvalue"');
  });

  it("garde un en-tête qui porte du texte", () => {
    const table = "<table><thead><tr><th>Combinaison</th><th>Points</th></tr></thead><tbody></tbody></table>";
    expect(dropEmptyTableHead(table)).toBe(table);
  });

  it("le rendu d'un tableau « | | | » n'a plus de cellule d'en-tête vide", () => {
    const root = renderArticle("| | |\n|---|---|\n| Joueurs | 1 à 6 |\n| Durée | 30 minutes |\n");
    expect(root.querySelectorAll("th")).toHaveLength(0);
    expect(root.querySelector("table.article-table-keyvalue")).not.toBeNull();
  });
});

describe("ART2, styles", () => {
  const css = readFileSync(resolve(__dirname, "../../styles.css"), "utf8");
  it("pose les styles des cartes, des étapes et du bandeau", () => {
    expect(css).toContain(".article-rich-content a.article-download-item");
    expect(css).toContain("counter-reset: art-step");
    expect(css).toContain(".article-banded-section > h2:first-child");
    expect(css).toContain("table.article-table-keyvalue td:first-child");
  });
  it("la carte offre une cible de 44 px", () => {
    const rule = css.slice(css.indexOf(".article-rich-content a.article-download-item {"));
    expect(rule.slice(0, 400)).toContain("min-height: 44px");
  });
});
