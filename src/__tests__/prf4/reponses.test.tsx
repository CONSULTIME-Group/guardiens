import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const page = vi.hoisted(() => ({ role: "both", saveWord: null as unknown as (k: string, ids: string[]) => void, saveText: null as unknown as ReturnType<typeof vi.fn>, sitter: {}, owner: {} }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: true, loading: false, appliesSince: null }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: page.role }, activeRole: page.role === "owner" ? "owner" : "sitter", switchRole: vi.fn() }) }));
vi.mock("@/components/seo/Head", () => ({ default: () => null }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/ma-page/AlerteFrance", () => ({ default: () => null }));
vi.mock("@/components/profile/OtherPassionsField", () => ({ default: () => null }));
vi.mock("@/pages/SitterProfile", () => ({ default: () => <p>formulaire gardien</p> }));
vi.mock("@/pages/OwnerProfile", () => ({ default: () => <p>formulaire propriétaire</p> }));
vi.mock("@/pages/MaPage", () => ({ default: () => <p>ma page</p> }));
vi.mock("@/hooks/useMaPage", () => ({ useMaPage: () => {
  const [answers, setAnswers] = useState({ sitter: page.sitter, owner: page.owner, dream: null });
  return { user: { id: "u1" }, ready: true, failed: false, saving: false, tastes: [], answers, undo: vi.fn(async () => true),
    saveWord: async (k: string, ids: string[]) => { page.saveWord(k, ids); const w = WORDS[k as WordKey].write(ids); setAnswers((a) => ({ ...a, [w.side]: { ...a[w.side as "sitter"], ...w.patch } })); return previousOf(w, answers as never); },
    saveText: page.saveText };
} }));

import Profile from "@/pages/Profile";
import OwnerProfileEntry from "@/pages/OwnerProfileEntry";
import { MAX_ENVIRONMENTS, WORDS, previousOf, wordView, type WordKey } from "@/lib/maPage";
import { answersTarget } from "@/lib/reponses";
import { countryInPhrase, zoneInPhrase } from "@/lib/lieuxEnPhrase";
import { FR_REGION_CODES, KNOWN_COUNTRY_CODES, normalizeTravelZones } from "@/lib/travelZones";
import { HOME_AMBIANCE_OPTIONS, IDEAL_SITTER_PROFILE_OPTIONS, LANGUAGE_OPTIONS, LIFE_PACE_OPTIONS, SITTER_TYPE_OPTIONS } from "@/lib/profileMatchingOptions";

const SITTER = { is_available: true, travel_zones: null, min_stay_duration: "flexible", preferred_frequency: "flexible", min_notice: "asap", preferred_environments: [], sitter_type: "", accompanied_by: "", smoker: null, has_license: null, has_vehicle: null, work_during_sit: "", life_pace: "", lifestyle: [], languages: [], meeting_preference: [], prefer_visitors: null, farm_animals_ok: null, sensitivities: [], other_passions: [], geographic_radius: 50 };
const OWNER = { presence_expected: "", news_frequency: "", meeting_preference: [], preferred_sitter_types: [], experience_required: false, home_ambiance: [], space_usage: [], visits_allowed: "", overnight_guest: "", smoker_accepted: "", specific_expectations: "", rules_notes: "" };
beforeEach(() => { page.role = "both"; page.sitter = { ...SITTER }; page.owner = { ...OWNER }; page.saveWord = vi.fn(); page.saveText = vi.fn(async () => true); window.scrollTo = vi.fn() as never; });
const open = (url: string) => render(<MemoryRouter initialEntries={[url]}>{url.startsWith("/owner") ? <OwnerProfileEntry /> : <Profile />}</MemoryRouter>);
const view = (k: WordKey, s = {}, o = {}) => wordView(k, { sitter: { ...SITTER, ...s }, owner: { ...OWNER, ...o }, dream: null } as never);

describe("PRF4 · les adresses", () => {
  it("les liens des emails, d'Alma et du tableau de bord ouvrent la bonne page", async () => {
    for (const [url, title] of [["/profile?section=mobilite", "Où et quand je garde"], ["/profile?section=profil", "Ma façon de garder"], ["/profile?section=sitter", "Ma façon de garder"], ["/owner-profile?section=rules", "Quand je confie ma maison"]]) {
      const { unmount } = open(url);
      expect(await screen.findByRole("heading", { level: 1, name: title })).toBeTruthy();
      unmount();
    }
  });
  it("un lien vers une question ouvre ce mot", async () => {
    open("/profile?section=profil&focus=trips");
    expect(await screen.findByRole("group", { name: "Vous venez" })).toBeTruthy();
    expect(answersTarget(new URLSearchParams("focus=interests"), true)?.view).toBe("gouts");
  });
  it("les autres rubriques gardent leur formulaire, et un propriétaire n'ouvre pas une page de gardien", async () => {
    open("/profile?section=experience");
    expect(await screen.findByText("formulaire gardien")).toBeTruthy();
    expect(answersTarget(new URLSearchParams("section=mobilite"), false)).toBeNull();
    expect(answersTarget(new URLSearchParams("section=communication"), true)).toBeNull();
  });
});

describe("PRF4 · où je garde", () => {
  it("aucun kilomètre à l'écran", async () => {
    open("/profile?section=mobilite");
    await screen.findByRole("heading", { level: 1 });
    fireEvent.click(document.getElementById("mot-lieux")!);
    expect(document.body.textContent).not.toMatch(/\bkm\b|kilom|rayon/i);
  });
  it("choisit des régions et des pays, puis les lit en phrase", async () => {
    open("/profile?section=mobilite");
    await screen.findByRole("heading", { level: 1 });
    fireEvent.click(document.getElementById("mot-lieux")!);
    fireEvent.click(screen.getByRole("button", { name: "dans les régions ou pays que je choisis" }));
    fireEvent.click(screen.getByRole("button", { name: "en Bretagne" }));
    fireEvent.change(screen.getByLabelText("Ajouter un pays"), { target: { value: "ES" } });
    fireEvent.click(screen.getByRole("button", { name: "C'est bon" }));
    expect(page.saveWord).toHaveBeenCalledWith("lieux", ["region:FR-BRE", "country:ES"]);
    await waitFor(() => expect(document.getElementById("mot-lieux")!.textContent).toContain("en Bretagne et en Espagne"));
  });
  it("chaque zone se dit en français, et rien d'invalide ne part en base", () => {
    for (const c of FR_REGION_CODES) expect(zoneInPhrase(`region:FR-${c}`), c).not.toBe("ailleurs en France");
    for (const [c, said] of [["ES", "en Espagne"], ["PT", "au Portugal"], ["US", "aux États-Unis"], ["MT", "à Malte"], ["MX", "au Mexique"], ["IT", "en Italie"], ["IE", "en Irlande"], ["CH", "en Suisse"], ["MA", "au Maroc"], ["GR", "en Grèce"], ["NL", "aux Pays-Bas"], ["CA", "au Canada"], ["GB", "au Royaume-Uni"], ["JP", "au Japon"]]) expect(countryInPhrase(c)).toBe(said);
    const all = KNOWN_COUNTRY_CODES.map((c) => `country:${c}`);
    expect(normalizeTravelZones(all)).toHaveLength(all.length);
  });
  it("trois paysages au plus", () => {
    const v = view("environnements");
    const three = ["Ville", "Lac", "Forêt"];
    expect(three).toHaveLength(MAX_ENVIRONMENTS);
    expect(v.toggle(three, "Vignes")).toEqual(three);
    expect(v.toggle(three, "Lac")).toEqual(["Ville", "Forêt"]);
  });
});

describe("PRF4 · les réponses", () => {
  it("les lieux se lisent du plus proche au plus loin", () => {
    expect(view("lieux", { travel_zones: ["country:ES", "region:FR-BRE"] }).text).toBe("en Bretagne et en Espagne");
  });
  it("toutes les valeurs du calcul d'affinité restent proposées", () => {
    const ids = (k: WordKey) => WORDS[k].choices.map((c) => c.id).sort();
    expect(ids("ideal")).toEqual([...IDEAL_SITTER_PROFILE_OPTIONS].sort());
    expect(ids("ambiance")).toEqual([...HOME_AMBIANCE_OPTIONS].sort());
    expect(ids("langues")).toEqual([...LANGUAGE_OPTIONS].sort());
    expect(ids("type")).toEqual([...SITTER_TYPE_OPTIONS].sort());
    expect(ids("rythme")).toEqual(LIFE_PACE_OPTIONS.map((o) => o.value).sort());
  });
  it("une ancienne valeur, absente des choix, n'est jamais effacée", () => {
    const v = view("habitudes", { lifestyle: ["Famille", "Joueur"] });
    expect(v.text).toBe("jouer");
    expect(v.toggle(v.selected, "Lève-tôt")).toEqual(["Famille", "Joueur", "Lève-tôt"]);
    expect(view("langues", { languages: ["Autre"] })).toMatchObject({ said: false, selected: ["Autre"] });
  });
  it("se lit comme on parle", () => {
    expect(view("ideal", {}, { preferred_sitter_types: ["Couple", "Famille"] }).text).toBe("un couple ou une famille");
    expect(view("ideal", {}, { preferred_sitter_types: ["Couple", "Sans préférence"] }).text).toBe("toute personne de confiance");
    expect(view("ambiance").toggle(["Calme et posé", "Campagne"], "Sportif outdoor")).toEqual(["Campagne", "Sportif outdoor"]);
  });
  it("retire une réponse sans inventer un « non »", async () => {
    page.sitter = { ...SITTER, smoker: false };
    open("/profile?section=profil");
    await screen.findByRole("heading", { level: 1 });
    fireEvent.click(document.getElementById("mot-tabac")!);
    fireEvent.click(screen.getByRole("button", { name: "Retirer ma réponse" }));
    expect(page.saveWord).toHaveBeenCalledWith("tabac", []);
    expect(WORDS.tabac.write([]).patch).toEqual({ smoker: null });
  });
  it("les précisions s'écrivent dans la fiche du propriétaire", async () => {
    open("/owner-profile?section=rules");
    fireEvent.click((await screen.findAllByRole("button", { name: "Ajouter une précision" }))[0]);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Arroser les tomates." } });
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(page.saveText).toHaveBeenCalledWith({ side: "owner", patch: { specific_expectations: "Arroser les tomates." } }));
  });
});
