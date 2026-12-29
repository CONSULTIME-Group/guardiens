/** Lot CGU11 : texte, calendrier, réglage et signatures nominatives. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LEGAL_VERSIONS, versionInForce } from "@/config/legalVersions";
import { selectLegalPageVersion } from "@/lib/legalPageVersion";
import { pairHeading, voiceSignature, type HomeReviewPair } from "@/lib/homeReviewPairs";

const read = (p: string) => readFileSync(p, "utf8");
const v11 = read("src/components/legal/TermsV11.tsx");
const sql = read("scripts/db/a-appliquer/cgu11.sql");
const cgu = LEGAL_VERSIONS.find((v) => v.document === "cgu" && v.version === "11")!;
const privacy = LEGAL_VERSIONS.find((v) => v.document === "privacy" && v.version === "10")!;

describe("CGU 11, mise en avant des contenus", () => {
  it("effet à la publication (décision du 29/12/2026), accord exprès exigé, même règle en base", () => {
    expect(cgu.effectiveOn).toBe(cgu.publishedOn);
    expect(cgu.requiresReaccept).toBe(true);
    expect([privacy.publishedOn, privacy.effectiveOn]).toEqual([cgu.publishedOn, cgu.effectiveOn]);
    expect(sql).toContain(`('cgu', '11', DATE '${cgu.publishedOn}'`);
    expect(sql).toContain(`('privacy', '10', DATE '${privacy.publishedOn}'`);
    const now = read("scripts/db/a-appliquer/cgu11-effet-immediat.sql");
    expect(now).toContain("SET effective_on = published_on");
    expect(read("drizzle/migrations/0279_cgu11_effet_immediat.sql")).toBe(now);
    expect(read("drizzle/migrations/0275_cgu11_mise_en_avant.sql")).toBe(sql);
  });

  it("la version 11 remplace la 10 le jour de sa publication, la 10 reste lisible", () => {
    const s = selectLegalPageVersion("cgu", null, cgu.publishedOn);
    expect([s.shown.version, s.upcoming, s.previous?.version]).toEqual(["11", null, "10"]);
    expect(versionInForce("cgu", "2026-12-28").version).toBe("10");
    expect(versionInForce("cgu", cgu.effectiveOn).version).toBe("11");
  });

  it("la fenêtre d'acceptation cite la politique de confidentialité et reste due aux membres déjà inscrits", () => {
    const gate = read("src/components/legal/LegalReacceptGate.tsx");
    expect(gate).toContain('href="/confidentialite"');
    expect(sql).toContain("a.document = 'cgu' AND a.version ~ '^\\d+$' AND a.version::integer >= 11");
  });

  it("article 12 bis complet, licence droit par droit, ancres conservées", () => {
    for (let i = 1; i <= 8; i++) expect(v11, `12 bis.${i}`).toContain(`12 bis.${i} `);
    for (const right of ["reproduction", "représentation", "adaptation, limitée à la forme"]) expect(v11).toContain(`>${right}</strong>`);
    for (const id of ["classement", "signaler", "mise-en-avant"]) expect(v11).toContain(`id="${id}"`);
    expect(v11).toContain("trois au plus à la fois");
    expect(v11).toContain("aucun refus n'est automatique");
    expect(v11).not.toMatch(/[—–]/);
    expect(v11).not.toMatch(/\bvoisins?\b/i);
  });

  it("le reste du texte est celui de la version 10", () => {
    const lines = (s: string) => new Set(s.split("\n").map((l) => l.trim()).filter((l) => l.length > 60));
    const kept = lines(v11);
    const gone = [...lines(read("src/components/legal/TermsV10.tsx"))].filter((l) => !kept.has(l));
    // En-tête de version, 8.2 (deux paragraphes), à la une, licence 12.2 (introduction, deux finalités, fin).
    expect(gone.filter((l) => l.startsWith("<")).length).toBe(8);
  });

  it("le membre trouve le réglage, l'email et la politique le nomment pareil", () => {
    for (const f of ["src/pages/Settings.tsx", "src/pages/Privacy.tsx", "src/pages/admin/AdminMassEmails.tsx", "src/components/legal/TermsV11.tsx"]) {
      expect(read(f), f).toContain("Mise en avant de mes contenus");
    }
    const mails = read("src/pages/admin/AdminMassEmails.tsx");
    expect(mails).toContain('key: "cgu_v11_preavis"');
    expect(mails.slice(mails.indexOf("const CGU_V11_BODY"), mails.indexOf("const CAMPAIGN_PRESETS"))).not.toMatch(/[—–]/);
  });
});

describe("garde nominative ou anonyme", () => {
  const base: HomeReviewPair = { place: "En Bretagne", days: 39, season: "automne", season_year: 2026, owner_text: "A.", owner_label: "La propriétaire", sitter_text: "B.", sitter_label: "Les gardiens" };
  it("anonyme : durée en titre, signature sans prénom", () => {
    expect(pairHeading(base)).toEqual({ title: "Plus de cinq semaines", where: "En Bretagne, à l'automne 2026" });
    expect(voiceSignature("La propriétaire", null)).toBe("La propriétaire");
  });
  it("nominative : animaux en titre, prénom dans la signature", () => {
    expect(pairHeading({ ...base, title: "Gribouille", place: "Brest" })).toEqual({ title: "Gribouille", where: "Brest, plus de cinq semaines à l'automne 2026" });
    expect(voiceSignature("Les gardiens", "paul et  LÉA")).toBe("Paul et Léa, les gardiens");
  });
});
