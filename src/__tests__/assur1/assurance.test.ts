import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RESSOURCES } from "@/data/ressources";

// Verrou ASSUR1 du 21/12/2026 : l'assurance expliquée (accord de garde ACC3,
// message type à l'assureur, migration de l'article house-sitting-cadre-juridique-france).
const accord = readFileSync("src/components/gardes/AccordDeGarde.tsx", "utf8");
const migration = readFileSync("supabase/prepared-migrations/20261221200000_assur1_article_assurance.sql", "utf8");

function section(start: string, end: string): string {
  const a = accord.indexOf(start);
  return accord.slice(a, accord.indexOf(end, a));
}

describe("ASSUR1, accord de garde (ACC3)", () => {
  it("l'animal suit l'article 1243 : propriétaire de l'animal ou personne qui s'en sert", () => {
    expect(accord).toContain("la responsabilité revient au propriétaire de l'animal ou à la personne qui s'en sert pendant la garde (article 1243 du code civil)");
    expect(accord).not.toContain("pas la responsabilité de {g}");
  });

  it("la franchise et les objets de valeur sont écrits", () => {
    expect(accord).toContain("décident ensemble de sa répartition");
    expect(accord).toContain("Les objets de valeur et les papiers importants se rangent dans un endroit fermé avant l'arrivée de {g}.");
  });

  it("aucun tiret long dans la section assurance", () => {
    const s = section("accord-assurance-proprio", "Cet accord ne remplace pas");
    expect(s).not.toMatch(/[—–]/);
  });
});

describe("ASSUR1, message type à l'assureur", () => {
  const file = "public/telechargements/message-assureur-guardiens.docx";

  it("le fichier Word existe et pèse moins de 1 Mo", () => {
    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeLessThan(1_000_000);
  });

  it("il figure au catalogue des ressources, lié à l'article juridique", () => {
    const r = RESSOURCES.find((x) => x.file === "message-assureur-guardiens.docx");
    expect(r).toBeDefined();
    expect(r?.articleSlug).toBe("house-sitting-cadre-juridique-france");
    expect(r?.format).toBe("Word");
    expect(r?.pages).toBe(1);
  });
});

describe("ASSUR1, migration de l'article (préparée, non appliquée)", () => {
  const sec = migration.slice(migration.indexOf("$s$") + 3, migration.indexOf("$s$", migration.indexOf("$s$") + 3));
  const faq = migration.slice(migration.indexOf("$f$") + 3, migration.indexOf("$f$", migration.indexOf("$f$") + 3));

  it("garde la version relevée et sauvegarde la ligne avant modification", () => {
    expect(migration).toContain("2026-12-21 12:41:05.390344+00");
    expect(migration).toContain("_backup_articles_assur1_20261221");
    expect(migration).toContain("BEGIN;");
    expect(migration).toContain("COMMIT;");
  });

  it("le texte publié suit les règles de contenu : aucun tiret long, aucun acteur nommé, aucune négation", () => {
    for (const t of [sec, faq]) {
      expect(t).not.toMatch(/[—–]/);
      expect(t).not.toMatch(/nomador|trusted|holidog|rover|malt/i);
      expect(t).not.toMatch(/\b(ne|n’|jamais|aucun|aucune|sans|pas)\b|n’/i);
    }
  });

  it("le lien de téléchargement mène au fichier présent dans le dépôt", () => {
    expect(sec).toContain("(/telechargements/message-assureur-guardiens.docx)");
  });

  it("l'ancienne section est conservée dans admin_notes", () => {
    expect(migration).toContain("[ASSUR1 21/12/2026] ancien texte de la section assurance");
  });
});
