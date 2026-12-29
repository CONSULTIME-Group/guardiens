/** Lot GEN1 : la page d'une nouvelle ville s'écrit sans IA, à partir de données publiques. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cityPageText, nearCommunes, pickCommune, readHousing, type Commune } from "../../../supabase/functions/_shared/city-page-text";

const c = (nom: string, code: string, dep: [string, string], lng: number, lat: number, population = 5000): Commune => ({ nom, code, population, centre: { coordinates: [lng, lat] }, departement: { code: dep[0], nom: dep[1] } });
const OISE: [string, string] = ["60", "Oise"], YV: [string, string] = ["78", "Yvelines"];
const list = [c("Saint-Denis", "93066", ["93", "Seine-Saint-Denis"], 2.35, 48.93), c("Saint-Denis", "11339", ["11", "Aude"], 2.21, 43.36), c("Beauvais", "60057", OISE, 2.09, 49.44, 55550), c("Allonne", "60009", OISE, 2.11, 49.4, 1500), c("Tillé", "60639", OISE, 2.11, 49.46, 1100), c("Le Vésinet", "78650", YV, 2.13, 48.89, 16000)];

describe("GEN1, page ville", () => {
  it("choisit la bonne commune, sans hasard entre homonymes", () => {
    expect(pickCommune(list, "beauvais").commune?.code).toBe("60057");
    expect(pickCommune(list, "Saint-Denis").error).toMatch(/précisez le département/);
    expect(pickCommune(list, "Saint Denis", "Aude").commune?.code).toBe("11339");
    expect(pickCommune(list, "Beauvais", "Somme").error).toMatch(/autre département : Oise/);
    expect(pickCommune(list, "Inconnue").error).toMatch(/introuvable/);
  });
  it("écrit la même page que les pages corrigées", () => {
    const beauvais = list[2];
    const near = nearCommunes(beauvais, list, [{ slug: "allonne", city: "Allonne", department: "Oise" }]);
    const t = cityPageText({ commune: beauvais, housing: { flats: 66.3, houses: 32.7, second: 1.6 }, near });
    expect(t.h1_title).toBe("Home sitting à Beauvais : un gardien chez vous pour votre maison et vos animaux");
    expect(t.content).toContain("À Beauvais, 66 % des logements sont des appartements et 33 % des maisons ([Insee, recensement 2023]");
    expect(t.content).toContain("[Allonne](/house-sitting/allonne) (5 km)");
    expect(t.content).toContain("**Personne relais**");
    expect(t.content.length).toBeGreaterThan(1000);
    expect(JSON.stringify(t)).not.toMatch(/[–—]|voisin|cambriol|pension|stress/i);
  });
  it("mesure de mairie à mairie dans une commune étendue (lot GEN2)", () => {
    const HS: [string, string] = ["74", "Haute-Savoie"];
    const chamonix = { ...c("Chamonix-Mont-Blanc", "74056", HS, 6.9291, 45.9296), mairie: { coordinates: [6.8693, 45.9237] as [number, number] } };
    const houches = { ...c("Les Houches", "74143", HS, 6.7991, 45.8919), mairie: { coordinates: [6.7985, 45.89] as [number, number] } };
    expect(nearCommunes(chamonix, [chamonix, houches], [])[0].km).toBe(7);
  });
  it("accorde la ville et se passe de l'Insee quand il ne répond pas", () => {
    const t = cityPageText({ commune: list[5], housing: null, near: [] });
    expect(t.meta_description).toMatch(/^Home sitting au Vésinet :/);
    expect(t.content).toContain("avant de partir du Vésinet");
    expect(t.content).not.toContain("Insee");
    expect(readHousing([])).toBeNull();
  });
  it("n'appelle plus d'IA et ne réécrit jamais une page", () => {
    const src = readFileSync("supabase/functions/generate-city-page/index.ts", "utf8");
    expect(src).not.toMatch(/ai\.gateway|LOVABLE_API_KEY|\.update\(/);
  });
});
