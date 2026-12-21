import { readFileSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Verrou RES1 du 29/11/2026 : les ressources à télécharger (modèles Word à
// remplir, PDF à imprimer) sont servies depuis public/telechargements/ et
// liées par les articles du journal (table articles, lien Markdown).
const DIR = "public/telechargements";
const EXPECTED = [
  "accord-de-garde-guardiens.docx",
  "aide-de-jeu-poker-guardiens.pdf",
  "affichette-entraide-guardiens.pdf",
  "carnet-gardien-guardiens.docx",
  "charte-chantier-guardiens.docx",
  "checklist-depart-guardiens.pdf",
  "feuille-marque-belote-guardiens.pdf",
  "feuille-score-rami-guardiens.pdf",
  "feuille-score-skyjo-guardiens.pdf",
  "feuille-score-uno-guardiens.pdf",
  "fiche-animal-guardiens.docx",
  "grille-yams-guardiens.pdf",
  "livret-maison-guardiens.docx",
  "message-assureur-guardiens.docx",
];

describe("RES1, ressources à télécharger", () => {
  const files = readdirSync(DIR);

  it("chaque ressource liée par un article est présente", () => {
    for (const f of EXPECTED) expect(files).toContain(f);
  });

  it("les noms sont en minuscules, sans espace, et finissent par -guardiens", () => {
    for (const f of files) expect(f).toMatch(/^[a-z0-9-]+-guardiens\.(pdf|docx)$/);
  });

  it("chaque fichier est un vrai PDF ou un vrai Word, de moins de 1 Mo", () => {
    for (const f of files) {
      const buf = readFileSync(`${DIR}/${f}`);
      expect(statSync(`${DIR}/${f}`).size).toBeLessThan(1_000_000);
      if (f.endsWith(".pdf")) expect(buf.subarray(0, 5).toString()).toBe("%PDF-");
      else expect(buf.subarray(0, 2).toString()).toBe("PK");
    }
  });

  it("le Worker laisse passer les fichiers Word sans rendu Prerender", () => {
    const worker = readFileSync("cloudflare-worker-prerender.js", "utf8");
    expect(worker).toMatch(/IGNORED_EXTENSIONS = \/\\\.\([^)]*\|pdf\|[^)]*\|docx\|/);
  });
});
