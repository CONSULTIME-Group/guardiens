import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  NEARBY_DENSE_MIN,
  NEARBY_MEMBERS_RADIUS_KM,
  OUTING_HOUR_CHIPS,
  outingNearbyCopy,
  projetNearbyCopy,
  weekendChips,
} from "@/lib/nearbyMembers";

const read = (p: string) => readFileSync(p, "utf8");

describe("SORT-CH1 : raccourcis de jour et d'heure", () => {
  it("samedi puis dimanche à venir, jamais aujourd'hui", () => {
    // Lundi 14/12/2026
    expect(weekendChips(new Date(2026, 11, 14))).toEqual([
      { value: "2026-12-19", label: "Samedi 19" },
      { value: "2026-12-20", label: "Dimanche 20" },
    ]);
    // Samedi 19/12 : le dimanche de demain, puis le samedi suivant
    expect(weekendChips(new Date(2026, 11, 19))).toEqual([
      { value: "2026-12-20", label: "Dimanche 20" },
      { value: "2026-12-26", label: "Samedi 26" },
    ]);
    // Fin de mois
    expect(weekendChips(new Date(2026, 11, 31)).map((c) => c.value)).toEqual(["2027-01-02", "2027-01-03"]);
  });

  it("trois heures proposées, au format du champ", () => {
    expect(OUTING_HOUR_CHIPS.map((h) => h.value)).toEqual(["10:00", "14:00", "19:00"]);
    expect(OUTING_HOUR_CHIPS.map((h) => h.label)).toEqual(["10 h", "14 h", "19 h"]);
  });
});

describe("SORT-CH1 : membres proches", () => {
  it("zone dense : le chiffre et le rayon", () => {
    const c = outingNearbyCopy(121, "Caluire-et-Cuire");
    expect(c.dense).toBe(true);
    expect(c.figure).toBe("121 membres");
    expect(c.title).toBe(`habitent à moins de ${NEARBY_MEMBERS_RADIUS_KM} km de Caluire-et-Cuire.`);
    expect(c.footer).toBe("121 membres à moins de 30 km");
  });

  it("zone peu dense : les proches d'abord, au singulier quand il faut", () => {
    const one = outingNearbyCopy(1, "Loriol-sur-Drôme");
    expect(one.dense).toBe(false);
    expect(one.title).toBe("Votre sortie peut lancer le mouvement");
    expect(one.body).toContain("près de Loriol-sur-Drôme : 1 membre habite à moins de 30 km");
    expect(one.body).toContain("envoyez-le à vos proches et voisins");
    expect(outingNearbyCopy(0, "Chailley").body).toMatch(/^Guardiens démarre près de Chailley\. /);
    expect(outingNearbyCopy(NEARBY_DENSE_MIN - 1, "").dense).toBe(false);
    expect(outingNearbyCopy(NEARBY_DENSE_MIN, "").dense).toBe(true);
  });

  it("chantier : même seuil", () => {
    expect(projetNearbyCopy(99).figure).toBe("99 membres");
    expect(projetNearbyCopy(2).title).toBe("Votre chantier peut lancer le mouvement");
  });

  it("le compte lit home_members_nearby et retire le membre lui-même", () => {
    const src = read("src/lib/nearbyMembers.ts");
    expect(src).toContain('"home_members_nearby"');
    expect(src).toContain("Math.max(0, data - 1)");
  });

  it("aucun tiret long dans les textes", () => {
    for (const f of ["src/lib/nearbyMembers.ts", "src/pages/SortieCreate.tsx", "src/pages/CreateProjet.tsx"]) {
      expect(read(f), f).not.toMatch(/[—–]/);
    }
  });
});

describe("SORT-CH1 : formulaires", () => {
  const sortie = read("src/pages/SortieCreate.tsx");
  const projet = read("src/pages/CreateProjet.tsx");

  it("sortie : raccourcis, bloc des membres proches, mesure de l'abandon et des refus", () => {
    expect(sortie).toContain("weekendChips()");
    expect(sortie).toContain("OUTING_HOUR_CHIPS.map");
    expect(sortie).toContain("Un autre jour");
    expect(sortie).toContain("Une autre heure");
    expect(sortie).toContain('data-testid="outing-nearby"');
    expect(sortie).toContain('trackEvent("outing_form_abandoned"');
    expect(sortie).toContain('trackEvent("outing_submit_blocked"');
    expect(sortie).toContain('trackEvent("outing_publish_failed"');
    expect(sortie).toContain("published.current = true");
    // le bloc ne s'affiche pas en modification
    expect(sortie).toContain("!editing && nearby !== null");
  });

  it("chantier : 60 caractères, photo facultative, bloc des membres proches, origine Alma mesurée", () => {
    expect(projet).toContain("const MIN_DESC_LEN = 60;");
    expect(projet).not.toMatch(/photos\.length >= 1/);
    expect(projet).toContain("Photos du lieu <span className=\"font-normal text-muted-foreground\">(si vous voulez)</span>");
    expect(projet).toContain('data-testid="projet-nearby"');
    expect(projet).toContain("prefilled: Boolean(prefill.title)");
  });
});
