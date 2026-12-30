/**
 * Verrou du lot RCH16 (16/12/2026) : un seul vocabulaire d'environnements.
 * Constat du 16/12 : le filtre de /annonces comparait city, countryside,
 * vineyard… aux valeurs ville, campagne, vignes de l'annonce (seul « Bord de
 * mer » pouvait renvoyer une annonce) ; les préférences gardien n'offraient pas
 * « Bord de mer » (0 gardien sur 222).
 */
import { WORDS } from "@/lib/maPage";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENVIRONMENTS, ENV_KEY_LIST, envLabel, sitEnvKeys, toEnvKey, toEnvKeys } from "@/lib/environments";
import { ENV_KEYS } from "@/components/shared/EnvironmentPills";
import { rankSitterListings } from "@/lib/sitterListingRank";

const read = (p: string) => readFileSync(p, "utf8");

describe("RCH16, référentiel", () => {
  it("reprend exactement les clés de l'annonce (EnvironmentPills)", () => {
    expect([...ENV_KEY_LIST]).toEqual([...ENV_KEYS]);
    expect(ENVIRONMENTS.find((e) => e.key === "mer")?.label).toBe("Bord de mer");
  });

  it("ramène toutes les écritures connues à la clé de l'annonce", () => {
    const cases: Array<[string, string | null]> = [
      ["ville", "ville"], ["Ville", "ville"], ["city", "ville"], ["city_center", "ville"],
      ["Campagne", "campagne"], ["countryside", "campagne"],
      ["Montagne", "montagne"], ["mountain", "montagne"],
      ["Lac", "lac"], ["lake", "lac"],
      ["Bord de mer", "mer"], ["mer", "mer"], ["seaside", "mer"], ["bord_de_mer", "mer"],
      ["Vignes", "vignes"], ["vineyard", "vignes"],
      ["Forêt", "foret"], ["foret", "foret"], ["forest", "foret"],
      ["suburban", null], ["Périurbain", null], ["", null],
    ];
    for (const [input, key] of cases) expect(toEnvKey(input)).toBe(key);
  });

  it("dédoublonne dans l'ordre du référentiel et dit les libellés", () => {
    expect(toEnvKeys(["Forêt", "mer", "seaside", "inconnu"])).toEqual(["mer", "foret"]);
    expect(envLabel("foret")).toBe("Forêt");
    expect(envLabel("mer")).toBe("Bord de mer");
    expect(envLabel("Autre chose")).toBe("Autre chose");
  });

  it("annonce, sinon profil propriétaire, sinon logement", () => {
    expect(sitEnvKeys(["mer"], ["campagne"], "countryside")).toEqual(["mer"]);
    expect(sitEnvKeys([], ["campagne"], "seaside")).toEqual(["campagne"]);
    expect(sitEnvKeys(null, [], "seaside")).toEqual(["mer"]);
    expect(sitEnvKeys(null, null, "suburban")).toEqual([]);
  });
});

describe("RCH16, recherche d'annonces", () => {
  const src = read("src/components/search/SearchSitter.tsx");
  it("le filtre propose les clés de l'annonce et compare en clés", () => {
    expect(src).toContain("ENVIRONMENTS.map(({ key, label }) => ({ key, label }))");
    expect(src).not.toMatch(/key: "vineyard"|key: "countryside"|key: "lake"/);
    expect(src).toContain("toEnvKeys(item.environments || [])");
    expect(src).toContain("sitEnvKeys(sitEnvs, ownerEnvs");
  });
  it("le filtre est mesuré", () => {
    expect(src).toContain('"search_environment_filter"');
    expect(read("src/lib/analytics.ts")).toContain('"search_environment_filter"');
  });
});

describe("RCH16, préférences et affinité du gardien", () => {
  it("le gardien peut choisir Bord de mer", () => {
    expect(WORDS.environnements.choices.map((c) => c.id)).toEqual(ENVIRONMENTS.map((e) => e.label));
  });

  it("une préférence « Bord de mer » rejoint une annonce « mer »", () => {
    const base = { department: null, coords: null, affinityScore: 50 };
    const { listings } = rankSitterListings({
      listings: [
        { ...base, id: "ville", environments: ["ville"] },
        { ...base, id: "mer", environments: ["mer"] },
      ],
      alert: null,
      sitterCoords: null,
      preferredEnvironments: ["Bord de mer"],
    });
    expect(listings[0].id).toBe("mer");
  });
});

describe("RCH16, affichage", () => {
  it("la fiche affiche le libellé, jamais la clé brute", () => {
    const src = read("src/components/sits/PublicSitView.tsx");
    expect(src).toContain("{environmentLabel(env)}");
    expect(src).not.toMatch(/text-sm capitalize">\s*\{env\}/);
  });
});
