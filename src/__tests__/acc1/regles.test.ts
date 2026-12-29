/** Lot ACC1 (29/12/2026) : règles du nouvel accueil, des goûts et de la première candidature. */
import { describe, expect, it } from "vitest";
import { ALL_TASTES, TASTE_DETAILS, TASTE_OUTINGS, TASTE_PARENT, TOP_TASTES, answerTaste, cleanTasteAnswers, detailsFor, distinctTasteCount, firstOutingTaste, nextOutingSunday, tasteOutingUrl, tasteReach, tasteSentence } from "@/lib/tastes";
import { INTEREST_OPTIONS } from "@/lib/profileMatchingOptions";
import { readOutingPrefill } from "@/lib/outingPrefill";
import { firstOffer, intentForWishes, roleForWishes, shownNeighbours, stepAfter, stepBefore, stepNumber, stepPath } from "@/lib/welcome";
import { applicationWord, datesOk, expressUrl, openingBio, petsPhrase, rangeFr, sendOutcomeFor } from "@/lib/welcomeSit";
import { computeSitterCompletion } from "@/lib/profileCompletion";
import { MIN_COMPLETION_TO_APPLY } from "@/hooks/useAccessLevel";
import { computeAffinityResultFull } from "@/lib/affinityScore";
import { toPlaces } from "@/components/accueil/CommuneField";
import { toggleIdeal, idealSentence } from "@/pages/accueil/GardienIdeal";
import { tasteIdea } from "@/lib/almaIdeas";

const LONG = /[\u2013\u2014]/;

describe("les goûts", () => {
  it("les 25 goûts déjà enregistrés ont tous leur place, sans doublon", () => {
    for (const t of INTEREST_OPTIONS) expect(ALL_TASTES, t).toContain(t);
    expect(new Set(ALL_TASTES).size).toBe(ALL_TASTES.length);
    for (const t of TOP_TASTES) expect(ALL_TASTES).toContain(t);
    for (const [k, v] of Object.entries(TASTE_PARENT)) { expect(ALL_TASTES).toContain(k); expect(ALL_TASTES).toContain(v); }
  });
  it("balades avec des chiens, avec des enfants : chacune sa sortie, chacun vient avec les siens", () => {
    for (const t of ["Balade avec des chiens", "Balade avec des enfants"]) { expect(ALL_TASTES).toContain(t); expect(TASTE_OUTINGS[t]).toBeTruthy(); }
    expect(TASTE_OUTINGS["Balade avec des enfants"].description).toContain("Chacun vient avec les siens et veille sur eux");
    const rando = TASTE_DETAILS.find((d) => d.taste === "Randonnée")!;
    expect(rando.questions.find((q) => q.key === "avec")!.options.map((o) => o.label)).toEqual(["Avec des chiens", "Avec des enfants", "Entre adultes"]);
  });
  it("un précis compte dans son large, jamais l'inverse", () => {
    expect(tasteReach("Sports nautiques")).toContain("Voile");
    expect(tasteReach("Voile")).toEqual(["Voile"]);
    expect(distinctTasteCount(["Voile", "Surf", "Sports nautiques", "Yoga"])).toBe(2);
    expect(firstOutingTaste(["Poterie", "Pâtisserie"])).toBe("Cuisine");
    expect(firstOutingTaste(["Poterie"])).toBeNull();
  });
  it("chaque sortie préparée s'ouvre complète dans le formulaire", () => {
    const now = new Date(2026, 11, 29);
    const day = nextOutingSunday("2026-12-29");
    expect(day).toBe("2027-01-10");
    for (const [taste, o] of Object.entries(TASTE_OUTINGS)) {
      const p = readOutingPrefill(new URLSearchParams(tasteOutingUrl(taste, day).split("?")[1]), now);
      expect(p, taste).toMatchObject({ title: o.title, category: o.category, date: day, time: o.time });
      if (o.activity) expect(p.activity, taste).toBe(o.activity);
      expect(`${o.title}${o.description}${o.cta}`).not.toMatch(LONG);
    }
    for (const d of ["2026-12-28", "2026-12-29", "2027-01-02", "2027-01-03"]) { const n = nextOutingSunday(d); expect(new Date(`${n}T12:00:00`).getDay()).toBe(0); expect(Date.parse(n) - Date.parse(d)).toBeGreaterThanOrEqual(7 * 86_400_000); }
  });
  it("affiner : trois goûts au plus, réponses de la liste seulement, une phrase qui se lit", () => {
    expect(detailsFor(["Randonnée", "Cuisine", "Lecture", "Vélo"])).toHaveLength(3);
    const d = TASTE_DETAILS[0];
    let a = answerTaste({}, d, d.questions[0], "tranquille");
    a = answerTaste(a, d, d.questions[3], "chiens");
    a = answerTaste(a, d, d.questions[3], "enfants");
    expect(tasteSentence(d, a)).toBe("Randonnée : tranquille, avec des chiens, avec des enfants.");
    expect(answerTaste(a, d, d.questions[0], "soutenu")["Randonnée"].rythme).toEqual(["soutenu"]);
    expect(cleanTasteAnswers({ "Randonnée": { rythme: ["tranquille", "pirate"], x: ["y"] }, Pirate: {} })).toEqual({ "Randonnée": { rythme: ["tranquille"] } });
    expect(cleanTasteAnswers("x")).toEqual({});
  });
  it("l'affinité rapproche la voile des sports nautiques", () => {
    const r = computeAffinityResultFull({ interests: ["Voile", "Lecture"] } as any, { interests: ["Sports nautiques", "Lecture"] } as any);
    expect(JSON.stringify(r)).toContain("Lecture et sports nautiques en commun");
  });
});

