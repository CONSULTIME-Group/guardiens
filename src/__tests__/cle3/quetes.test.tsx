/**
 * Verrou du lot CLE3 (08/12/2026) : quêtes du jeu « Les clés ».
 * Catalogue de 33 quêtes de 10 à 30 points, quête « Lancez quelque chose près
 * de chez vous » pour les deux rôles, chaque quête du catalogue proposée par la
 * base, liens remplis par le contexte, droits fermés, tâches journalisées,
 * textes du bloc et place fixe en tête du tableau de bord.
 */
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  nextQuestsLine,
  periodLabel,
  questHref,
  questWhy,
  seriesLine,
  type MemberQuest,
  type MyQuests,
} from "@/lib/keysQuests";

const SQL = readFileSync("drizzle/migrations/0207_cle3_quetes.sql", "utf8");

/** Lignes du catalogue : (code, famille, role, title, why, points, cta_label, cta_href, kind, actions, priority, ...). */
function catalogue() {
  const block = SQL.slice(SQL.indexOf("INSERT INTO public.keys_quests"), SQL.indexOf("ON CONFLICT (code) DO NOTHING"));
  const rows = block.split("\n").filter((l) => l.trim().startsWith("('"));
  return rows.map((l) => {
    const m = l.match(/^\s*\('([a-z_0-9]+)', '([a-z_]+)', '(owner|sitter|all)', '((?:[^']|'')*)', '((?:[^']|'')*)', (\d+), '((?:[^']|'')*)', '([^']*)', '(ledger|profile)', (ARRAY\[[^\]]*\]|'\{\}'), (\d+)/);
    if (!m) throw new Error(`ligne illisible : ${l}`);
    return {
      code: m[1], role: m[3], title: m[4].replace(/''/g, "'"), why: m[5].replace(/''/g, "'"),
      points: Number(m[6]), cta: m[7], href: m[8], kind: m[9], actions: m[10], priority: Number(m[11]),
    };
  });
}

function fnBody(name: string) {
  const i = SQL.indexOf(`FUNCTION public.${name}(`);
  return SQL.slice(i, SQL.indexOf("$function$;", i));
}

