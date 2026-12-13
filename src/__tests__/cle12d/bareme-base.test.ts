/** Lot CLE12d (13/12/2026) : le barème affiché suit keys_actions, contrat de la copie 0146. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BAREME_FAMILIES, capLabel, mergeBareme, type KeysActionRow } from "@/lib/keysCarnet";

const row = (code: string, points: number, cap_count: number | null = null, cap_period: string | null = null, active = true): KeysActionRow =>
  ({ code, points, cap_count, cap_period, active });
const find = (m: ReturnType<typeof mergeBareme>, code: string) => m.flatMap((f) => f.rows).find((r) => r.code === code);

describe("CLE12d, barème lu en base", () => {
  it("sans lecture, le barème du site s'affiche tel quel", () => {
    expect(mergeBareme(null).flatMap((f) => f.rows).length).toBe(BAREME_FAMILIES.flatMap((f) => f.rows).length);
  });

  it("points et plafonds viennent de la base, libellés du site", () => {
    const m = mergeBareme([row("garde_realisee", 35), row("candidature", 2, 5, "week"), row("premiere_annonce", 40, 1, "ever")]);
    expect(find(m, "garde_realisee")).toMatchObject({ label: "Garde réalisée", points: 35 });
    expect(find(m, "candidature")?.cap).toBe("5 par semaine");
    expect(find(m, "premiere_annonce")?.cap).toBe("une fois");
  });

  it("un plafond que la base ne sait pas dire garde le texte du site, un geste éteint sort", () => {
    const m = mergeBareme([row("reponse_72h", 5, 5, "group"), row("parrainage", 25, 5, "year", false), row("carte_debloquee", 10)]);
    expect(find(m, "reponse_72h")?.cap).toBe("5 par annonce");
    expect(find(m, "parrainage")).toBeUndefined();
    expect(find(m, "carte_debloquee")?.cap).toBe("de 10 à 30 selon la carte");
  });

  it("libellés de plafond", () => {
    expect(capLabel(2, "month")).toBe("2 par mois");
    expect(capLabel(5, "year")).toBe("5 par an");
    expect(capLabel(null, "week")).toBeNull();
    expect(capLabel(20, "group")).toBeNull();
  });

  it("la lecture attend l'ouverture du guide, la note d'équipe existe", () => {
    const r = readFileSync("src/components/keys/Rewards.tsx", "utf8");
    expect(r).toContain("useKeysActions(opened)");
    expect(r).toContain('data-testid="team-preview-note"');
  });

  it("contrat de production pour la copie Lovable 0146", () => {
    const c = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8")).contracts as Array<{ migration: string; checks: unknown[] }>;
    const a = c.find((x) => x.migration === "0230_cle12c_gestes_de_la_semaine.sql")!;
    const b = c.find((x) => x.migration === "0146_cle12c_gestes_de_la_semaine.sql")!;
    expect(b.checks).toEqual(a.checks);
  });

  it("tableau de bord : « Le geste de la semaine », points lisibles (CLE12e)", () => {
    const c = readFileSync("src/components/keys/Carnet.tsx", "utf8");
    expect(c).toContain(">Le geste de la semaine<");
    expect(c).toContain("+{idea.points} points");
    expect(c).not.toContain(">L'idée de la semaine<");
  });
});
