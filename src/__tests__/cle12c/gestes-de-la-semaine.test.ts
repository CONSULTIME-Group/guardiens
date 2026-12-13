/** Lot CLE12c (13/12/2026) : « geste de la semaine » dans les textes en base. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const sql = readFileSync("drizzle/migrations/0230_cle12c_gestes_de_la_semaine.sql", "utf8");
const code = sql.replace(/--.*$/gm, "");

describe("CLE12c, vocabulaire en base", () => {
  it("la notification parle du geste de la semaine", () => {
    expect(code).toContain("'Geste de la semaine réalisé : +' || NEW.points || ' points'");
    expect(code).toContain("'Votre geste de la semaine est fait.'");
    expect(code).not.toMatch(/[Qq]uête/);
  });

  it("garde le type de notification, le code du geste et la notification de grade", () => {
    expect(code).toContain("NEW.action_code = 'quete_terminee'");
    expect(code).toContain("'keys_quest'");
    expect(code).toContain("'keys_grade', 'Vous voilà ' || public.keys_grade_title(v_level)");
    expect(code).toContain("keys_log_error('notify_ledger'");
  });

  it("carte et barème mis à jour sans écriture inutile, aucun UPDATE sans WHERE", () => {
    expect(code).toMatch(/UPDATE public\.keys_cards[\s\S]*WHERE code = 'calendrier'/);
    expect(code).toMatch(/UPDATE public\.keys_actions[\s\S]*WHERE code = 'quete_terminee'/);
    expect(code).not.toMatch(/[—–]/);
  });
});
