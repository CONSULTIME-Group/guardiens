/**
 * Lot FICHE1 (15/12/2026) : une seule fiche pour une annonce. Le gardien sans
 * candidature ni invitation lit la fiche publique (/annonces/:id) ; le texte du
 * propriétaire en entier, « À voir avec {prénom} », la galerie sans case vide,
 * l'encadré « Pourquoi Guardiens » réservé aux visiteurs.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  FICHE1_LIVE,
  FICHE1_PREVIEW_KEY,
  asksSentence,
  fiche1Active,
  fiche1UsesPublicSheet,
  hasFiche1KeepParam,
  petsWord,
  sitAsks,
} from "@/lib/fiche1";
import { mosaicGrid, mosaicMain } from "@/components/sits/views/tabs/SitHero";

const read = (p: string) => readFileSync(p, "utf8");

const base = {
  active: true,
  isOwner: false,
  sitStatus: "published",
  hasApplication: false,
  hasInvitation: false,
  canApply: true,
  keepParam: false,
};

describe("FICHE1 · interrupteur", () => {
  beforeEach(() => sessionStorage.removeItem(FICHE1_PREVIEW_KEY));
  it("ouvert à tous depuis le 15/12 (accord de Jérémie), ?fiche=off le retire pour une session", () => {
    expect(FICHE1_LIVE).toBe(true);
    expect(fiche1Active(false)).toBe(true);
  });
  it("la règle : aperçu, puis interrupteur, puis admin", () => {
    expect(fiche1Active(false, false, undefined)).toBe(false);
    expect(fiche1Active(true, false, undefined)).toBe(true);
    expect(fiche1Active(false, false, "on")).toBe(true);
    expect(fiche1Active(true, false, "off")).toBe(false);
    expect(fiche1Active(false, true, undefined)).toBe(true);
  });
});

describe("FICHE1 · qui lit la fiche unique", () => {
  it("le gardien sans candidature, sans invitation, qui peut postuler", () => {
    expect(fiche1UsesPublicSheet(base)).toBe(true);
  });
  it("les autres états restent sur l'ancienne fiche", () => {
    expect(fiche1UsesPublicSheet({ ...base, active: false })).toBe(false);
    expect(fiche1UsesPublicSheet({ ...base, isOwner: true })).toBe(false);
    expect(fiche1UsesPublicSheet({ ...base, sitStatus: "confirmed" })).toBe(false);
    expect(fiche1UsesPublicSheet({ ...base, hasApplication: true })).toBe(false);
    expect(fiche1UsesPublicSheet({ ...base, hasInvitation: true })).toBe(false);
    expect(fiche1UsesPublicSheet({ ...base, canApply: false })).toBe(false);
    expect(fiche1UsesPublicSheet({ ...base, keepParam: true })).toBe(false);
  });
  it("les liens qui demandent un geste de l'ancienne fiche y restent", () => {
    expect(hasFiche1KeepParam("?postuler=1")).toBe(true);
    expect(hasFiche1KeepParam("?invitation=decliner")).toBe(true);
    expect(hasFiche1KeepParam("?view=sitter")).toBe(true);
    expect(hasFiche1KeepParam("?from=digest")).toBe(false);
  });
});

describe("FICHE1 · À voir avec {prénom}", () => {
  it("annonce d'Emma : deux chats, ni quotidien ni description", () => {
    const asks = sitAsks({ petSpecies: ["cat", "cat"], hasRoutine: false, hasHouseDescription: false, houseWord: "Appartement" });
    expect(asks.map((a) => a.label)).toEqual([
      "Le quotidien des chats : repas, soins, habitudes",
      "L'arrivée et la remise des clés",
      "L'appartement en détail",
    ]);
    expect(asksSentence(asks.map((a) => a.phrase))).toBe(
      "J'aimerais aussi en savoir plus sur le quotidien de vos chats (repas, soins, habitudes), la remise des clés à l'arrivée et l'appartement.",
    );
  });
  it("une annonce qui dit tout n'a pas de bloc", () => {
    expect(sitAsks({ petSpecies: ["dog"], hasRoutine: true, hasHouseDescription: true })).toEqual([]);
  });
  it("un seul animal, une maison décrite", () => {
    const asks = sitAsks({ petSpecies: ["dog"], hasRoutine: false, hasHouseDescription: true, houseWord: "Maison" });
    expect(asks.map((a) => a.label)).toEqual(["Le quotidien du chien : repas, soins, habitudes", "L'arrivée et la remise des clés"]);
    expect(asks[0].phrase).toBe("le quotidien de votre chien (repas, soins, habitudes)");
  });
  it("l'article suit le logement (FICHE1b)", () => {
    const label = (houseWord: string | null) =>
      sitAsks({ petSpecies: ["dog"], hasRoutine: true, hasHouseDescription: false, houseWord }).at(-1)!;
    expect(label("Maison").label).toBe("La maison en détail");
    expect(label("Maison").phrase).toBe("la maison");
    expect(label("Ferme").label).toBe("La ferme en détail");
    expect(label("Chalet").label).toBe("Le chalet en détail");
    expect(label("Appartement").label).toBe("L'appartement en détail");
    expect(label("Autre").label).toBe("Le logement en détail");
    expect(label(null).label).toBe("Le logement en détail");
  });
  it("le mot des animaux suit l'annonce", () => {
    expect(petsWord(["cat", "dog"])).toBe("animaux");
    expect(petsWord(["dog", "dog"])).toBe("chiens");
    expect(petsWord([])).toBe("animaux");
    expect(asksSentence([])).toBe("");
  });
});

describe("FICHE1 · galerie sans case vide", () => {
  it("la grille suit le nombre de photos", () => {
    expect(mosaicGrid(0)).toBe("grid-cols-1 grid-rows-1");
    expect(mosaicGrid(2)).toBe("grid-cols-3 grid-rows-2");
    expect(mosaicGrid(4)).toBe("grid-cols-4 grid-rows-2");
    expect(mosaicMain(1)).toBe("col-span-2 row-span-1");
    const hero = read("src/components/sits/views/tabs/SitHero.tsx");
    expect(hero).not.toContain("empty-${i}");
  });
});

describe("FICHE1 · branchements", () => {
  it("la fiche publique : texte du propriétaire en entier pour un membre, questions, réassurance aux visiteurs", () => {
    const src = read("src/components/sits/PublicSitView.tsx");
    expect(src).toContain('data-testid="fiche1-owner-text"');
    expect(src).toContain("<SitAsksBlock asks={asks}");
    expect(read("src/components/sits/SitAsksBlock.tsx")).toContain('data-testid="fiche1-asks"');
    expect(read("src/components/sits/SitAsksBlock.tsx")).toContain("onApply?.({ questions: asks.map((a) => a.phrase) })");
    expect(src).toContain("{lookExpectationsFold && !memberFull && (");
    expect(src).toContain('className={lookPhone || isAuthenticated ? "hidden"');
    expect(src).not.toContain("onClick={onApply}");
  });
  it("les deux adresses s'accordent sans boucle", () => {
    const sd = read("src/pages/SitDetail.tsx");
    expect(sd).toContain('searchParams.get("from") !== "share"');
    expect(sd).toContain("<Navigate to={`/annonces/${(sit as any).slug}`} replace");
    const pd = read("src/pages/PublicSitDetail.tsx");
    expect(pd).toContain("setFiche1Gate({ applied: appState.applied, invited, sitId: id })");
    expect(pd).toContain("navigate(`/sits/${fiche1Gate.sitId}?from=share`");
    expect(pd).toContain('fiche: "fiche1"');
    expect(pd).toContain("questions={applyQuestions}");
  });
  it("après l'envoi (FICHE1c) : retour au récit au téléphone, notifications proposées", () => {
    expect(read("src/pages/PublicSitDetail.tsx")).toContain("returnToStory={!!fiche1Gate}");
    expect(read("src/components/sits/PublicSitView.tsx")).toContain('<PushMomentOffer moment="application_sent"');
  });
  it("les questions partent dans le mot prérempli", () => {
    const modal = read("src/components/sits/ApplicationModal.tsx");
    expect(modal).toContain("const asks = asksSentence(questions ?? []);");
  });
});
