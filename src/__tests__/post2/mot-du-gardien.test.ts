/** Lot POST2 : le texte envoyé vient du gardien, et de ses réponses. */
import { beforeEach, describe, it, expect } from "vitest";
import {
  answerSentences, BARE_LETTER, composeLetter, EMPTY_ANSWERS, noteFromLetter, readLetterDraft, sitWindow, storeLetterDraft, type LetterContext,
} from "@/lib/writtenLetter";
import { sitAsks } from "@/lib/fiche1";

const TODAY = new Date(2026, 11, 31);
const askOptions = sitAsks({ petSpecies: ["cat", "cat"], hasRoutine: false, hasHouseDescription: false, houseWord: "Maison" });
const ctx: LetterContext = { window: sitWindow("13 février 2027", "20 février 2027", TODAY), sitterCity: "Chambéry", sitCity: "Annecy", askOptions };

describe("POST2, dates", () => {
  it.each([
    ["13 février 2027", "20 février 2027", "Du 13 au 20 février, êtes-vous libre ?", "Je suis libre du 13 au 20 février 2027."],
    ["28 janvier 2027", "1 février 2027", "Du 28 janvier au 1er février, êtes-vous libre ?", "Je suis libre du 28 janvier au 1er février 2027."],
    ["31 décembre 2026", "3 janvier 2027", "Du 31 décembre au 3 janvier, êtes-vous libre ?", "Je suis libre du 31 décembre 2026 au 3 janvier 2027."],
    ["20 décembre 2026", "10 janvier 2027", "D'aujourd'hui au 10 janvier, êtes-vous libre ?", "Je suis libre dès maintenant et jusqu'au 10 janvier 2027."],
    ["5 mai 2027", "5 mai 2027", "Le 5 mai, êtes-vous libre ?", "Je suis libre le 5 mai 2027."],
  ])("%s au %s", (s, e, question, free) => {
    expect(sitWindow(s, e, TODAY)).toEqual({ question, free });
  });
  it("sans date, ou une fois la garde finie : pas de question", () => {
    expect(sitWindow("", "", TODAY)).toBeNull();
    expect(sitWindow("1 décembre 2026", "30 décembre 2026", TODAY)).toBeNull();
  });
});

describe("POST2, texte envoyé", () => {
  it("sans réponse touchée, rien n'est affirmé", () => {
    expect(answerSentences(EMPTY_ANSWERS, ctx)).toEqual([]);
    expect(composeLetter("Claire", "J'aime les chats.", [])).toBe("Bonjour Claire,\n\nJ'aime les chats.");
  });
  it("les réponses touchées suivent le mot, qui reste tel quel", () => {
    const s = answerSentences({ ...EMPTY_ANSWERS, dates: "all", who: "two", travel: "car", asks: askOptions.slice(0, 2).map((a) => a.label) }, ctx);
    expect(composeLetter("Claire", "  J'ai garder des chats. ", s)).toBe(
      "Bonjour Claire,\n\nJ'ai garder des chats.\n\nJe suis libre du 13 au 20 février 2027. Nous venons à deux, en voiture, depuis Chambéry. J'aimerais en savoir plus sur le quotidien de vos chats (repas, soins, habitudes) et la remise des clés à l'arrivée.",
    );
  });
  it("cas particuliers : une partie des dates, trajet ouvert, même commune, accompagnants", () => {
    expect(answerSentences({ ...EMPTY_ANSWERS, dates: "part", part: "du 15 au 20." }, ctx)).toEqual(["Je suis libre sur une partie des dates : du 15 au 20."]);
    expect(answerSentences({ ...EMPTY_ANSWERS, travel: "open" }, ctx)).toEqual(["Le trajet reste à voir ensemble."]);
    expect(answerSentences({ ...EMPTY_ANSWERS, travel: "train" }, { ...ctx, sitterCity: "Le Mans" })).toEqual(["Je viens en train ou en car, depuis le Mans."]);
    expect(answerSentences({ ...EMPTY_ANSWERS, who: "one" }, { ...ctx, sitterCity: "Annecy" })).toEqual(["Je viens sans accompagnant."]);
    expect(answerSentences({ ...EMPTY_ANSWERS, companions: true }, { ...ctx, companions: "mes enfants" })).toEqual(["Je précise que je voyage habituellement avec mes enfants."]);
  });
  it("sans mot ni réponse, une ligne neutre ; sans prénom, un simple bonjour", () => {
    expect(composeLetter("", "", [])).toBe(`Bonjour,\n\n${BARE_LETTER}`);
  });
  it("une candidature reprise ne dit pas deux fois bonjour", () => {
    expect(noteFromLetter("Bonjour Claire,\n\nJ'aime les chats.")).toBe("J'aime les chats.");
    expect(noteFromLetter("J'aime les chats.")).toBe("J'aime les chats.");
  });
});

describe("POST2, brouillon", () => {
  beforeEach(() => sessionStorage.clear());
  it("garde le mot et les réponses, puis s'efface", () => {
    storeLetterDraft("s1", "Mon mot", { ...EMPTY_ANSWERS, who: "two" });
    expect(readLetterDraft("s1")).toEqual({ note: "Mon mot", answers: { ...EMPTY_ANSWERS, who: "two" } });
    storeLetterDraft("s1", "", EMPTY_ANSWERS);
    expect(sessionStorage.length).toBe(0);
    sessionStorage.setItem("guardiens_application_note:s1", "{abîmé");
    expect(readLetterDraft("s1").note).toBe("");
  });
});
