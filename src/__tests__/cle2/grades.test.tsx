/**
 * Verrou du lot CLE2 (08/12/2026) : grades du jeu « Les clés ».
 * Seuils identiques en base et sur le site, grade public sans points, niveau 1
 * invisible, réglage hors des profils, ordre d'affinité intact, règles de texte.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  GRADE_THRESHOLDS,
  communeLabel,
  emblemAlt,
  emblemSrc,
  gradeTitle,
  isPublicLevel,
  nextGrade,
  type MyGrade,
} from "@/lib/keysGrades";
import { GradeLine, GradeShort } from "@/components/keys/GradeInfo";
import { GRADES_FAQ, gradesJsonLd } from "@/pages/GradesGuardiens";

const SQL = readFileSync("drizzle/migrations/0204_cle2_grades.sql", "utf8");
// Lot CLE11 : la version en vigueur de keys_grade_level est celle de 0225.
const SQL_WEEKS = readFileSync("drizzle/migrations/0225_cle11_menagerie_balades.sql", "utf8");
const SQL_0206 = readFileSync("drizzle/migrations/0206_cle2_semaines_actives.sql", "utf8");
const grade = (over: Partial<MyGrade>): MyGrade => ({
  level: 1, sitter_level: 1, owner_level: 1, points: 0, facts: 0, families: 0,
  published: false, owner_sits: 0, returning_sitter: false, commune: null, show_grade: true, ...over,
});

describe("CLE2, seuils", () => {
  it("les seuils du site sont ceux de keys_grade_level (version 0225)", () => {
    const fn = SQL_WEEKS.slice(SQL_WEEKS.indexOf("FUNCTION public.keys_grade_level"), SQL_WEEKS.indexOf("$function$;", SQL_WEEKS.indexOf("FUNCTION public.keys_grade_level")));
    const [sitterCase, ownerCase] = fn.split("END AS sl");
    const s = GRADE_THRESHOLDS.sitter;
    expect(sitterCase).toContain(`p_points >= ${s[6].points} AND p_facts >= ${s[6].facts} AND p_families >= ${s[6].families} THEN 6`);
    expect(sitterCase).toContain(`p_points >= ${s[5].points} AND p_facts >= ${s[5].facts} THEN 5`);
    expect(sitterCase).toContain(`p_points >= ${s[4].points} AND p_facts >= ${s[4].facts} THEN 4`);
    expect(sitterCase).toContain(`p_points >= ${s[3].points} AND p_weeks >= ${s[3].weeks} THEN 3`);
    expect(sitterCase).toContain(`p_points >= ${s[2].points} THEN 2`);
    const o = GRADE_THRESHOLDS.owner;
    expect(ownerCase).toContain(`p_points >= ${o[6].points} AND p_facts >= ${o[6].facts} AND p_owner_sits >= ${o[6].ownerSits} THEN 6`);
    expect(ownerCase).toContain(`p_points >= ${o[5].points} AND p_facts >= ${o[5].facts} AND p_owner_sits >= ${o[5].ownerSits} AND p_returning THEN 5`);
    expect(ownerCase).toContain(`p_points >= ${o[4].points} AND p_facts >= ${o[4].facts} AND p_owner_sits >= ${o[4].ownerSits} THEN 4`);
    expect(ownerCase).toContain(`p_points >= ${o[3].points} AND p_published THEN 3`);
    expect(ownerCase).toContain(`p_points >= ${o[2].points} THEN 2`);
    expect(fn).toContain("greatest(sl, ol)");
  });

  it("une garde compte comme fait confirmé avec l'avis de l'autre personne", () => {
    expect(SQL).toMatch(/action_code = 'garde_realisee' AND EXISTS \(\s*SELECT 1 FROM public\.reviews v\s*WHERE v\.sit_id = f\.source_id AND v\.reviewee_id = f\.user_id AND v\.reviewer_id <> f\.user_id/);
    expect(SQL).toContain("v.moderation_hidden_at IS NULL");
  });

  it("Figure du quartier gardien : 4 semaines actives (lot CLE2c)", () => {
    const n = nextGrade(grade({ level: 2, points: 230, active_weeks: 2 }))!;
    expect(n.level).toBe(3);
    expect(n.pointsLeft).toBe(0);
    expect(n.extra).toBe("2 semaines actives de plus");
    expect(SQL_WEEKS).toContain("GRANT EXECUTE ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean, integer) TO anon, authenticated;");
    expect(SQL_0206).toContain("DROP FUNCTION IF EXISTS public.keys_grade_level(integer, integer, integer, boolean, integer, boolean);");
    expect(SQL_0206).toMatch(/b\.active_weeks\) g;/);
  });
  it("palier suivant : niveau 4 demande les faits confirmés", () => {
    const n = nextGrade(grade({ level: 3, points: 650, facts: 1 }))!;
    expect(n.level).toBe(4);
    expect(n.pointsLeft).toBe(0);
    expect(n.extra).toBe("2 faits confirmés de plus");
    expect(nextGrade(grade({ level: 6 }))).toBeNull();
    const owner = nextGrade(grade({ level: 2, points: 115, published: true }))!;
    expect(owner.to).toBe(120);
    expect(owner.pointsLeft).toBe(5);
  });
});

describe("CLE2, titres et emblèmes", () => {
  it("commune du profil, ville en grande ville", () => {
    expect(communeLabel("LYON 4EME")).toBe("Lyon");
    expect(communeLabel("Lyon 08")).toBe("Lyon");
    expect(communeLabel("caluire-et-cuire")).toBe("Caluire-et-Cuire");
    expect(gradeTitle(4, "Caluire-et-Cuire")).toBe("Pilier de Caluire-et-Cuire");
    expect(gradeTitle(5, "écully")).toBe("Légende d'Écully");
    expect(gradeTitle(6, null)).toBe("Maire de cœur");
    expect(gradeTitle(3, "Lyon")).toBe("Figure du quartier");
  });
  it("trois tailles par emblème, texte alternatif complet", () => {
    for (let l = 1; l <= 6; l++) for (const size of [48, 96, 320] as const) {
      expect(() => readFileSync(`public${emblemSrc(l, size)}`)).not.toThrow();
    }
    expect(emblemAlt(2)).toBe("Grade : Visage connu, la clé à votre nom");
  });
  it("le niveau 1 reste invisible en public", () => {
    expect(isPublicLevel(1)).toBe(false);
    expect(isPublicLevel(2)).toBe(true);
    const { container } = render(<MemoryRouter><GradeLine level={1} /><GradeShort level={1} /></MemoryRouter>);
    expect(container.textContent).toBe("");
    render(<MemoryRouter><GradeShort level={3} /></MemoryRouter>);
    expect(screen.getByTestId("grade-short").textContent).toBe("Figure du quartier");
  });
});

describe("CLE2, base", () => {
  it("le grade public ne transmet ni points ni faits", () => {
    const view = SQL.slice(SQL.indexOf("CREATE OR REPLACE VIEW public.member_grades_public"), SQL.indexOf("REVOKE ALL ON public.member_grades_public"));
    expect(view).toMatch(/SELECT g\.user_id, g\.level, p\.city AS commune\s+FROM/);
    expect(view).toContain("g.level >= 2");
    expect(view).toContain("coalesce(ks.show_grade, true)");
    expect(view).toContain("public.profile_visible_to_viewer(g.user_id, np.profile_visibility)");
    expect(view).toContain("f.key = 'keys_enabled' AND f.enabled");
  });
  it("statistiques fermées aux membres et aux visiteurs", () => {
    expect(SQL).toContain("REVOKE SELECT ON public.keys_grade_stats FROM anon, authenticated;");
    expect(SQL).toContain("REVOKE ALL ON FUNCTION public.keys_my_grade() FROM PUBLIC, anon;");
  });
  it("aucune écriture dans profiles, réglage dans keys_member_settings", () => {
    expect(SQL).not.toMatch(/(INSERT INTO|UPDATE)\s+public\.profiles\b/i);
    expect(SQL).not.toMatch(/ALTER TABLE public\.profiles/i);
    expect(SQL).toContain("CREATE TABLE IF NOT EXISTS public.keys_member_settings");
    expect(SQL).toContain("FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid())");
  });
  it("un visiteur peut lire la vue publique (fonctions de la vue exécutables par anon)", () => {
    const fix = readFileSync("drizzle/migrations/0205_cle2_grades_visiteurs.sql", "utf8");
    expect(fix).toContain("GRANT EXECUTE ON FUNCTION public.keys_grade_level(integer, integer, integer, boolean, integer, boolean) TO anon;");
    const grants = fix.split("\n").filter((l) => /^\s*GRANT/i.test(l));
    expect(grants).toHaveLength(1);
  });
  it("le rattrapage compte ses lignes par différence", () => {
    expect(SQL).toContain("v_lines_before bigint := (SELECT count(*) FROM public.keys_ledger l WHERE l.origin = p_origin);");
    expect(SQL).toContain("'lines', (SELECT count(*) FROM public.keys_ledger l WHERE l.origin = p_origin) - v_lines_before,");
    expect(SQL).not.toContain("l.created_at >= v_started");
  });
  it("contrat de production du lot", () => {
    const c = JSON.parse(readFileSync("scripts/db/production-contracts.json", "utf8"));
    const entry = c.contracts.find((x: any) => x.migration === "0204_cle2_grades.sql");
    expect(entry.checks.map((k: any) => k.name)).toEqual([
      "reglages_sous_rls", "seuil_niveau_4", "seuil_proprietaire", "statistiques_fermees",
      "grade_public_sans_points", "grade_public_regles", "detail_du_membre", "garde_confirmee_par_avis", "rattrapage_compte",
    ]);
  });
});

describe("CLE2, l'ordre d'affinité reste intact", () => {
  it("les listes lisent le grade sans trier dessus", () => {
    for (const f of [
      "src/components/search/SearchOwner.tsx",
      "src/components/dashboard/owner/OwnerNearbySitters.tsx",
      "src/components/sits/ApplicationsList.tsx",
    ]) {
      const src = readFileSync(f, "utf8");
      expect(src, f).toContain("usePublicGrades(");
      expect(src, f).not.toMatch(/sort\([^)]*(grade|Grade)/);
    }
    expect(readFileSync("src/lib/keysGrades.ts", "utf8")).not.toMatch(/\.sort\(/);
  });
});

describe("CLE2, textes", () => {
  const files = [
    "src/lib/keysGrades.ts",
    "src/components/keys/GradeInfo.tsx",
    "src/components/keys/KeysDashboardCard.tsx",
    "src/components/keys/GradeSettingRow.tsx",
    "src/pages/GradesGuardiens.tsx",
  ];
  it("ni tiret long, ni « voisin »", () => {
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/[–—]/);
      expect(src.toLowerCase(), f).not.toContain("voisin");
    }
  });
  it("page publique : cinq questions, données structurées identiques", () => {
    expect(GRADES_FAQ).toHaveLength(5);
    const ld = gradesJsonLd("https://guardiens.fr") as any[];
    expect(ld[0]["@type"]).toBe("FAQPage");
    expect(ld[0].mainEntity.map((q: any) => q.name)).toEqual(GRADES_FAQ.map((f) => f.q));
    for (const f of GRADES_FAQ) expect(`${f.q} ${f.a}`).not.toMatch(/\bne\b|\bn'|\bpas\b|garanti/i);
  });
});
