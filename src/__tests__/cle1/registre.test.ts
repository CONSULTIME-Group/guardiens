/** Lot CLE1 (08/12/2026) : registre des points du jeu « Les clés ». Verrou de la migration 0203. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const sql = readFileSync("drizzle/migrations/0203_cle1_registre.sql", "utf8");
const contracts = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8"));

const bareme = [...sql.matchAll(/^\s+\('([a-z_0-9]+)',\s+'([a-z_]+)',\s+'(?:[^']|'')+',\s+(\d+),\s+(NULL|\d+),\s+(NULL|\d+),\s+(NULL|\d+),\s+(NULL|'[a-z]+'),\s+(true|false)/gm)].map(
  (m) => ({ code: m[1], points: Number(m[3]), cap: m[6] === "NULL" ? null : Number(m[6]), period: m[7] === "NULL" ? null : m[7].replace(/'/g, ""), fact: m[8] === "true" }),
);
const row = (code: string) => bareme.find((b) => b.code === code);

describe("CLE1, barème du cadre final (section 4)", () => {
  it("porte les 23 lignes", () => {
    expect(bareme).toHaveLength(23);
  });
  it("garde les points et plafonds de la recette", () => {
    expect(row("premiere_annonce")).toMatchObject({ points: 40, cap: 1, period: "ever" });
    expect(row("annonce_publiee")).toMatchObject({ points: 15, cap: 2, period: "month" });
    expect(row("candidature")).toMatchObject({ points: 2, cap: 3, period: "week" });
    expect(row("candidature_reponse")).toMatchObject({ points: 5, cap: 3, period: "week" });
    expect(row("reponse_72h")).toMatchObject({ points: 5, cap: 5, period: "group" });
    expect(row("garde_realisee")).toMatchObject({ points: 30, cap: null, fact: true });
    expect(row("coup_de_main_realise")).toMatchObject({ points: 15, fact: true });
    expect(row("sortie_tenue")).toMatchObject({ points: 15, fact: true });
    expect(row("balade_publiee")).toMatchObject({ points: 10, cap: 4, period: "month", fact: true });
    expect(row("parrainage")).toMatchObject({ points: 25, cap: 5, period: "year" });
  });
  it("compte les plafonds à l'heure de Paris", () => {
    expect(sql).toContain("date_trunc('week',  l.occurred_at AT TIME ZONE 'Europe/Paris')");
  });
});

describe("CLE1, l'action du membre passe toujours", () => {
  const triggers = ["keys_on_sit", "keys_on_application", "keys_on_invitation", "keys_on_review", "keys_on_mission", "keys_on_mission_response", "keys_on_outing"];
  it.each(triggers)("%s rattrape toute erreur et l'écrit au journal", (fn) => {
    const body = sql.slice(sql.indexOf(`FUNCTION public.${fn}()`), sql.indexOf("$function$;", sql.indexOf(`FUNCTION public.${fn}()`)));
    expect(body).toContain("EXCEPTION WHEN OTHERS THEN");
    expect(body).toContain("PERFORM public.keys_log_error(");
    expect(body).toContain("RETURN NULL;");
  });
  it("pose uniquement des déclencheurs AFTER, jamais sur profiles", () => {
    const created = [...sql.matchAll(/CREATE TRIGGER (trg_keys_\w+) (AFTER|BEFORE) [^;]*? ON public\.(\w+)/g)];
    expect(created).toHaveLength(10);
    expect(created.every((m) => m[2] === "AFTER")).toBe(true);
    expect(created.some((m) => m[3] === "profiles")).toBe(false);
    expect(sql).not.toMatch(/(UPDATE|INSERT INTO|DELETE FROM)\s+public\.profiles/);
  });
});

describe("CLE1, points privés et fonctions fermées", () => {
  it("ferme tables et vue aux visiteurs, lecture du membre seul", () => {
    expect(sql).toContain("REVOKE ALL ON public.keys_actions, public.keys_ledger, public.keys_excluded_users, public.member_keys FROM PUBLIC, anon, authenticated;");
    expect(sql).toContain("USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role))");
    expect(sql).toContain("WITH (security_invoker = true)");
  });
  it("ne laisse aux membres que keys_revoke, gardée par le rôle admin", () => {
    const grants = [...sql.matchAll(/GRANT EXECUTE ON FUNCTION public\.(\w+)/g)].map((m) => m[1]);
    expect(grants).toEqual(["keys_revoke"]);
    expect(sql).toContain("IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN");
  });
  it("exclut l'équipe, les comptes de test et les comptes supprimés", () => {
    expect(sql).toContain("r.role::text IN ('admin', 'moderator')");
    expect(sql).toContain("p.account_status = 'deleted'");
    expect(sql).toContain("u.email ILIKE '%@guardiens-test.fr'");
  });
});

describe("CLE1, tâche, drapeau, rattrapage", () => {
  it("planifie keys-daily par run_logged_cron, hors des minutes multiples de 5", () => {
    const m = /cron\.schedule\(\s*'keys-daily',\s*'(\d+) (\d+) \* \* \*'/.exec(sql);
    expect(m).not.toBeNull();
    expect(Number(m![1]) % 5).not.toBe(0);
    expect(sql).toContain("public.run_logged_cron('keys-daily', 'SELECT public.keys_daily();', 0)");
  });
  it("crée le drapeau fermé et lance le rattrapage", () => {
    expect(sql).toContain("VALUES ('keys_enabled', false,");
    expect(sql.trimEnd().endsWith("SELECT public.keys_backfill(NULL, 'backfill');")).toBe(true);
  });
  it("porte son repère, sans tiret long", () => {
    expect(sql).toContain("cle1_registre");
    expect(sql).not.toMatch(/[–—]/);
  });
  it("a son contrat de production", () => {
    const c = contracts.contracts.find((x: { migration: string }) => x.migration === "0203_cle1_registre.sql");
    expect(c?.checks.map((k: { name: string }) => k.name)).toEqual([
      "tables_sous_rls", "bareme_complet", "points_fermes_aux_visiteurs", "vue_au_droit_du_lecteur", "fonctions_fermees",
      "declencheurs_poses", "erreur_rattrapee", "drapeau_present", "tache_quotidienne", "rattrapage_fait", "equipe_sans_ligne",
    ]);
  });
});
