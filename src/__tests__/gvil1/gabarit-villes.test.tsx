/**
 * Lot GVIL1 (30/12/2026) : gabarit obligatoire des guides de grandes villes.
 * Une ville qui entre dans CITY_FACTS passe tous ces contrôles.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CITY_FACTS } from "@/data/cityGuideFacts";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import { breaksLine, keepsOsmPlace, parkFilters, parkRouteUrl, seasonLines, vetsLine } from "@/lib/guideLocal";
import { guideFiche } from "@/lib/guideFiche";
import GuideParks from "@/components/guides/GuideParks";

const NEW = ["marseille", "toulouse", "montpellier", "strasbourg", "bordeaux", "lille", "le-havre", "dijon", "angers", "grenoble", "reims", "saint-denis-reunion", "noumea", "papeete", "pirae", "punaauia", "taravao", "saint-pierre", "annecy", "aix-en-provence", "clermont-ferrand", "nimes", "le-mans", "brest", "tours", "saint-denis", "amiens", "limoges"];
const FIXED = ["lyon", "villeurbanne", "saint-etienne", "toulon", "paris", "nantes", "rennes", "nice"];
const ALL = [...NEW, ...FIXED];
const words = (s: string) => {
  const w = s.toLowerCase().match(/[\p{L}\d]+/gu) ?? [];
  return new Set(w.slice(0, -3).map((_, i) => w.slice(i, i + 4).join(" ")));
};

describe("GVIL1, contenu", () => {
  it("chaque ville a ses faits et ses textes sourcés", () => {
    expect(Object.keys(CITY_FACTS).sort()).toEqual([...ALL].sort());
    for (const s of ALL) {
      const o = GUIDE_OVERRIDES[s];
      expect(o, s).toBeDefined();
      expect(o.sources.length, s).toBeGreaterThan(0);
      for (const src of o.sources) expect(src.url, s).toMatch(/^https:\/\//);
      expect(CITY_FACTS[s].readAt, s).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(CITY_FACTS[s].faq.length, s).toBeGreaterThan(0);
      expect(vetsLine(s, CITY_FACTS[s]), s).toBeTruthy();
    }
  });
  it("titres et descriptions tiennent dans Google, fiche de 4 à 5 lignes", () => {
    for (const s of NEW) {
      const o = GUIDE_OVERRIDES[s];
      expect(o.metaTitle.length, s).toBeLessThanOrEqual(60);
      // CAN1 : à Grenoble, « où promener son chien » est la recherche de l'article, le guide vise « que faire ».
      const debut = s === "grenoble" ? "Que faire à Grenoble avec son chien" : "Où promener son chien ";
      expect(o.h1.startsWith(debut), s).toBe(true);
      expect(o.keyPoints.length, s).toBeGreaterThanOrEqual(4);
      for (const row of guideFiche(o.keyPoints, null)) expect(row.label, s).not.toBe("À retenir");
    }
    for (const s of ALL) {
      expect(GUIDE_OVERRIDES[s].metaDescription.length, s).toBeLessThanOrEqual(160);
      expect(GUIDE_OVERRIDES[s].keyPoints.length, s).toBeLessThanOrEqual(5);
    }
  });
  it("chaque parc a une règle connue, sans doublon", () => {
    for (const s of ALL) {
      const seen = new Set<string>();
      for (const p of CITY_FACTS[s].parks) {
        expect(p.rule.length, `${s} ${p.name}`).toBeGreaterThan(3);
        expect(seen.has(p.name), `${s} ${p.name}`).toBe(false);
        seen.add(p.name);
      }
      expect(seen.size, s).toBeGreaterThan(1);
    }
  });
  it("Marseille : 65 parcs, 44 ouverts, Borély et le 26e centenaire fermés", () => {
    const p = CITY_FACTS.marseille.parks;
    expect(p).toHaveLength(65);
    expect(p.filter((x) => x.status !== "ferme")).toHaveLength(44);
    for (const n of ["Parc Borély", "Parc du 26e centenaire"]) expect(p.find((x) => x.name === n)?.status).toBe("ferme");
  });
  it("aucune introduction ne ressemble à une autre", () => {
    for (const a of ALL) for (const b of ALL) {
      if (a >= b) continue;
      const [x, y] = [words(GUIDE_OVERRIDES[a].intro), words(GUIDE_OVERRIDES[b].intro)];
      const common = [...x].filter((w) => y.has(w)).length;
      expect(common / Math.min(x.size, y.size), `${a} et ${b}`).toBeLessThan(0.2);
    }
  });
  it("ponctuation et vocabulaire de la maison", () => {
    for (const s of ALL) {
      const blob = JSON.stringify([GUIDE_OVERRIDES[s], CITY_FACTS[s]]);
      expect(blob, s).not.toMatch(/[–—]/);
      expect(blob, s).not.toMatch(/voisin/i);
    }
  });
  it("le générateur ne réécrit jamais ces villes", () => {
    const src = readFileSync("supabase/functions/_shared/guide-places/source.ts", "utf8");
    for (const s of ALL) expect(src, s).toContain(`"${s}"`);
  });
});

describe("GVIL1, écran", () => {
  it("la page monte les parcs et la saison, et écarte les parcs sans règle connue", () => {
    const page = readFileSync("src/pages/GuideDetail.tsx", "utf8");
    expect(page).toContain("{facts && !outings && <GuideParks");
    expect(page).toContain("{facts && !outings && <GuideSeason");
    expect(page).toContain("!facts || !!override?.places[p.id] || keepsOsmPlace(p)");
  });
  it("le filtre montre une règle à la fois, tous les parcs restent dans la page", () => {
    render(<GuideParks city="Marseille" facts={CITY_FACTS.marseille} />);
    const list = screen.getByTestId("guide-parks-list");
    expect(list.querySelectorAll("li")).toHaveLength(65);
    expect(list.querySelectorAll("li:not([hidden])")).toHaveLength(6);
    fireEvent.click(screen.getByRole("button", { name: /Fermés aux chiens/ }));
    expect(screen.getByText("Parc Borély").closest("li")?.hidden).toBe(false);
    fireEvent.click(screen.getByTestId("guide-parks-more"));
    expect(list.querySelectorAll("li:not([hidden])")).toHaveLength(21);
    expect(screen.queryByRole("link", { name: "Itinéraire vers Parc Borély" })).toBeNull();
  });
  it("les adresses OpenStreetMap mal classées sont écartées", () => {
    const k = (category: string, name: string) => keepsOsmPlace({ category, name });
    expect(k("general_park", "Grand parc du XXVIème centenaire")).toBe(false);
    for (const n of ["Association : les Amis du Chat Libre", "Club canin de la Hève", "Toulouse Veto Agility"]) expect(k("dog_park", n), n).toBe(false);
    for (const n of ["Espace canin", "Espace Cani-Ludique", "Allées des Chiens"]) expect(k("dog_park", n), n).toBe(true);
    expect(k("walk_trail", "Chemin Privé")).toBe(false);
    expect(k("walk_trail", "Promenade de l'Ouche")).toBe(true);
    expect(k("vet", "Clinique vétérinaire")).toBe(true);
  });
  it("textes tirés des faits", () => {
    expect(parkFilters(CITY_FACTS.dijon.parks).map((f) => f.key)).toEqual(["libre", "laisse"]);
    expect(parkRouteUrl(CITY_FACTS.lille.parks[0], "Lille")).toContain("destination=Parc%20Barbusse");
    expect(seasonLines(CITY_FACTS.marseille.season!).title).toBe("L'été, sortez tôt");
    expect(seasonLines(CITY_FACTS["le-havre"].season!).advice).toBeNull();
    expect(breaksLine("Le Havre", "B", "2026-12-30")).toMatch(/^Au Havre, les vacances suivent la zone B\./);
    expect(breaksLine("Lyon", "A", "2027-06-01")).toBeNull();
  });
});
