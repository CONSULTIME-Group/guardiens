/**
 * Lot CAND2 : le mot de candidature s'ouvre sur un texte complet, sans ligne
 * vide à la place de la présentation (22 candidatures sur 86 parties avec le
 * gabarit à trou du 10/11 au 10/12/2026), et le brouillon d'Alma d'une annonce
 * survit à une fenêtre remontée.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  applicationOpening,
  hasBlankGap,
  sitterIntroLine,
  readStoredAlmaLetter,
  storeAlmaLetter,
  clearStoredAlmaLetter,
} from "@/lib/applicationOpening";

const base = {
  ownerFirstName: "SOPHIE",
  petNames: ["Ymir"],
  city: "santeny",
  startDate: "20 décembre",
  endDate: "3 janvier",
};

describe("CAND2, texte d'ouverture", () => {
  it("est complet, sans ligne vide, prénom et commune mis en forme", () => {
    const text = applicationOpening(base);
    expect(text).toBe(
      "Bonjour Sophie,\n\nVotre annonce pour Ymir à Santeny m'intéresse beaucoup.\n\nJe serais disponible du 20 décembre au 3 janvier.",
    );
    expect(hasBlankGap(text)).toBe(false);
  });

  it("ajoute la présentation du gardien faite de ses seuls faits déclarés", () => {
    expect(applicationOpening({ ...base, sitterCity: "le havre", completedSits: 2 })).toContain(
      "\n\nJ'habite au Havre et j'ai déjà réalisé 2 gardes avec Guardiens.\n\n",
    );
    expect(sitterIntroLine("lyon", 0)).toBe("J'habite à Lyon.");
    expect(sitterIntroLine(null, 1)).toBe("J'ai déjà réalisé 1 garde avec Guardiens.");
    expect(sitterIntroLine("", null)).toBe("");
  });

  it("reste juste sans prénom, sans animal, sans commune ni dates", () => {
    const text = applicationOpening({ ownerFirstName: "", petNames: [], city: "", startDate: "", endDate: "" });
    expect(text).toBe("Bonjour,\n\nVotre annonce pour vos animaux m'intéresse beaucoup.");
    expect(hasBlankGap(text)).toBe(false);
  });

  it("reconnaît l'ancien gabarit à trou", () => {
    expect(hasBlankGap("Bonjour,\n\nVotre annonce m'intéresse beaucoup.\n\n\n\nJe serais disponible")).toBe(true);
  });
});

describe("CAND2, brouillon d'Alma gardé pour l'annonce", () => {
  it("se lit, puis s'efface après l'envoi", () => {
    storeAlmaLetter("sit-1", "Bonjour Anne, voici ma lettre.");
    expect(readStoredAlmaLetter("sit-1")).toBe("Bonjour Anne, voici ma lettre.");
    expect(readStoredAlmaLetter("sit-2")).toBeNull();
    clearStoredAlmaLetter("sit-1");
    expect(readStoredAlmaLetter("sit-1")).toBeNull();
  });
});

describe("CAND2, fenêtre de candidature", () => {
  const src = readFileSync("src/components/sits/ApplicationModal.tsx", "utf8");
  it("n'écrit plus le gabarit à trou", () => {
    expect(src).not.toMatch(/m'intéresse beaucoup\.\\n\\n\\n\\n/);
    expect(src).toContain("applicationOpening(");
  });
  it("garde le brouillon d'Alma de l'annonce et l'efface après l'envoi", () => {
    expect(src).toContain("storeAlmaLetter(sitId, draft)");
    expect(src).toContain("clearStoredAlmaLetter(sitId)");
    expect(src).toContain("readStoredAlmaLetter(sitId)");
  });
});
