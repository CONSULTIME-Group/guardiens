import { AI_BOTS_ALLOWED, isAllowed, LINK_PREVIEW_BOTS, SEARCH_BOTS } from "../../scripts/robots-lib.mjs";
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  isSitterProfileIndexable,
  isSitterProfileSubstantial,
  SITTER_PROFILES_IN_SEARCH,
  MIN_SITTER_BIO_LENGTH,
} from "@/lib/sitterProfileIndexability";

/**
 * Garde anti-divergence : la règle d'indexabilité des fiches gardien doit
 * rester définie à un seul endroit (src/lib/sitterProfileIndexability.js).
 * Le composant React et le générateur de sitemap doivent l'importer, jamais la
 * réimplémenter. Une divergence entre les deux redonnerait le bug du
 * 12/08/2026 : des URLs déclarées au sitemap alors que la page rend un noindex.
 */

const read = (p: string) => fs.readFileSync(path.resolve(process.cwd(), p), "utf-8");

describe("règle d'indexabilité des fiches gardien : source unique", () => {
  it("le composant importe la règle partagée et ne la réimplémente pas", () => {
    const src = read("src/pages/PublicSitterProfile.tsx");
    expect(src).toContain('from "@/lib/sitterProfileIndexability"');
    expect(src).toContain("isSitterProfileIndexable(");
    expect(src).toContain("const shouldNoindex = !isRichProfile");
    // Aucun seuil ni critère recopié en dur dans la page.
    expect(src).not.toMatch(/length\s*>=\s*80/);
    expect(src).not.toMatch(/const shouldNoindex = true/);
  });

  it("le générateur de sitemap importe la même règle", () => {
    const src = read("supabase/functions/_shared/sitemap-data.js");
    expect(src).toContain("sitterProfileIndexability.js");
    expect(src).toContain("isSitterProfileIndexable(");
    expect(src).not.toMatch(/bio\.length\s*>\s*50/);
  });

  // Lot DATA1 (30/12/2026) : seuls les robots d'entraînement et les outils SEO sont écartés des fiches.
  // Moteurs, IA qui citent leurs sources et tout robot non nommé doivent pouvoir lire leur noindex.
  it("aucun Disallow sur /gardiens pour les moteurs et les robots non nommés", () => {
    const robots = read("public/robots.txt");
    for (const ua of [...SEARCH_BOTS, ...AI_BOTS_ALLOWED, ...LINK_PREVIEW_BOTS, "RobotInconnu"]) {
      expect(isAllowed(robots, ua, "/gardiens/00000000-0000-0000-0000-000000000000"), ua).toBe(true);
    }
    expect(read("scripts/generate-robots.mjs")).not.toMatch(/"Disallow: \/gardiens/);
    expect(read("src/data/siteRoutes.ts")).not.toMatch(/privateDisallowPaths[\s\S]*?\/gardiens[\s\S]*?\]/);
  });

  // Lot FIC1 (31/12/2026) : décision de Jérémie, aucune fiche dans Google.
  it("aucune fiche n'est indexable, même la plus complète, dans les deux copies de la règle", () => {
    const rich = { role: "sitter", bio: "a".repeat(300), identityVerified: true, galleryCount: 9 };
    expect(SITTER_PROFILES_IN_SEARCH).toBe(false);
    expect(isSitterProfileSubstantial(rich)).toBe(true);
    for (const role of ["sitter", "both", "owner"]) expect(isSitterProfileIndexable({ ...rich, role })).toBe(false);
    expect(read("supabase/functions/_shared/sitterProfileIndexability.js")).toBe(read("src/lib/sitterProfileIndexability.js"));
  });

  it("la règle : bio substantielle ET signal de confiance", () => {
    expect(MIN_SITTER_BIO_LENGTH).toBe(80);
    const longBio = "a".repeat(80);
    expect(isSitterProfileSubstantial({ bio: longBio, identityVerified: true })).toBe(true);
    expect(isSitterProfileSubstantial({ bio: longBio, galleryCount: 1 })).toBe(true);
    expect(isSitterProfileSubstantial({ bio: longBio, galleryCount: 0 })).toBe(false);
    expect(isSitterProfileSubstantial({ bio: "a".repeat(79), identityVerified: true })).toBe(false);
    expect(isSitterProfileSubstantial({ motivation: longBio, identityVerified: true })).toBe(true);
    expect(isSitterProfileSubstantial({})).toBe(false);
  });

  it("un role public proprietaire, absent ou inconnu reste noindex malgre une bio riche et la confiance", () => {
    const rich = { bio: "a".repeat(80), identityVerified: true };
    for (const role of ["owner", null, undefined, "inconnu"]) {
      expect(isSitterProfileSubstantial({ ...rich, role })).toBe(false);
    }
    for (const role of ["sitter", "both"]) {
      expect(isSitterProfileSubstantial({ ...rich, role })).toBe(true);
      expect(isSitterProfileSubstantial({ ...rich, role, bio: "a".repeat(79) })).toBe(false);
      expect(isSitterProfileSubstantial({ ...rich, role, identityVerified: false })).toBe(false);
    }
  });

  it("les deux lectures du profil et le sitemap transmettent le role a la regle partagee", () => {
    const page = read("src/pages/PublicSitterProfile.tsx");
    for (const name of ["PUBLIC_PROFILE_COLS", "BASE_PROFILE_COLS"]) {
      const cols = page.match(new RegExp(`${name}\\s*=\\s*"([^"]+)"`))?.[1].split(",").map(s => s.trim());
      expect(cols).toContain("role");
    }
    expect(page).toMatch(/isSitterProfileIndexable\(\{\s*role: profile\?\.role,/);
    expect(read("supabase/functions/_shared/sitemap-data.js")).toMatch(/isSitterProfileIndexable\(\{\s*role: p\.role,/);
  });
  it("mesure le texte visible apres masquage des contacts, meme au seuil", () => {
    const input = { role: "sitter", bio: "Une presentation avec lien " + "https://example.test/" + "x".repeat(60), identityVerified: true };
    expect(input.bio.length).toBeGreaterThan(80);
    expect(isSitterProfileSubstantial(input)).toBe(false);
    expect(isSitterProfileSubstantial({ role: "sitter", bio: " ".repeat(80), identityVerified: true })).toBe(false);
    expect(isSitterProfileSubstantial({ role: "sitter", bio: " ", motivation: "a".repeat(80), identityVerified: true })).toBe(true);
  });

});