describe("CLE3, catalogue", () => {
  const rows = catalogue();

  it("33 quêtes, de 10 à 30 points, codes uniques", () => {
    expect(rows).toHaveLength(33);
    expect(new Set(rows.map((r) => r.code)).size).toBe(33);
    for (const r of rows) {
      expect(r.points, r.code).toBeGreaterThanOrEqual(10);
      expect(r.points, r.code).toBeLessThanOrEqual(30);
    }
  });

  it("« Lancez quelque chose près de chez vous » : propriétaires et gardiens, +20, besoin, offre ou sortie", () => {
    const l = rows.find((r) => r.code === "lancer")!;
    expect(l.role).toBe("all");
    expect(l.points).toBe(20);
    expect(l.title).toBe("Lancez quelque chose près de chez vous");
    expect(l.actions).toContain("'entraide_publiee'");
    expect(l.actions).toContain("'sortie_publiee'");
    expect(l.why).toMatch(/champignons/);
    expect(l.why).toMatch(/kermesse/);
    expect(l.why).toMatch(/projet participatif/);
    // Toujours faisable : proposée à tout membre, sans condition.
    expect(fnBody("keys_quest_candidates")).toContain("SELECT 'lancer', '{}'::jsonb FROM flags\n");
  });

  it("chaque quête du catalogue a sa règle dans keys_quest_candidates", () => {
    const body = fnBody("keys_quest_candidates");
    for (const r of rows) expect(body, r.code).toMatch(new RegExp(`'${r.code}'`));
  });

  it("chaque repère de lien est fourni par le contexte de la quête", () => {
    const body = fnBody("keys_quest_candidates");
    for (const r of rows) {
      for (const [, key] of r.href.matchAll(/\{([a-z_]+)\}/g)) {
        const branch = body.slice(body.indexOf(`'${r.code}'`), body.indexOf("UNION ALL", body.indexOf(`'${r.code}'`)));
        expect(branch, `${r.code} → ${key}`).toContain(`'${key}'`);
      }
    }
  });

  it("une quête de profil a son relevé dans keys_quest_profile_done", () => {
    const body = fnBody("keys_quest_profile_done");
    for (const r of rows.filter((x) => x.kind === "profile")) expect(body, r.code).toContain(`WHEN '${r.code}'`);
    // Secours de « Lancez » : un besoin ou une sortie publiés cette semaine, même plafonnés au registre.
    expect(body).toContain("WHEN 'lancer'");
  });

  it("textes sans tiret long ni demi-cadratin, sans comparaison", () => {
    for (const r of rows) {
      expect(`${r.title} ${r.why} ${r.cta}`, r.code).not.toMatch(/[–—]/);
    }
  });

  it("saisons : fêtes du 7 au 27 décembre 2026, vacances d'hiver jusqu'au 20 février 2027", () => {
    expect(SQL).toContain("DATE '2026-12-28', DATE '2027-02-20'");
    expect(SQL).toContain("DATE '2026-12-07', DATE '2026-12-27'");
    expect(fnBody("keys_quest_candidates")).toContain("is_owner AND NOT has_open_sit AND NOT winter AND NOT fetes");
  });

  it("deux quêtes de la situation, puis une quête à créer qui tourne ; deux quêtes d'une même famille au plus", () => {
    const body = fnBody("keys_assign_quests");
    const p1 = body.indexOf("-- 1. Situation : deux quêtes au plus.");
    const p2 = body.indexOf("-- 2. Une quête à créer, qui tourne.");
    const p3 = body.indexOf("-- 3. Complément par la situation.");
    expect(p1).toBeGreaterThan(0);
    expect(p2).toBeGreaterThan(p1);
    expect(p3).toBeGreaterThan(p2);
    expect(body.slice(p1, p2)).toContain("EXIT WHEN v_rank >= 2;");
    expect(body.slice(p2, p3)).toContain("WHERE priority >= 60\n           ORDER BY md5(p_user::text || v_week::text || code) LIMIT 1");
    expect(body.slice(p3)).toContain("EXIT WHEN v_rank >= 3;");
    expect(body).toContain("f = r.famille) >= 2;");
    const creative = rows.filter((r) => r.priority >= 60).map((r) => r.code).sort();
    expect(creative).toEqual(["atelier", "balade_chiens", "demander_aide", "lancer", "parrainage", "projet_participatif", "proposer_aide", "soiree_jeux"]);
  });
});