describe("le parcours", () => {
  it("quatre écrans numérotés, et l'on saute « affiner » sans goût à affiner", () => {
    expect(["tente", "gouts", "moi", "affiner"].map((s) => stepNumber(s as never))).toEqual(["1 sur 4", "2 sur 4", "3 sur 4", "4 sur 4"]);
    expect(stepNumber("esprit")).toBeNull();
    expect(stepAfter("moi", false)).toBe("commencer"); expect(stepAfter("moi")).toBe("affiner");
    expect(stepBefore("commencer", false)).toBe("moi"); expect(stepBefore("esprit")).toBeNull();
    expect(stepPath("moi", "https://pirate.fr")).toBe("/arrivee/accueil/moi?next=%2Fdashboard");
  });
  it("les envies donnent le rôle et l'intention", () => {
    expect([roleForWishes(["garder"]), roleForWishes(["confier", "sortir"]), roleForWishes(["garder", "confier"]), roleForWishes(["sortir"]), roleForWishes([])]).toEqual(["sitter", "owner", "both", "both", "both"]);
    expect([intentForWishes(["garder", "confier"]), intentForWishes(["garder"]), intentForWishes(["sortir"])]).toEqual(["owner", "sitter", "entraide"]);
  });
  it("la proposition montre seulement ce qui existe", () => {
    const sit = { id: "s", title: "", city: "Quimper", startDate: null, endDate: null };
    expect(firstOffer({ wishes: ["garder", "sortir"], taste: "Cuisine", sit }).kind).toBe("garde");
    expect(firstOffer({ wishes: ["garder", "sortir"], taste: "Cuisine", sit: null }).kind).toBe("sortie");
    expect(firstOffer({ wishes: [], taste: null, sit: null }).kind).toBe("service");
    expect([shownNeighbours(9), shownNeighbours(10), shownNeighbours(null)]).toEqual([null, 10, null]);
  });
  it("l'idée du tableau de bord donne le nombre à partir de dix, sinon aucune mention", () => {
    const now = new Date(2026, 11, 29);
    expect(tasteIdea("Randonnée", 54, now)!.title).toContain("54 membres aiment aussi la randonnée");
    expect(tasteIdea("Randonnée", null, now)!.title).not.toMatch(/\d/);
    expect(tasteIdea("Poterie", 54, now)).toBeNull();
  });
  it("une commune à plusieurs codes les propose", () => {
    expect(toPlaces([{ nom: "Lyon", codesPostaux: ["69001", "69005"] }], "lyon")).toHaveLength(2);
    expect(toPlaces([{ nom: "Lyon", codesPostaux: ["69001", "69005"] }], "69005")).toEqual([{ city: "Lyon", postalCode: "69005" }]);
  });
});

