/**
 * Verrou du lot INF2 (20/12/2026) : cartes par onglet et libellés du profil
 * public. Fiche : claude/lots/inf1-infobulles-profil-public-20-decembre-2026.md, section 6.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { cardsForFacet, CARD_FAMILIES_BY_FACET, withCardConditions } from "@/lib/keysCardInfo";
import { envPlaceLine, ENV_PLACE_PHRASES, ENV_KEY_LIST } from "@/lib/environments";
import { heroFactLine } from "@/components/profile/ProfileHero";

const read = (p: string) => readFileSync(resolve(__dirname, "../../..", p), "utf8");

const jeremie = [
  { code: "longues_vacances", titre: "Les longues vacances", famille: "garder" },
  { code: "retour_maison", titre: "Le retour à la maison", famille: "recevoir" },
  { code: "quatre_saisons", titre: "Les quatre saisons", famille: "recevoir" },
];

describe("cartes par onglet", () => {
  it("une carte de gardien reste sur l'onglet gardien", () => {
    expect(cardsForFacet(jeremie, "sitter").map((c) => c.code)).toEqual(["longues_vacances"]);
    expect(cardsForFacet(jeremie, "owner").map((c) => c.code)).toEqual(["retour_maison", "quatre_saisons"]);
    expect(cardsForFacet(jeremie, "entraide")).toEqual([]);
  });

  it("partager et constance partout, famille inconnue visible", () => {
    const mix = [
      { code: "a", titre: "A", famille: "partager" },
      { code: "b", titre: "B", famille: "constance" },
      { code: "c", titre: "C", famille: "sortir" },
      { code: "d", titre: "D", famille: null },
    ];
    expect(cardsForFacet(mix, "sitter").map((c) => c.code)).toEqual(["a", "b", "d"]);
    expect(cardsForFacet(mix, "entraide").map((c) => c.code)).toEqual(["a", "b", "c", "d"]);
    for (const f of Object.values(CARD_FAMILIES_BY_FACET)) expect(f).toEqual(expect.arrayContaining(["partager", "constance"]));
  });

  it("la famille traverse le catalogue et la lecture publique", () => {
    expect(withCardConditions(jeremie, { retour_maison: "Première garde reçue" })[1]).toEqual({
      code: "retour_maison", titre: "Le retour à la maison", famille: "recevoir", condition: "Première garde reçue",
    });
    expect(read("src/hooks/useKeysRewards.ts")).toMatch(/select\("card_code, titre, famille, position"\)/);
    expect(read("src/pages/PublicSitterProfile.tsx")).toMatch(/cards=\{cardsForFacet\(publicCards, /);
  });
});

describe("libellés du profil propriétaire", () => {
  it("le cadre de la maison en phrase, sans répéter la commune", () => {
    expect(envPlaceLine(["ville"])).toBe("En ville");
    expect(envPlaceLine(["Ville", "Forêt"])).toBe("En ville, près de la forêt");
    expect(envPlaceLine(["Bord de mer"])).toBe("Au bord de la mer");
    expect(envPlaceLine([])).toBeNull();
    expect(envPlaceLine(null)).toBeNull();
    for (const k of ENV_KEY_LIST) expect(ENV_PLACE_PHRASES[k]).toBeTruthy();
    const src = read("src/pages/PublicSitterProfile.tsx");
    expect(src).not.toMatch(/`\$\{ownerEnvText\} à \$\{city\}`/);
    expect(src).toMatch(/detail: 'Le cadre de la maison'/);
  });

  it("une garde passée est « Terminée », jamais « Archivée »", () => {
    const src = read("src/pages/PublicSitterProfile.tsx");
    expect(src).not.toMatch(/Archivée/);
    expect(src).toMatch(/archived: \{ label: 'Terminée'/);
  });

  it("« Membre depuis » une seule fois côté propriétaire", () => {
    const now = new Date("2026-12-20T10:00:00Z");
    expect(heroFactLine({ facet: "owner", memberSince: "2026-03-10", now })).toEqual([]);
    expect(heroFactLine({ facet: "sitter", memberSince: "2026-03-10", now })).toEqual(["Membre depuis mars 2026"]);
  });
});