describe("CLE3, base", () => {
  it("droits posés avant la RLS, aucune clé vers auth.users", () => {
    for (const t of ["keys_quests", "keys_member_quests", "keys_measure_snapshots"]) {
      const revoke = SQL.indexOf(`REVOKE ALL ON public.${t} FROM anon, authenticated;`);
      const rls = SQL.indexOf(`ALTER TABLE public.${t} ENABLE ROW LEVEL SECURITY;`);
      expect(revoke, t).toBeGreaterThan(0);
      expect(rls, t).toBeGreaterThan(revoke);
      const service = SQL.indexOf(`GRANT ALL ON public.${t} TO service_role;`);
      expect(service, t).toBeGreaterThan(revoke);
      expect(rls, t).toBeGreaterThan(service);
    }
    expect(SQL).not.toMatch(/REFERENCES auth\.users/);
  });

  it("un membre lit ses quêtes et rien d'autre ; seules keys_my_quests et la mesure sont appelables", () => {
    expect(SQL).toContain("CREATE POLICY keys_member_quests_own ON public.keys_member_quests FOR SELECT TO authenticated USING (user_id = auth.uid());");
    expect(SQL).toContain("GRANT EXECUTE ON FUNCTION public.keys_my_quests() TO authenticated;");
    for (const f of ["keys_quest_candidates(uuid, date)", "keys_assign_quests(uuid, date)", "keys_complete_quest(uuid)", "keys_check_quests(uuid, date)", "keys_assign_week()", "keys_quests_daily()"]) {
      expect(SQL, f).toContain(`REVOKE ALL ON FUNCTION public.${f} FROM PUBLIC, anon, authenticated;`);
    }
    expect(fnBody("keys_measure_snapshot")).toContain("'admin only'");
  });

  it("« Quête terminée » payée une fois, au barème de la quête, par keys_award", () => {
    const body = fnBody("keys_complete_quest");
    expect(body).toContain("WHERE mq.id = p_member_quest AND mq.status = 'open'");
    expect(body).toContain("keys_award(v.user_id, 'quete_terminee', 'keys_member_quests', v.id");
  });

  it("le déclencheur du registre ignore ses propres lignes et ne bloque jamais le geste", () => {
    const body = fnBody("keys_on_ledger_quest");
    expect(body).toContain("NEW.action_code <> 'quete_terminee'");
    expect(body).toContain("EXCEPTION WHEN OTHERS THEN");
    expect(SQL).toContain("CREATE TRIGGER trg_keys_ledger_quest AFTER INSERT ON public.keys_ledger");
  });

  it("tâches journalisées par run_logged_cron, minutes hors des multiples de 5", () => {
    const jobs = [...SQL.matchAll(/cron\.schedule\(\s*'([a-z-]+)',\s*'(\d+) [^']*'/g)];
    expect(jobs.map((j) => j[1]).sort()).toEqual(["keys-assign-week", "keys-quests-daily"]);
    for (const j of jobs) expect(Number(j[2]) % 5, j[1]).not.toBe(0);
    expect(SQL.match(/run_logged_cron\('keys-/g)).toHaveLength(2);
  });

  it("drapeau fermé : aucune attribution du lundi, quêtes réservées à la recette admin", () => {
    expect(fnBody("keys_assign_week")).toContain("RETURN jsonb_build_object('week', v_week, 'skipped', 'keys_enabled_off');");
    expect(fnBody("keys_my_quests")).toContain("AND NOT public.has_role(v_user, 'admin') THEN");
  });

  it("semaine de Paris : lundi", () => {
    expect(fnBody("keys_week_start")).toContain("date_trunc('week', p_at AT TIME ZONE 'Europe/Paris')::date");
  });

  it("contrat de production déclaré", () => {
    const c = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8"));
    const entry = c.contracts.find((x: { migration: string }) => x.migration === "0207_cle3_quetes.sql");
    expect(entry?.checks?.length).toBeGreaterThanOrEqual(6);
  });
});

const quest = (over: Partial<MemberQuest>): MemberQuest => ({
  id: "q1", code: "lancer", rank: 1, status: "open", title: "Lancez quelque chose près de chez vous",
  why: "Toutes les idées comptent.", points: 20, cta_label: "Publier mon idée", cta_href: "/publier", context: {}, ...over,
});

describe("CLE3, textes", () => {
  it("lien rempli par le contexte, sans lien quand un repère manque", () => {
    expect(questHref(quest({ cta_href: "/sits/{sit_id}", context: { sit_id: "abc" } }))).toBe("/sits/abc");
    expect(questHref(quest({ cta_href: "/sits/{sit_id}", context: {} }))).toBeNull();
    expect(questHref(quest({}))).toBe("/publier");
  });

  it("phrase propre à la quête quand le contexte la donne", () => {
    expect(questWhy(quest({ code: "postuler", context: { city: "Chasselay", distance_km: 13, start_date: "2027-01-09", end_date: "2027-01-20" } })))
      .toBe("Une garde à Chasselay, à 13 km de chez vous, du 9 au 20 janvier.");
    expect(questWhy(quest({ code: "postuler", context: { city: "nice", distance_km: 0 } }))).toBe("Une garde à Nice, tout près de chez vous.");
    expect(questWhy(quest({ code: "repondre_candidats", context: { count: 2 } })))
      .toBe("2 candidatures attendent votre réponse. Une réponse sous 72 heures rassure les gardiens qui ont postulé.");
    expect(questWhy(quest({ code: "repondre_besoin", context: { title: "Arroser le potager", city: "Bourg-lès-Valence" } })))
      .toBe("« Arroser le potager », à Bourg-lès-Valence.");
    expect(questWhy(quest({ code: "postuler", why: "Une garde ouverte dans votre rayon.", context: {} }))).toBe("Une garde ouverte dans votre rayon.");
    expect(questWhy(quest({ code: "repondre_invitation", context: { owner_first_name: "Marcel", city: "Rouans" } })))
      .toBe("Marcel vous invite à candidater pour sa garde à Rouans. Postulez, ou dites que vous n'êtes pas disponible.");
  });

  it("période, série et prochaines quêtes", () => {
    expect(periodLabel("2026-12-26", "2026-12-30")).toBe("du 26 au 30 décembre");
    expect(periodLabel("2026-12-28", "2027-01-03")).toBe("du 28 décembre au 3 janvier");
    expect(periodLabel("2027-02-01", "2027-02-05")).toBe("du 1er au 5 février");
    expect(seriesLine(0)).toBe("Série : 0 semaine sur 4");
    expect(seriesLine(3)).toBe("Série : 3 semaines sur 4");
    expect(seriesLine(6)).toBe("Série : 6 semaines d'affilée");
    expect(nextQuestsLine("2026-12-21")).toBe("Nouvelles quêtes lundi 21 décembre.");
  });
});

let mockQuests: MyQuests | null = null;
vi.mock("@/hooks/useKeysGrades", () => ({
  useMyQuests: () => ({ quests: mockQuests, loading: false }),
}));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

describe("CLE3, bloc « Vos quêtes de la semaine »", () => {
  it("la première quête ouverte porte le seul bouton plein ; une quête faite garde sa place, cochée", async () => {
    const { default: KeysQuestsCard } = await import("@/components/keys/KeysQuestsCard");
    mockQuests = {
      week_start: "2026-12-14", next_week: "2026-12-21", series: 3,
      quests: [
        quest({ id: "a", code: "postuler", rank: 1, status: "done", title: "Postulez à une garde qui vous correspond", points: 10, cta_href: "/sits/{sit_id}", context: { sit_id: "s1" } }),
        quest({ id: "b", code: "repondre_besoin", rank: 2, title: "Répondez à un besoin d'entraide", points: 10, cta_label: "Voir le besoin", cta_href: "/petites-missions/{mission_id}", context: { mission_id: "m1", title: "Arroser le potager", city: "Valence" } }),
        quest({ id: "c", code: "galerie", rank: 3, title: "Ajoutez trois photos à votre galerie", points: 10, cta_label: "Ajouter des photos", cta_href: "/profile?section=galerie" }),
      ],
    };
    render(<MemoryRouter><KeysQuestsCard role="sitter" /></MemoryRouter>);
    const done = screen.getByTestId("keys-quest-postuler");
    expect(done.getAttribute("data-status")).toBe("done");
    expect(within(done).getByTestId("keys-quest-points").textContent).toBe("+10 points gagnés");
    expect(within(done).queryByTestId("keys-quest-cta")).toBeNull();
    expect(done.querySelector("p")!.className).toContain("line-through");
    expect(screen.getByTestId("keys-quest-repondre_besoin").className).toContain("bg-[#F3F8F4]");
    expect(screen.getByRole("button", { name: "Comment fonctionnent les quêtes" })).toBeTruthy();
    const ctas = screen.getAllByTestId("keys-quest-cta");
    expect(ctas.map((a) => a.getAttribute("href"))).toEqual(["/petites-missions/m1", "/profile?section=galerie"]);
    expect(ctas[0].className).toContain("bg-primary");
    expect(ctas[1].className).not.toContain("bg-primary");
    expect(screen.getByTestId("keys-quests-series").textContent).toBe("Série : 3 semaines sur 4");
    expect(screen.getByTestId("keys-quests-next").textContent).toContain("Nouvelles quêtes lundi 21 décembre.");
  });

  it("rien sans quête (drapeau fermé ou aucune attribution)", async () => {
    const { default: KeysQuestsCard } = await import("@/components/keys/KeysQuestsCard");
    mockQuests = null;
    const { container } = render(<MemoryRouter><KeysQuestsCard role="owner" /></MemoryRouter>);
    expect(container.innerHTML).toBe("");
  });
});

describe("CLE3, place fixe", () => {
  it("en tête de la colonne principale au téléphone, de la colonne de droite à l'ordinateur, dans les deux espaces", () => {
    for (const [file, role] of [["OwnerDashboard", "owner"], ["SitterDashboard", "sitter"]] as const) {
      const src = readFileSync(`src/components/dashboard/${file}.tsx`, "utf8");
      const rail = src.indexOf("const railContent = (");
      expect(src.indexOf(`{isDesktopRail && <DashboardBlock block="quests" space="${role}"`), file).toBeGreaterThan(rail);
      expect(src.indexOf(`{isDesktopRail && <DashboardBlock block="quests" space="${role}"`), file).toBeLessThan(src.indexOf(`block="next_step" space="${role}"`));
      const main = src.indexOf('<div className="min-w-0 space-y-[34px] md:space-y-[52px] lg:space-y-[32px]">');
      const phone = src.indexOf(`{!isDesktopRail && <DashboardBlock block="quests" space="${role}"`);
      expect(phone, file).toBeGreaterThan(main);
      expect(src.slice(main, phone).split("\n").length, file).toBeLessThanOrEqual(3);
    }
  });

  it("« Votre prochain geste » s'efface quand les quêtes sont là", () => {
    const src = readFileSync("src/components/keys/KeysDashboardCard.tsx", "utf8");
    expect(src).toContain("{!hasQuests(quests) && (");
  });
});

describe("CLE3b, attribution", () => {
  it("aucun DELETE ni UPDATE sans WHERE (safeupdate de Supabase), version 0208", () => {
    const fix = readFileSync("drizzle/migrations/0208_cle3b_attribution.sql", "utf8");
    expect(fix).toContain("DELETE FROM keys_tmp_candidates WHERE true;");
    expect(fix).toContain("REVOKE ALL ON FUNCTION public.keys_assign_quests(uuid, date) FROM PUBLIC, anon, authenticated;");
    for (const stmt of fix.match(/\b(DELETE FROM|UPDATE) [^;]+;/g) ?? []) expect(stmt).toMatch(/WHERE/);
  });
});

describe("CLE3d, relevés et branchements des points", () => {
  const fix = readFileSync("drizzle/migrations/0209_cle3d_releves.sql", "utf8");
  it("chaque quête dont le geste peut se faire sans ligne au registre a son relevé", () => {
    for (const code of ["repondre_candidats", "inviter_gardiens", "guide_maison", "laisser_avis", "mener_coup_de_main"]) {
      expect(fix, code).toContain(`WHEN '${code}' THEN`);
    }
  });
  it("chaque quête du catalogue finit par le registre avec un geste existant, ou par un relevé", () => {
    const actions = readFileSync("drizzle/migrations/0203_cle1_registre.sql", "utf8");
    const releves = fnBody("keys_quest_profile_done") + fix;
    const block = SQL.slice(SQL.indexOf("INSERT INTO public.keys_quests"), SQL.indexOf("ON CONFLICT (code) DO NOTHING"));
    for (const line of block.split("\n").filter((l) => l.trim().startsWith("('"))) {
      const code = line.match(/^\s*\('([a-z_0-9]+)'/)![1];
      const acts = [...(line.match(/ARRAY\[([^\]]*)\]/)?.[1] ?? "").matchAll(/'([a-z_0-9]+)'/g)].map((m) => m[1]);
      for (const a of acts) expect(actions, `${code} → ${a}`).toContain(`'${a}'`);
      if (acts.length === 0 || ["candidature", "entraide_publiee", "annonce_publiee", "premiere_annonce", "reponse_72h", "invitations_3", "guide_maison", "parrainage"].some((a) => acts.includes(a))) {
        if (code !== "parrainage") expect(releves, `relevé ${code}`).toContain(`WHEN '${code}'`);
      }
    }
  });
  it("la chaîne des points tourne sur Postgres local en CI", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8"));
    expect(pkg.scripts["test:sql:cle3"]).toBe("node scripts/test-cle3-points.mjs");
    const ci = readFileSync(".github/workflows/test-guard.yml", "utf8");
    expect(ci).toContain("npm run test:sql:cle3");
    expect(ci).toContain("node scripts/test-no-unbounded-dml.mjs");
  });
});