describe("la première candidature et la première annonce", () => {
  const g = { ownerName: "Sophie", startDate: "2027-02-13", endDate: "2027-02-21", pets: [{ name: "a", species: "cat" }, { name: "b", species: "cat" }] };
  const me = { firstName: "Marc", city: "Écully" };
  const a = { free: "oui", animals: ["Chats", "Chiens"], comes: "Solo" } as const;
  it("le mot ne dit que ce qui a été répondu", () => {
    const w = applicationWord(g, me, { ...a, animals: [...a.animals] });
    expect(w).toContain("Bonjour Sophie,"); expect(w).toContain("vos deux chats aussi"); expect(w).toContain("Je suis libre du 13 au 21 février, tout du long. Je viendrais en solo.");
    expect(applicationWord(g, me, { free: null, animals: [], comes: null })).not.toMatch(/libre|viendrais/);
    expect(w).not.toMatch(LONG); expect(w).not.toMatch(/\n\n\n/);
  });
  it("animaux et dates se lisent", () => {
    expect([petsPhrase([{ species: "dog" }], "ses"), petsPhrase([{ species: "dog" }, { species: "cat" }], "vos"), petsPhrase([], "vos")]).toEqual(["son chien", "vos animaux", ""]);
    expect(rangeFr("2027-01-28", "2027-02-03")).toBe("du 28 janvier au 3 février");
  });
  it("un compte tout neuf atteint 30 % avec ces seules réponses", () => {
    const bio = openingBio(me, { ...a, animals: [...a.animals] });
    expect(bio.length).toBeGreaterThanOrEqual(50);
    expect(openingBio({ firstName: "Al", city: "Eu" }, { free: "oui", animals: [], comes: "Solo" }).length).toBeGreaterThanOrEqual(50);
    expect(MIN_COMPLETION_TO_APPLY).toBe(30);
    expect(computeSitterCompletion({ role: "sitter", first_name: "Marc", postal_code: "69130", city: "Écully", country: "FR", bio, animal_types: ["Chats"] }).score).toBeGreaterThanOrEqual(MIN_COMPLETION_TO_APPLY);
  });
  it("chaque refus de la base a son message", () => {
    expect([sendOutcomeFor(null), sendOutcomeFor({ code: "23505" }), sendOutcomeFor({ message: "SIT_CLOSED: x" }), sendOutcomeFor({ message: "PROFILE_INCOMPLETE: x" }), sendOutcomeFor({ message: "x" })].map((o) => ("reason" in o ? o.reason : "ok"))).toEqual(["ok", "already", "closed", "profile", "failed"]);
  });
  it("les dates ouvrent le formulaire rapide", () => {
    expect(datesOk("2027-02-13", "2027-02-21", "2026-12-29")).toBe(true);
    for (const [s, e] of [["2026-12-01", "2027-01-01"], ["2027-02-13", "2027-02-13"], ["", "2027-02-13"]]) expect(datesOk(s, e, "2026-12-29")).toBe(false);
    expect(expressUrl("2027-02-13", "2027-02-21")).toBe("/sits/create?express=1&source=signup&via=accueil&debut=2027-02-13&fin=2027-02-21");
  });
  it("le gardien idéal : « Peu importe » efface le reste", () => {
    expect(toggleIdeal(["Couple"], "Sans préférence")).toEqual(["Sans préférence"]);
    expect(toggleIdeal(["Sans préférence"], "Couple")).toEqual(["Couple"]);
    expect(idealSentence(["Couple", "Famille"], "", "equilibre")).toBe("J'aimerais un couple ou une famille, au rythme équilibré.");
  });
});
