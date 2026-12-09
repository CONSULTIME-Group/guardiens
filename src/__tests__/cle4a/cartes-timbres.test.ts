/**
 * Verrou du lot CLE4a (09/12/2026) : cartes à débloquer et timbres en base.
 * Cadre final « Les clés » du 08/12, sections 5, 6 et 9.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const SQL = readFileSync("drizzle/migrations/0215_cle4a_cartes_timbres.sql", "utf8");
const insert = SQL.slice(SQL.indexOf("INSERT INTO public.keys_cards"), SQL.indexOf("ON CONFLICT (code) DO NOTHING;"));
const CARDS = [...insert.matchAll(/\(\s*'([a-z_]+)',\s*'([a-z]+)',\s*'((?:[^']|'')+)',\s*'((?:[^']|'')+)',\s*(\d+),\s*(\d+),\s*(true|false)\)/g)].map((m) => ({
  code: m[1], famille: m[2], titre: m[3].replace(/''/g, "'"), points: Number(m[5]), active: m[7] === "true",
}));
const fnBody = (name: string) => {
  const start = SQL.indexOf(`CREATE OR REPLACE FUNCTION public.${name}(`);
  return SQL.slice(start, SQL.indexOf("$function$;", start));
};
const conditionCodes = [...fnBody("keys_card_conditions").matchAll(/SELECT '([a-z_]+)' WHERE/g)].map((m) => m[1]);

describe("CLE4a, catalogue des cartes", () => {
  it("les 27 cartes du cadre final, 25 actives (fontaine et carnet attendent les balades)", () => {
    expect(CARDS).toHaveLength(27);
    expect(CARDS.filter((c) => c.active)).toHaveLength(25);
    expect(CARDS.filter((c) => !c.active).map((c) => c.code).sort()).toEqual(["carnet_de_balades", "fontaine"]);
    expect(new Set(CARDS.map((c) => c.code)).size).toBe(27);
  });

  it("points de 10 à 30, familles du cadre", () => {
    for (const c of CARDS) {
      expect(c.points).toBeGreaterThanOrEqual(10);
      expect(c.points).toBeLessThanOrEqual(30);
      expect(["garder", "recevoir", "entraider", "sortir", "partager", "constance"]).toContain(c.famille);
    }
    expect(CARDS.find((c) => c.code === "cle_confiee")?.titre).toBe("La clé confiée");
  });

  it("chaque carte active a sa condition, et aucune condition sans carte", () => {
    const active = CARDS.filter((c) => c.active).map((c) => c.code).sort();
    expect([...conditionCodes].sort()).toEqual(active);
  });

  it("une carte paie une fois, par keys_award, et ne relance pas l'attribution", () => {
    const refresh = fnBody("keys_refresh_rewards");
    expect(refresh).toContain("'carte_debloquee'");
    expect(refresh).toContain("ON CONFLICT (user_id, card_code) DO NOTHING");
    expect(fnBody("keys_on_ledger_rewards")).toContain("NOT IN ('carte_debloquee', 'quete_terminee')");
  });

  it("le rattrapage ne déclenche aucun moment « carte gagnée » (vue à la création)", () => {
    expect(fnBody("keys_refresh_rewards")).toContain("CASE WHEN v_origin = 'backfill' THEN now() END");
  });
});

describe("CLE4a, timbres et lecture publique", () => {
  it("timbres : communes des faits réalisés, aucune date en lecture publique", () => {
    const view = SQL.slice(SQL.indexOf("CREATE OR REPLACE VIEW public.member_stamps_public"), SQL.indexOf("COMMENT ON VIEW public.member_stamps_public"));
    expect(view).not.toMatch(/first_at|created_at|seen_at/);
    expect(view).toContain("coalesce(ks.show_stamps, true)");
    expect(view).toContain("public.profile_visible_to_viewer(s.user_id, np.profile_visibility)");
    expect(view).toContain("public.keys_rewards_open_for(auth.uid())");
    expect(view).toContain("round(s.latitude, 2)");
  });

  it("cartes publiques : seulement celles choisies, profil visible, drapeau", () => {
    const view = SQL.slice(SQL.indexOf("CREATE OR REPLACE VIEW public.member_cards_public"), SQL.indexOf("CREATE OR REPLACE VIEW public.member_stamps_public"));
    expect(view).toContain("WHERE mc.shown_on_profile");
    expect(view).toContain("profile_visible_to_viewer");
    expect(view).not.toMatch(/earned_at/);
  });

  it("vues publiques en lecture seule ; fonctions des vues exécutables par anon", () => {
    for (const v of ["member_cards_public", "member_stamps_public"]) {
      expect(SQL).toContain(`REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.${v} FROM anon, authenticated;`);
    }
    expect(SQL).toContain("GRANT EXECUTE ON FUNCTION public.keys_rewards_open_for(uuid) TO anon, authenticated, service_role;");
  });

  it("trois cartes au plus sur le profil", () => {
    expect(fnBody("keys_set_profile_cards")).toContain("cardinality(v_codes) > 3");
  });

  it("13 régions de métropole et l'outre-mer", () => {
    const regions = [...fnBody("keys_region").matchAll(/THEN '([a-z_]+)'/g)].map((m) => m[1]);
    expect(new Set(regions.filter((r) => !["inconnue", "outre_mer"].includes(r))).size).toBe(13);
    const depts = [...fnBody("keys_region").matchAll(/'(\d[0-9AB])'/g)].map((m) => m[1]).filter((d) => d !== "20");
    expect(new Set(depts).size).toBe(96);
  });

  it("tâche de nuit hors des multiples de 5, par run_logged_cron", () => {
    expect(SQL).toMatch(/'keys-rewards-daily',\s+'11 4 \* \* \*'/);
    expect(SQL).toContain("public.run_logged_cron('keys-rewards-daily'");
  });
});
