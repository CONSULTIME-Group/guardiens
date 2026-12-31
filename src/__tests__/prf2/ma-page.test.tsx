import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const flag = vi.hoisted(() => ({ on: false, loading: false }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: flag.on, loading: flag.loading, appliesSince: null }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: "both" }, activeRole: "sitter", switchRole: vi.fn() }) }));
vi.mock("@/components/seo/Head", () => ({ default: () => null }));
vi.mock("@/pages/SitterProfile", () => ({ default: () => <p>formulaire gardien</p> }));
vi.mock("@/pages/OwnerProfile", () => ({ default: () => <p>formulaire propriétaire</p> }));
vi.mock("@/pages/MaPage", () => ({ default: () => <p>ma page</p> }));

import Profile from "@/pages/Profile";
import Phrase, { type PhraseControl } from "@/components/ma-page/Phrase";
import type { SitterProfileData } from "@/hooks/useSitterProfile";
import type { OwnerProfileData } from "@/hooks/useOwnerProfile";
import { UNSAID, WORDS, goesFar, helpsInPhrase, nowSteps, previousOf, starterBio, tasteWrites, tastesInPictures, wordView, type WordKey } from "@/lib/maPage";

const sitter = (o: Partial<SitterProfileData> = {}) => ({ animal_types: [], geographic_radius: null, travel_zones: null, min_stay_duration: "flexible", work_during_sit: "", has_license: null, has_vehicle: null, is_available: false, preferred_frequency: "flexible", min_notice: "asap", preferred_environments: [], sitter_type: "", smoker: null, life_pace: "", lifestyle: [], languages: [], meeting_preference: [], prefer_visitors: null, farm_animals_ok: null, sensitivities: [], ...o }) as SitterProfileData;
const owner = (o: Partial<OwnerProfileData> = {}) => ({ presence_expected: "", news_frequency: "", meeting_preference: [], preferred_sitter_types: [], home_ambiance: [], space_usage: [], visits_allowed: "", overnight_guest: "", smoker_accepted: "", experience_required: false, ...o }) as OwnerProfileData;
const answers = (s = {}, o = {}, dream: string | null = null) => ({ sitter: sitter(s), owner: owner(o), dream });

describe("PRF2 · éteinte pour les membres", () => {
  beforeEach(() => { flag.on = false; flag.loading = false; });
  const open = (url: string) => render(<MemoryRouter initialEntries={[url]}><Profile /></MemoryRouter>);
  it("sans l'interrupteur, le profil actuel s'ouvre", async () => {
    open("/profile");
    expect(await screen.findByText("formulaire gardien")).toBeTruthy();
    expect(screen.queryByText("ma page")).toBeNull();
  });
  it("s'ouvre avec l'interrupteur, ou en aperçu", async () => {
    open("/profile?apercu=page");
    expect(await screen.findByText("ma page")).toBeTruthy();
    flag.on = true;
    open("/profile");
    expect((await screen.findAllByText("ma page")).length).toBe(2);
  });
  it("un lien vers une rubrique ouvre toujours son formulaire", async () => {
    flag.on = true;
    open("/profile?section=identite");
    expect(await screen.findByText("formulaire gardien")).toBeTruthy();
    open("/profile?focus=bio");
    expect((await screen.findAllByText("formulaire gardien")).length).toBe(2);
    expect(screen.queryByText("ma page")).toBeNull();
  });
});

