/** Lot VIL8 : textes du gabarit, point local, section de promenade, détails d'un gardien. */
import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { cityLocalLead, HOUSE_POINTS, localPoints, pilotIntro, trimCityEditorial } from "@/data/cityPilotV2";
import { sitterFacts, type SitterDetails } from "@/lib/citySitters";

const MD = [
  "## Appartement ou maison : ce qu'un gardien a besoin de savoir à Brest\nInsee.",
  "## Ce qu'il faut convenir avant de partir de Brest\n\n- **Présence** : combien d'heures.\n- **Bord de mer** : ce qui se rentre quand le vent se lève ([source](https://exemple.fr)).\n- **Frais** : qui avance.\n\nPour la suite : lien.",
  "## Sorties avec un chien à Brest\nParcs.",
  "## Garde à domicile, visites ou pension\nTexte.",
].join("\n\n");

describe("VIL8, textes", () => {
  it("les points communs remplacent la section en base, le point local reste", () => {
    expect(localPoints(MD)).toEqual([{ title: "Bord de mer", text: "Ce qui se rentre quand le vent se lève (source)." }]);
    expect(localPoints(null)).toEqual([]);
    const kept = trimCityEditorial(MD)!;
    expect(kept).toContain("Appartement ou maison");
    expect(kept).toContain("Sorties avec un chien");
    expect(kept).not.toMatch(/Ce qu'il faut convenir|visites ou pension|Pour la suite/);
    expect(trimCityEditorial(MD, { hideWalks: true })).not.toContain("Sorties avec un chien");
  });
  it("entrée des repères : la phrase de la ville, l'intro en base sans fait sourcé, jamais deux fois la même phrase", () => {
    expect(cityLocalLead("dunkerque", "Texte en base.", "Nord", false)).toMatch(/^À Dunkerque, .* Texte en base\.$/);
    expect(cityLocalLead("rennes", "Texte en base.", "Ille-et-Vilaine", true)).toBeNull();
    expect(cityLocalLead("evreux", "Une. Deux.", "Eure", false)).toBe("Une. Deux.");
    const opening = pilotIntro("Païta", { cityLine: "Une." }, "Nouvelle-Calédonie");
    expect(opening).toMatch(/Une\.$/);
    expect(cityLocalLead("paita", "Une. Deux.", "Nouvelle-Calédonie", false)).toBe("Deux.");
    expect(cityLocalLead("ville", null, "Eure", false)).toBeNull();
  });
  it("sans tiret long ni promesse de paiement", () => {
    const all = JSON.stringify(HOUSE_POINTS) + pilotIntro("Lyon", {}, "Rhône");
    expect(all).not.toMatch(/[—–]/);
    expect(all).toContain("sans paiement entre vous");
  });
});

describe("VIL8, ce qu'un gardien dit de lui", () => {
  const d = (over: Partial<SitterDetails>): SitterDetails => ({ animal_types: null, work_during_sit: null, guard_experience: "", has_vehicle: null, sitter_type: "", ...over });
  it("les animaux, puis un détail", () => {
    expect(sitterFacts(d({ animal_types: ["Chats", "Chiens"], work_during_sit: "full_remote", sitter_type: "Retraité" }))).toEqual(["Chiens et chats", "En télétravail pendant la garde"]);
    expect(sitterFacts(d({ animal_types: ["Tous", "Chats"], sitter_type: "Retraité" }))).toEqual(["Tous les animaux", "À la retraite"]);
    expect(sitterFacts(d({ animal_types: ["Chiens", "Chats", "NAC"], guard_experience: "5-20 gardes", work_during_sit: "flexible" }))).toEqual(["Chiens, chats et NAC", "Déclare 5 à 20 gardes"]);
    expect(sitterFacts(d({ animal_types: ["Chiens", "Chats", "Oiseaux", "Chevaux"], work_during_sit: "flexible" }))).toEqual(["Chiens, chats, oiseaux et d'autres animaux", "S'adapte au rythme de la maison"]);
  });
  it("rien d'inventé quand le profil est vide", () => {
    expect(sitterFacts(undefined)).toEqual([]);
    expect(sitterFacts(d({ guard_experience: "Première fois" }))).toEqual([]);
  });
});
