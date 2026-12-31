/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const page = vi.hoisted(() => ({ owner: {} as Record<string, unknown>, pets: [] as Record<string, unknown>[], ok: true, saveWord: null as unknown as Mock<(...a: any[]) => any>, saveText: null as unknown as Mock<(...a: any[]) => any>, updatePet: null as unknown as Mock<(...a: any[]) => any>, addPet: null as unknown as Mock<(...a: any[]) => any>, removePet: null as unknown as Mock<(...a: any[]) => any>, suggest: null as unknown as Mock<(...a: any[]) => any> }));
vi.mock("@/hooks/useMaPageFlag", () => ({ useMaPageFlag: () => ({ on: true, loading: false, preview: false }) }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/lib/profileSaved", () => ({ trackProfileSaved: vi.fn() }));
vi.mock("@/hooks/useAlmaPetSuggestion", () => ({ useAlmaPetSuggestion: () => page.suggest }));
vi.mock("@/components/breeds/BreedEditorialLink", () => ({ default: ({ label }: { label: string }) => <a href="/races/x">{label}</a> }));
vi.mock("@/components/breeds/BreedAutocompleteInput", () => ({ default: ({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) => <input id={id} value={value} onChange={(e) => onChange(e.target.value)} /> }));
vi.mock("@/pages/OwnerProfile", () => ({ default: () => <p>formulaire propriétaire</p> }));
vi.mock("@/hooks/useMaPage", () => ({ useMaPage: () => {
  const [pets, setPets] = useState(page.pets);
  const [owner, setOwner] = useState(page.owner);
  return { user: { id: "u1" }, ready: true, failed: false, saving: false, tastes: [], extras: { housePhotos: [] }, answers: { sitter: {}, owner, dream: null }, undo: vi.fn(async () => true), saveText: page.saveText, pets,
    saveWord: async (k: WordKey, ids: string[]) => { page.saveWord(k, ids); const w = WORDS[k].write(ids); setOwner((o) => ({ ...o, ...w.patch })); return w; },
    updatePet: async (a: { id: string }) => { page.updatePet(a); if (page.ok) setPets((l) => l.map((x) => (x.id === a.id ? a : x))); return page.ok; },
    addPet: async (a: object) => { page.addPet(a); if (!page.ok) return null; setPets((l) => [...l, { ...a, id: "n1" }]); return "n1"; },
    removePet: async (id: string) => { page.removePet(id); if (page.ok) setPets((l) => l.filter((x) => x.id !== id)); return page.ok; } };
} }));

import OwnerProfileEntry from "@/pages/OwnerProfileEntry";
import { SPECIES, petAgeInPhrase, petDays, petWho, petWordView, type PetWord } from "@/lib/animauxEnPhrases";
import { WORDS, wordView, type WordKey } from "@/lib/maPage";
import { isAnswersSection } from "@/lib/reponses";
import { PET_SPECIES_LABELS } from "@/lib/petLabels";
import { PLACE_EQUIPMENTS } from "@/lib/sitStory";

const HOME = { property_type: "house", environment: "countryside", environments: [], rooms_count: 0, bedrooms_count: 0, equipments: [], car_required: false, car_required_answered_at: null, accessible: false, description: "", city: "Lyon" };
const PET = { id: "a1", species: "dog", breed: "Golden retriever", name: "moka", age: 4, photo_url: "", character: "Câlin et joueur", alone_duration: "6h", walk_duration: "1h", medication: "Aucune ", food: "", special_needs: "", activity_level: "moderate", owner_breed_note: "" };
beforeEach(() => { page.owner = { ...HOME }; page.pets = [{ ...PET }]; page.ok = true; for (const k of ["saveWord", "updatePet", "addPet", "removePet", "suggest"] as const) page[k] = vi.fn<(...a: any[]) => any>(); page.saveText = vi.fn(async () => true); window.scrollTo = vi.fn() as never; });
const open = async (section: string) => { render(<MemoryRouter initialEntries={[`/owner-profile?section=${section}`]}><OwnerProfileEntry /></MemoryRouter>); await screen.findByRole("heading", { level: 1 }); };
const view = (k: WordKey, o = {}) => wordView(k, { sitter: {}, owner: { ...HOME, ...o }, dream: null } as never);
const say = (parts: ReadonlyArray<string | { word: PetWord }>, pet: object) => parts.map((p) => (typeof p === "string" ? p : petWordView(p.word, pet as never).text)).join("");
const text = () => document.body.textContent!.replace(/\s+/g, " ");

describe("PRF5 · ma maison", () => {
  it("s'ouvre à la même adresse et se lit en phrases", async () => {
    page.owner = { ...HOME, environments: ["campagne", "foret"], rooms_count: 4, bedrooms_count: 2, equipments: ["Jardin", "WiFi"], car_required: true };
    await open("housing");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Ma maison");
    expect(text()).toContain("C'est une maison, à la campagne et près de la forêt. Elle a quatre pièces, dont deux chambres.");
    expect(text()).toContain("il y a un jardin et le wifi.");
    expect(text()).toContain("une voiture est nécessaire. En fauteuil roulant, on y circule à vous de dire.");
  });
  it("sans réponse, n'affirme rien : ni la campagne de la base, ni l'inaccessibilité", async () => {
    await open("housing");
    expect(text()).toContain("C'est une maison. Elle se trouve à vous de dire. Le nombre de pièces : à vous de dire.");
    expect(text()).not.toContain("campagne");
    expect(view("fauteuil").said).toBe(false);
  });
  it("garde un équipement que la page ne propose plus", async () => {
    page.owner = { ...HOME, equipments: ["Lave-linge", "Jardin"] };
    await open("housing");
    fireEvent.click(document.getElementById("mot-equipements")!);
    fireEvent.click(screen.getByRole("button", { name: "une piscine" }));
    fireEvent.click(screen.getByRole("button", { name: "C'est bon" }));
    expect(page.saveWord).toHaveBeenCalledWith("equipements", ["Lave-linge", "Jardin", "Piscine"]);
    for (const e of PLACE_EQUIPMENTS) expect(WORDS.equipements.choices.some((c) => c.id === e), e).toBe(true);
  });
  it("les nombres, la voiture et le silence s'écrivent comme avant", () => {
    expect(view("pieces", { rooms_count: 6 }).text).toBe("plus de cinq pièces");
    expect(view("chambres", { bedrooms_count: 1 }).text).toBe("une chambre");
    expect(WORDS.pieces.write(["6"]).patch).toEqual({ rooms_count: 6 });
    expect(WORDS.pieces.write([]).patch).toEqual({ rooms_count: 0 });
    expect(WORDS.voiture.write([]).patch).toEqual({ car_required: false, car_required_answered_at: null });
    expect(["housing", "animals", "rules"].every(isAnswersSection) && !isAnswersSection("communication")).toBe(true);
  });
});

describe("PRF5 · mes animaux", () => {
  it("un animal se lit en phrases, sans genre", async () => {
    await open("animals");
    expect(text()).toContain("Moka est un chien, golden retriever, de quatre ans.");
    expect(text()).toContain("Son caractère : câlin et joueur.");
    expect(text()).toContain("On sort une heure par jour, avec de bonnes balades. Moka peut rester sans compagnie jusqu'à six heures.");
    expect(text()).toContain("Côté médicaments : aucun.");
    expect(screen.getByText("Lire la fiche golden retriever")).toBeTruthy();
  });
  it("ce qui manque se demande à la suite, et les sorties seulement pour un chien", () => {
    const cat = { ...PET, name: "Félix", species: "cat", breed: "", age: null, walk_duration: "1h", alone_duration: "never", activity_level: "calm" };
    expect(say(petWho(cat as never), cat)).toBe("Félix est un chat. Sa race : à vous de dire. Son âge : à vous de dire.");
    expect(say(petDays(cat as never), cat)).toBe("Félix a toujours besoin de compagnie. Son rythme est calme.");
    const dog = { ...PET, walk_duration: "none" };
    expect(say(petDays(dog as never), dog)).toContain("Côté sorties : pas besoin de sortir. Moka peut");
    expect([petAgeInPhrase(0), petAgeInPhrase(1), petAgeInPhrase(35), petAgeInPhrase(null)]).toEqual(["de moins d'un an", "d'un an", "de 35 ans", ""]);
    expect(SPECIES.map((s) => s.id).sort()).toEqual(Object.keys(PET_SPECIES_LABELS).sort());
  });
  it("toucher un mot n'écrit que ce mot, et s'annule", async () => {
    await open("animals");
    fireEvent.click(document.getElementById("mot-balade")!);
    fireEvent.click(screen.getByRole("button", { name: "une demi-heure par jour" }));
    fireEvent.click(await screen.findByRole("button", { name: "Annuler" }));
    await waitFor(() => expect(page.updatePet).toHaveBeenCalledTimes(2));
    expect(page.updatePet.mock.calls[0][0]).toEqual({ ...PET, walk_duration: "30min" });
    expect(page.updatePet.mock.calls[1][0]).toEqual(PET);
  });
  it("un âge impossible ne part pas ; une panne garde le champ ouvert", async () => {
    await open("animals");
    fireEvent.click(document.getElementById("mot-age")!);
    const age = screen.getByLabelText("Son âge, en années");
    const ok = screen.getByRole("button", { name: "C'est bon" }) as HTMLButtonElement;
    for (const bad of ["abc", "500", "4"]) { fireEvent.change(age, { target: { value: bad } }); expect(ok.disabled, bad).toBe(true); }
    page.ok = false;
    fireEvent.change(age, { target: { value: "5" } });
    fireEvent.click(ok);
    await waitFor(() => expect(page.updatePet).toHaveBeenCalledWith({ ...PET, age: 5 }));
    expect((screen.getByLabelText("Son âge, en années") as HTMLInputElement).value).toBe("5");
  });
  it("un nouvel animal : qui, et son nom, rien d'inventé", async () => {
    page.pets = [];
    await open("animals");
    fireEvent.click(screen.getByRole("button", { name: "un chat" }));
    fireEvent.change(screen.getByLabelText("Son nom"), { target: { value: " Félix " } });
    fireEvent.click(screen.getByRole("button", { name: "C'est bon" }));
    expect(await screen.findByText(/Félix est sur votre page/)).toBeTruthy();
    expect(page.addPet).toHaveBeenCalledWith(expect.objectContaining({ species: "cat", name: "Félix", age: null, walk_duration: null, alone_duration: null, activity_level: null }));
    expect(page.suggest).toHaveBeenCalled();
    expect(text()).toContain("Félix est un chat.");
  });
  it("retirer demande une confirmation", async () => {
    await open("animals");
    fireEvent.click(screen.getByRole("button", { name: "Retirer Moka de ma page" }));
    expect(page.removePet).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Oui, retirer Moka" }));
    expect(await screen.findByText("Moka n'est plus sur votre page.")).toBeTruthy();
    expect(page.removePet).toHaveBeenCalledWith("a1");
  });
});