describe("PRF2 · les mots", () => {
  it("ce que la base écrit seule se lit « à vous de dire »", () => {
    const a = answers({ geographic_radius: 100 });
    for (const k of ["lieux", "duree", "animaux", "presence", "transport", "attente", "nouvelles", "avant", "reve"] as WordKey[]) {
      expect(wordView(k, a)).toMatchObject({ said: false, text: UNSAID, selected: [] });
    }
  });
  it("lit les réponses enregistrées en phrases", () => {
    const a = answers({ animal_types: ["Chiens", "Chats"], travel_zones: ["local", "region:FR-BRE"], has_vehicle: true }, {}, "region:FR-COR");
    expect(wordView("animaux", a).text).toBe("des chiens et des chats");
    expect(wordView("lieux", a).text).toBe("près de chez moi et en Bretagne");
    expect(wordView("transport", a).text).toBe("en voiture");
    expect(wordView("reve", a).text).toBe("en Corse");
  });
  it("chaque mot n'écrit que dans la fiche dont il parle", () => {
    for (const k of ["dispo", "animaux", "lieux", "duree", "presence", "transport"] as WordKey[]) expect(WORDS[k].write([]).side).toBe("sitter");
    for (const k of ["attente", "nouvelles", "avant"] as WordKey[]) expect(WORDS[k].write([]).side).toBe("owner");
  });
  it("aucun choix n'est le marqueur de silence, et chaque choix se relit", () => {
    for (const k of Object.keys(WORDS) as WordKey[]) {
      for (const c of WORDS[k].choices) {
        const p = WORDS[k].write([c.id]);
        const a = p.side === "sitter" ? answers(p.patch) : p.side === "owner" ? answers({}, p.patch) : answers({}, {}, p.patch.dream_place);
        expect(wordView(k, a)).toMatchObject({ said: true, selected: [c.id] });
      }
    }
  });
  it("la rencontre n'est jamais une condition", () => {
    const v = wordView("avant", answers({}, { meeting_preference: ["Obligatoire pour moi"] }));
    expect(v.text).toBe("faire connaissance de vive voix");
    expect(v.choices.map((c) => c.id)).not.toContain("Obligatoire pour moi");
    expect(v.help).toContain("facultatif");
  });
  it("tient avec les réponses réelles des membres (relevé du 30/12/2026)", () => {
    expect(wordView("dispo", answers()).text).toBe("Dire que je suis disponible");
    expect(wordView("dispo", answers({ is_available: true })).text).toBe("Disponible pour garder");
    const zones = ["region:FR-ARA", "region:FR-BRE", "region:FR-COR", "country:ES"];
    expect(wordView("lieux", answers({ travel_zones: zones })).text).toMatch(/ et ailleurs$/);
    expect(wordView("attente", answers({}, { presence_expected: "absent" })).said).toBe(false);
    expect(helpsInPhrase("Le jardin, avec plaisir !")).toBe("le jardin, avec plaisir");
    expect(helpsInPhrase("SOS ordinateur.")).toBe("SOS ordinateur");
    expect(starterBio("", { aime: "les jardins", suis: "à l'écoute" })).toMatch(/^J'aime les jardins\./);
  });
  it("une garde ne se dit jamais en kilomètres, et la distance enregistrée ne bouge pas", () => {
    expect(JSON.stringify(Object.values(WORDS).map((w) => w.choices))).not.toMatch(/\bkm\b/);
    expect(WORDS.lieux.write(["world"]).patch).toEqual({ travel_zones: ["world"] });
    expect(wordView("lieux", answers({ travel_zones: ["country:FR", "local"] }))).toMatchObject({ text: "partout en France", selected: ["country:FR"] });
    expect(wordView("lieux", answers({ travel_zones: ["local"] })).text).toBe("près de chez moi");
    expect([goesFar(null), goesFar(["local"]), goesFar(["local", "country:FR"])]).toEqual([false, false, true]);
    expect(WORDS.lieux.help).toContain("se choisissent à part");
  });
  it("« Annuler » rend les valeurs d'avant", () => {
    const a = answers({ has_license: true, has_vehicle: false });
    expect(previousOf(WORDS.transport.write(["own_vehicle"]), a)).toEqual({ side: "sitter", patch: { has_license: true, has_vehicle: false } });
  });
  it("« tous les animaux » se choisit seul", () => {
    expect(wordView("animaux", answers()).toggle(["Chiens"], "Tous")).toEqual(["Tous"]);
    expect(wordView("animaux", answers()).toggle(["Tous"], "Chats")).toEqual(["Chats"]);
  });
});

describe("PRF2 · les goûts d'un double rôle", () => {
  const both = { sitter: ["Randonnée", "Potager"], owner: ["Randonnée", "Lecture"], shown: ["Randonnée", "Potager", "Lecture"], guards: true, hosts: true };
  it("enregistrer sans rien changer n'écrit rien", () => {
    expect(tasteWrites({ ...both, next: both.shown })).toEqual({ sitter: null, owner: null });
  });
  it("n'ajoute que ce qui vient d'être coché, sans recopier l'autre fiche", () => {
    expect(tasteWrites({ ...both, next: [...both.shown, "Ski"] })).toEqual({ sitter: ["Randonnée", "Potager", "Ski"], owner: ["Randonnée", "Lecture", "Ski"] });
  });
  it("un goût retiré part des deux fiches, avec son pluriel", () => {
    expect(tasteWrites({ sitter: ["Voyage"], owner: ["Voyages", "Lecture"], shown: ["Voyage", "Lecture"], next: ["Lecture"], guards: true, hosts: true })).toEqual({ sitter: [], owner: ["Lecture"] });
  });
  it("un gardien seul n'écrit jamais côté propriétaire", () => {
    expect(tasteWrites({ sitter: [], owner: [], shown: [], next: ["Ski"], guards: true, hosts: false })).toEqual({ sitter: ["Ski"], owner: null });
  });
  it("montre trois goûts de familles différentes d'abord", () => {
    expect(tastesInPictures(["Randonnée", "Cueillette", "Lecture", "Inconnu", "Cuisine"])).toEqual(["Randonnée", "Lecture", "Cuisine"]);
  });
});

describe("PRF2 · le bloc « Maintenant »", () => {
  const done = { photo: true, bio: "x".repeat(50), tastes: 2, guards: true, hosts: true, animalsSaid: true, quietPet: false, housePhotos: 1, verified: true, outing: false };
  it("se tait quand tout est dit", () => expect(nowSteps(done)).toEqual([]));
  it("commence par la photo, puis les mots", () => expect(nowSteps({ ...done, photo: false, bio: "", tastes: 0 })).toEqual(["photo", "bio", "gouts"]));
  it("ne demande pas de maison à qui ne fait pas garder", () => expect(nowSteps({ ...done, hosts: false, housePhotos: 0, quietPet: true })).toEqual([]));
  it("le premier jour, deux mots font une présentation comptée", () => {
    expect(starterBio("Ana", { aime: "les jardins" })).toBe("");
    expect(starterBio("Ana", { aime: "les jardins", suis: "à l'écoute" }).length).toBeGreaterThanOrEqual(50);
  });
});

describe("PRF2 · toucher un mot", () => {
  const onPick = vi.fn();
  const Try = ({ word }: { word: WordKey }) => {
    const [open, setOpen] = useState<WordKey | null>(null);
    const c: PhraseControl = { view: (k) => wordView(k, answers({ travel_zones: ["country:FR"] })), open, setOpen, done: null, saving: false, onPick, onUndo: vi.fn() };
    return <Phrase c={c} parts={["Je garde ", { word }, "."]} />;
  };
  beforeEach(() => onPick.mockClear());
  it("s'ouvre au clavier et enregistre au toucher", () => {
    render(<Try word="lieux" />);
    const word = screen.getByRole("button", { name: /partout en France/ });
    fireEvent.keyDown(word, { key: "Enter" });
    expect(word.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "partout en Europe" }));
    expect(onPick).toHaveBeenCalledWith("lieux", ["continent:EU"]);
  });
  it("plusieurs réponses s'enregistrent ensemble", () => {
    render(<Try word="animaux" />);
    fireEvent.click(screen.getByRole("button", { name: /à vous de dire/ }));
    fireEvent.click(screen.getByRole("button", { name: "des chiens" }));
    fireEvent.click(screen.getByRole("button", { name: "des chats" }));
    expect(onPick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "C'est bon" }));
    expect(onPick).toHaveBeenCalledWith("animaux", ["Chiens", "Chats"]);
  });
});
