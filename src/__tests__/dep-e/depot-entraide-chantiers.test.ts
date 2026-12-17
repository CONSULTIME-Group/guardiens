/**
 * Lots DEP-E1, DEP-E2 et DEP-E3 (16/12/2026, audit
 * claude/lots/audit-depot-entraide-sorties-chantiers-16-decembre-2026.md, maquettes v12, « Ok go »).
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  AIDE_HREF,
  NEED_CHIP_PREFIX,
  NEED_DESC_MIN,
  PROJET_ENGAGEMENT_KEYS,
  PROJET_ENGAGEMENT_LINES,
  applyChipPrefix,
  chipPrefixOf,
  needAudienceTitle,
  ownTitleText,
  placeFromProfile,
  projetFirstMissing,
  type ProjetDraftState,
} from "@/lib/depEntraide";
import { publishChoices } from "@/lib/publishChoices";

const read = (p: string) => readFileSync(p, "utf8");

describe("DEP-E1 · pastille de sujet", () => {
  it("écrit le début de la phrase dans un champ vide", () => {
    expect(applyChipPrefix("", "Jardin")).toBe(NEED_CHIP_PREFIX.Jardin);
  });
  it("remplace le début d'une autre pastille et garde le texte de la personne", () => {
    const t = applyChipPrefix("Un coup de main au jardin : arroser mes tomates", "Courses");
    expect(t).toBe("Des courses à rapporter : arroser mes tomates");
  });
  it("pose le début devant un texte déjà écrit", () => {
    expect(applyChipPrefix("Arroser mes tomates", "Jardin")).toBe("Un coup de main au jardin : arroser mes tomates");
  });
  it("retirer la pastille enlève son début, jamais le texte", () => {
    expect(applyChipPrefix("Un coup de main au jardin : arroser", null)).toBe("arroser");
  });
  it("le début ne compte pas dans la longueur du titre", () => {
    expect(chipPrefixOf(NEED_CHIP_PREFIX.Jardin)).toBe(NEED_CHIP_PREFIX.Jardin);
    expect(ownTitleText(NEED_CHIP_PREFIX.Jardin)).toBe("");
    expect(ownTitleText("Un coup de main au jardin : arroser mes tomates")).toBe("arroser mes tomates");
  });
});

describe("DEP-E1 · formulaire", () => {
  const src = read("src/pages/CreateSmallMission.tsx");
  it("description à 30 caractères, durée facultative", () => {
    expect(NEED_DESC_MIN).toBe(30);
    expect(src).toContain("const MIN_DESC_LEN = NEED_DESC_MIN;");
    expect(src).not.toContain('label: "Durée estimée"');
    expect(src).toContain("duration_estimate: duration || null,");
  });
  it("lieu repris du profil, modifiable", () => {
    expect(src).toContain("placeFromProfile(myProfile as Parameters<typeof placeFromProfile>[0])");
    expect(src).toContain('data-testid="need-place-edit"');
    expect(placeFromProfile({ city: "lyon", postal_code: "69005", country: "FR" })).toEqual({ city: "Lyon", postalCode: "69005" });
    expect(placeFromProfile({ city: "Darmstadt", postal_code: "64283", country: "DE" })).toBeNull();
    expect(placeFromProfile({ city: "Lyon", postal_code: "", country: "FR" })).toBeNull();
  });
  it("au téléphone : barre du bas retirée, avancement dans la page, portée avant le bouton", () => {
    expect(src).toContain("useHideBottomNav(lookPhone);");
    expect(src).toContain("<LookStepper current={step} total={3} />");
    expect(src).toContain('data-testid="need-audience"');
    expect(needAudienceTitle(12)).toBe("12 personnes prêtes à aider");
    expect(needAudienceTitle(1)).toBe("1 personne prête à aider");
  });
  it("le titre garde son point d'interrogation sur la même ligne", () => {
    expect(src).toContain('"De quoi avez-vous besoin\\u00a0?"');
  });
});

describe("DEP-E2 · chantier", () => {
  const base: ProjetDraftState = {
    title: "Planter une haie de noisetiers",
    description: "Trente plants à mettre en terre le long du pré, un samedi de février. Bêches fournies.",
    nature: "",
    city: "Lyon",
    postalCode: "69005",
    months: ["2027-02"],
    duration: "1_jour",
    places: "6",
    transmis: ["haie"],
    hebergement: "aucun",
    engaged: true,
  };
  const mins = { title: 10, description: 60 };
  it("le premier manque est nommé, étape par étape", () => {
    expect(projetFirstMissing(1, base, mins)).toEqual({ id: "projet-field-nature", label: "le genre de chantier" });
    expect(projetFirstMissing(3, { ...base, nature: "jardin", engaged: false }, mins)).toEqual({ id: "projet-field-engagement", label: "votre engagement" });
    expect(projetFirstMissing(3, { ...base, nature: "jardin" }, mins)).toBeNull();
  });
  it("quatre engagements, l'assurance en information, boutons actifs", () => {
    expect(PROJET_ENGAGEMENT_KEYS).toEqual(["destinataire", "non_commercial", "presence", "sans_argent"]);
    expect(PROJET_ENGAGEMENT_LINES).toHaveLength(4);
    const src = read("src/pages/CreateProjet.tsx");
    expect(src).not.toContain("disabled={!step1Ready}");
    expect(src).not.toContain("disabled={!step2Ready}");
    expect(src).toContain('data-testid="projet-insurance-note"');
    expect(src).toContain("placeFromProfile(myProfile as Parameters<typeof placeFromProfile>[0])");
  });
  it("un seul nom : Chantiers", () => {
    expect(read("src/lib/navModel.ts")).toContain('label: "Chantiers"');
    expect(read("src/lib/lookMenu.ts")).toContain('label: "Chantiers"');
  });
  it("Publier : la garde en tête, le chantier en quatrième choix", () => {
    const kinds = publishChoices("sitter", true).map((c) => c.kind);
    expect(kinds[0]).toBe("garde");
    expect(kinds).toContain("chantier");
  });
});

describe("DEP-E3 · proposer son aide", () => {
  it("ouvre la carte d'entraide avec son en-tête", () => {
    expect(AIDE_HREF).toBe("/ma-ligne?source=aide");
    expect(read("src/pages/MaLigne.tsx")).toContain("aide={aide}");
    expect(read("src/components/entraide/HelpsWithLineForm.tsx")).toContain("aide ? AIDE_CARD_TITLE");
  });
});

describe("textes", () => {
  it("sans tiret long", () => {
    const all = read("src/lib/depEntraide.ts");
    expect(all).not.toMatch(/[—–]/);
  });
});

describe("DEP-E2b · recette du 17/12 à 390 px", () => {
  it("chantier : barre du bas retirée, en-tête non collant au téléphone, libellés du chantier", () => {
    const src = read("src/pages/CreateProjet.tsx");
    expect(src).toContain("useHideBottomNav(useIsMobile());");
    expect(src).toContain('<div className="md:sticky md:top-0 z-30');
    expect(src).toContain(">Le nom du chantier<");
    expect(src).toContain(">Le genre de chantier<");
  });
  it("carte d'aide : la phrase d'information n'est pas répétée sous le bouton", () => {
    expect(read("src/components/entraide/HelpsWithLineForm.tsx")).toContain("{!aide && <p");
  });
});
