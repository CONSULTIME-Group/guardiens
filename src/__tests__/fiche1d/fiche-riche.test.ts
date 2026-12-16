/**
 * Lot FICHE1d (16/12/2026) : annonce riche au téléphone (Marlhes : mot de
 * 115 signes, consignes de 1 218 signes, 12 animaux). Le mot reste entier,
 * les consignes s'arrêtent vers 400 signes en fin de phrase avec « Lire la
 * suite » sur place, au-delà de 4 animaux un rond « +N ».
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { clipAtSentence, clipOwnerTexts, EXPECTATIONS_HEAD_MAX, OWNER_TEXT_BUDGET, petsShown, PETS_VISIBLE } from "@/lib/fiche1";

const MARLHES =
  "Nous un avons un événement familial et nous aimerons profiter de cette occasion afin de voir la qualiter des gardes et le sérieux sur cette applis\n\nNous demandons une personne douce car tout nos animaux sont des rescapés de maltraitance, certain on des besoins spécifiques et d’autre non donc c’est à prévoir une personne qui a quand même des connaissances, il y a 4 chien, 5 chat, 1 lapin, 4 perruche et 2 diamant mandarin de ce faite il faut apprécié leurs présence, pour la maison il n’y a rien a faire a par aucun accès à certain chambre, nous avons 5 chambre dont une chambre vide « d’amis » vous aurez accès a celle ci lors de longue périodes, et tout le reste vous est accessible (salon, cuisine, jardin, salle de bain,…ect). \nOn demandera un peut de ménage en cas où il y aurais une longue garde, comme le sol et la vaisselle, mais pour l’instant pas de promenade avec les chiens en dehors de la maison, si la garde se passe bien on pourra accepter lors d’autre occasion mais pour une premier fois nous ne préférons pas car ils sont nombreux et qu’ils ne vous connaissent pas encore.\nEn tout cas nous avons un très beau cadre qui nous isole du monde et très apaisant il y’a aussi un piscine pour profiter l’été";

describe("FICHE1d · consignes longues", () => {
  it("un texte court reste entier", () => {
    expect(clipAtSentence("Deux chats, des croquettes le matin.")).toEqual({ head: "Deux chats, des croquettes le matin.", rest: "" });
    const almost = "a".repeat(EXPECTATIONS_HEAD_MAX + 100);
    expect(clipAtSentence(almost).rest).toBe("");
  });
  it("Marlhes : coupé en fin de phrase ou de ligne, sous 400 signes, rien de perdu", () => {
    const { head, rest } = clipAtSentence(MARLHES);
    expect(head.length).toBeLessThanOrEqual(EXPECTATIONS_HEAD_MAX + 1);
    expect(head.length).toBeGreaterThan(EXPECTATIONS_HEAD_MAX / 2);
    expect(rest.length).toBeGreaterThan(0);
    expect(MARLHES.replace(/\s+/g, " ")).toBe(`${head} ${rest}`.replace(/\s+/g, " "));
  });
  it("sans fin de phrase, coupe en fin de mot", () => {
    const words = Array.from({ length: 120 }, (_, i) => `mot${i}`).join(" ");
    const { head } = clipAtSentence(words);
    expect(words.startsWith(head)).toBe(true);
    expect(words[head.length]).toBe(" ");
  });
});

describe("FICHE1f · un seul plafond pour le mot et les consignes", () => {
  const sentences = (n: number, w = "Le chat dort au salon et mange le matin") =>
    Array.from({ length: n }, (_, i) => `${w} ${i}.`).join(" ");
  it("Emma : tout tient, rien à déplier", () => {
    const c = clipOwnerTexts("Nous nous absentons pour les fêtes.", "Une présence attentive me rassurerait.");
    expect(c.hasMore).toBe(false);
  });
  it("Siros : mot long coupé vers 500 signes, consignes derrière « Lire la suite »", () => {
    const mot = sentences(16); // environ 690 signes
    const consignes = sentences(10);
    expect(mot.length).toBeGreaterThan(600);
    const c = clipOwnerTexts(mot, consignes);
    expect(c.ownerCut).toBe(true);
    expect(c.owner.length).toBeLessThanOrEqual(OWNER_TEXT_BUDGET + 1);
    expect(c.expectations).toBe("");
    expect(c.hasMore).toBe(true);
  });
  it("Marlhes : mot court entier, consignes sur le reste du plafond", () => {
    const c = clipOwnerTexts("On est tout nouveau sur le site nous essayons. En tout cas vous allez en ressortir ressourcé.", MARLHES);
    expect(c.ownerCut).toBe(false);
    expect(c.expectationsCut).toBe(true);
    expect(c.owner.length + c.expectations.length).toBeLessThanOrEqual(OWNER_TEXT_BUDGET + 1);
    expect(c.hasMore).toBe(true);
  });
});

describe("FICHE1d · animaux nombreux", () => {
  it("FICHE1e : 5 visibles et +N (deux rangées de trois à 390 px), tous une fois déplié", () => {
    const twelve = Array.from({ length: 12 }, (_, i) => i);
    expect(PETS_VISIBLE).toBe(5);
    expect(petsShown(twelve, false)).toEqual({ shown: [0, 1, 2, 3, 4], hidden: 7 });
    expect(petsShown(twelve, true).shown).toHaveLength(12);
  });
  it("jamais de « +1 » : six animaux s'affichent tous", () => {
    expect(petsShown([1, 2, 3, 4, 5, 6], false)).toEqual({ shown: [1, 2, 3, 4, 5, 6], hidden: 0 });
    expect(petsShown([1, 2, 3, 4, 5, 6, 7], false).hidden).toBe(2);
  });
});

describe("FICHE1d · branchement", () => {
  const src = readFileSync("src/components/sits/PublicSitView.tsx", "utf8");
  it("la carte du propriétaire et les animaux du téléphone", () => {
    expect(src).toContain('clipOwnerTexts(ownerText ?? "", expectationsText ?? "")');
    expect(src).toContain('data-testid="fiche1d-read-more"');
    expect(src).toContain('{expectationsOpen ? "Réduire" : "Lire la suite"}');
    expect(src).toContain("petsShown(pets, allPetsOpen).shown.map");
    expect(src).toContain('data-testid="fiche1d-more-pets"');
    // FICHE1e : le texte du propriétaire sous la photo, sur toute la largeur de la carte.
    expect(src).toContain('<div className="flex basis-full flex-col gap-2" data-testid="fiche1-owner-text">');
    // FICHE1g : pas de « … » après une fin de phrase (« maison. … » vu sur Siros le 16/12).
    expect(src).toContain('const dots = (t: string) => (/[.!?…]\\s*$/.test(t) ? t :');
    expect(src).toContain("{memberFull && (ownerText || expectationsText) ? null : lookQuote ? (");
    expect(src).not.toMatch(/[–—]/);
  });
});
