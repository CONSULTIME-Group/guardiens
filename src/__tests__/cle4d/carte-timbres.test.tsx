/**
 * Lot CLE4d (09/12/2026) : carte de France des timbres (page Récompenses et
 * profil public), « Ses timbres » sur le profil, cartes choisies sur la
 * candidature.
 */
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FranceStampsMap from "@/components/keys/FranceStampsMap";
import ProfileStamps, { profileStampsSummary } from "@/components/keys/ProfileStamps";
import { elsewhereLine, franceMapLabel, franceMapPoint, splitMapStamps } from "@/lib/franceMap";
import { FRANCE_VIEWBOX } from "@/data/franceOutline";

const read = (p: string) => readFileSync(p, "utf8");

describe("projection", () => {
  it("place la métropole et la Corse dans le cadre, l'outre-mer à part", () => {
    for (const [lat, lng] of [[45.76, 4.83], [48.39, -4.49], [50.63, 3.06], [41.93, 8.74], [43.48, -1.56]]) {
      const p = franceMapPoint(lat, lng)!;
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(FRANCE_VIEWBOX.width);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(FRANCE_VIEWBOX.height);
    }
    expect(franceMapPoint(-17.54, -149.57)).toBeNull();
    expect(franceMapPoint(null, 4.8)).toBeNull();
    const brest = franceMapPoint(48.39, -4.49)!;
    const lyon = franceMapPoint(45.76, 4.83)!;
    expect(brest.x).toBeLessThan(lyon.x);
    expect(brest.y).toBeLessThan(lyon.y);
  });

  it("dit les communes en texte, celles d'outre-mer sous la carte", () => {
    const { onMap, elsewhere } = splitMapStamps([
      { commune: "Lyon", lat: 45.76, lng: 4.83 },
      { commune: "Papeete", lat: -17.54, lng: -149.57 },
    ]);
    expect(onMap.map((s) => s.commune)).toEqual(["Lyon"]);
    expect(franceMapLabel(["Lyon", "Écully"])).toBe("Carte de France avec 2 communes marquées : Lyon, Écully.");
    expect(elsewhereLine(elsewhere.map((s) => s.commune))).toBe("Et 1 commune hors de la métropole : Papeete.");
    expect(elsewhereLine([])).toBeNull();
  });
});

describe("composants", () => {
  it("la carte pose un point par commune de la métropole", () => {
    render(<FranceStampsMap stamps={[{ commune: "Lyon", lat: 45.76, lng: 4.83 }, { commune: "Écully", lat: 45.77, lng: 4.77 }]} />);
    // Lot INF1 : la carte est un groupe, chaque point un bouton (point visible et zone de toucher).
    const map = screen.getByRole("group", { name: /2 communes marquées : Lyon, Écully/ });
    expect(map.querySelectorAll("circle[data-dot]")).toHaveLength(2);
  });

  it("« Ses timbres » absent sans timbre, présent avec la carte sinon", () => {
    const { container, rerender } = render(<ProfileStamps stamps={[]} />);
    expect(container.innerHTML).toBe("");
    rerender(<ProfileStamps stamps={[{ commune: "Lyon", region: "auvergne_rhone_alpes", lat: 45.76, lng: 4.83 }]} />);
    expect(screen.getByRole("heading", { name: "Ses timbres" })).toBeTruthy();
    expect(screen.getByTestId("france-stamps-map")).toBeTruthy();
  });
});

describe("phrase du profil", () => {
  it("accorde la phrase au nombre de communes", () => {
    expect(profileStampsSummary(1)).toBe("1 commune marquée par une garde, un coup de main ou une sortie.");
    expect(profileStampsSummary(4)).toBe("4 communes marquées par des gardes, des coups de main ou des sorties.");
  });
});

describe("branchements", () => {
  it("profil public, page Récompenses, héros et candidature", () => {
    expect(read("src/pages/PublicSitterProfile.tsx")).toMatch(/<ProfileStamps stamps=\{publicStamps\} \/>/);
    expect(read("src/pages/Recompenses.tsx")).toMatch(/<FranceStampsMap stamps=\{stamps\}( size=\{\d+\})? \/>/);
    expect(read("src/components/profile/ProfileHero.tsx")).toMatch(/cardImage\(c\.code\)/);
    const list = read("src/components/sits/ApplicationsList.tsx");
    expect(list).toMatch(/usePublicCardsMany\(applications\.map/);
    expect(list).toContain('data-testid="application-cards"');
  });

  it("lectures par les vues publiques, jamais par les tables", () => {
    const hooks = read("src/hooks/useKeysRewards.ts");
    expect(hooks).toContain('db.from("member_stamps_public")');
    expect(hooks).not.toContain('db.from("keys_member_stamps")');
  });
});
