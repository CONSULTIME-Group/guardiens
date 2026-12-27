/**
 * Lots CLE9 puis CLE10 (12/12/2026, maquette « Proposition v4 du 12/12 », « oui
 * ça me plaît, go » de Jérémie) : le centre de récompenses dit la valeur
 * d'abord, montre un seul objectif critère par critère, le trousseau des six
 * clés avec leurs points, le barème complet, puis l'album.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { BaremeList, RewardsHeader } from "@/components/keys/Rewards";
import {
  BAREME_FAMILIES,
  CARNET_LABEL,
  GRADE_RULE,
  REWARDS_INTRO,
  coinBonusLine,
  coinChallengeTitle,
  gradeCriteria,
  gradeRankLine,
  gradeTrack,
} from "@/lib/keysCarnet";
import { GRADE_THRESHOLDS, type MyGrade } from "@/lib/keysGrades";
import { welcomeTitle } from "@/lib/keysLaunch";
import { buildNavGroups, flattenNavGroups, REWARDS_NAV_LABEL } from "@/lib/navModel";

const read = (p: string) => readFileSync(p, "utf8");
const grade = (g: Partial<MyGrade>): MyGrade => ({
  level: 2, sitter_level: 2, owner_level: 1, points: 120, facts: 0, families: 0, published: false,
  owner_sits: 0, returning_sitter: false, active_weeks: 2, commune: "Lyon", show_grade: true, ...g,
});

describe("textes", () => {
  it("le nom de la page et des entrées", () => {
    expect(CARNET_LABEL).toBe("Centre de récompenses");
    expect(REWARDS_NAV_LABEL).toBe(CARNET_LABEL);
    expect(read("src/lib/userMenuModel.ts")).toContain('label: "Centre de récompenses"');
  });

  it("l'intro dit la valeur : les points, le grade, ce que voient les membres", () => {
    expect(REWARDS_INTRO).toMatch(/points/);
    expect(REWARDS_INTRO).toMatch(/grade/);
    expect(REWARDS_INTRO).toMatch(/à côté de votre prénom/);
    expect(GRADE_RULE).toMatch(/geste confirmé/);
    expect(gradeRankLine(6)).toBe("Le plus haut des six grades");
  });

  it("aucun tiret, aucun « voisin », aucun ancien nom dans les textes du lot", () => {
    for (const f of ["src/lib/keysCarnet.ts", "src/components/keys/Rewards.tsx", "src/pages/Recompenses.tsx", "src/components/keys/KeysWelcome.tsx"]) {
      const src = read(f).replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, "");
      expect(src, f).not.toMatch(/[—–]/);
      expect(src, f).not.toMatch(/voisin/i);
      expect(src, f).not.toContain("Mes clés");
      expect(src, f).not.toContain("Mes récompenses");
    }
  });
});

describe("un seul objectif, critère par critère", () => {
  it("échelle unique (lot CLE11) : points, gestes confirmés et semaines actives vers Figure du quartier", () => {
    const c = gradeCriteria(grade({ facts: 1 }));
    expect(c.map((x) => [x.key, x.current, x.target])).toEqual([["points", 120, 150], ["facts", 1, 3], ["weeks", 2, 4]]);
    expect(c[0].rest).toBe("30 de plus");
    expect(c[2].rest).toBe("2 de plus, un geste par semaine suffit");
  });

  it("gardien ou propriétaire : les mêmes critères", () => {
    const a = gradeCriteria(grade({ published: true, points: 100 }));
    const b = gradeCriteria(grade({ published: false, points: 100 }));
    expect(a).toEqual(b);
    expect(a[0].target).toBe(GRADE_THRESHOLDS.owner[3].points);
  });

  it("au sommet : aucun critère", () => {
    expect(gradeCriteria(grade({ level: 6, points: 3180 }))).toEqual([]);
  });
});

describe("le trousseau", () => {
  it("six clés, une seule échelle, points et conditions du miroir des seuils (lot CLE11)", () => {
    const s = gradeTrack();
    expect(s.map((t) => t.points)).toEqual([0, 50, 150, 400, 1000, 2000]);
    expect(s[1].extra).toBe("+ 1 geste confirmé");
    expect(s[2].extra).toBe("+ 3 gestes confirmés, sur 4 semaines actives");
    expect(s[3].extra).toBe("+ 6 gestes confirmés, dont 2 gardes");
    expect(gradeTrack("owner")).toEqual(s);
  });
});

describe("barème", () => {
  it("complet, par famille, chaque geste une fois", () => {
    const codes = BAREME_FAMILIES.flatMap((f) => f.rows.map((r) => r.code));
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.length).toBeGreaterThanOrEqual(22);
    for (const c of ["garde_realisee", "premiere_annonce", "coup_de_main_realise", "sortie_tenue", "identite_verifiee", "objectif_coin"]) expect(codes).toContain(c);
  });

  it("points identiques au barème de la migration 0203 pour les gestes clés", () => {
    const m = read("drizzle/migrations/0203_cle1_registre.sql");
    for (const [code, pts] of [["garde_realisee", 30], ["premiere_annonce", 40], ["coup_de_main_realise", 15], ["identite_verifiee", 30]] as const) {
      const row = BAREME_FAMILIES.flatMap((f) => f.rows).find((r) => r.code === code)!;
      expect(row.points).toBe(pts);
      expect(m).toContain(`'${code}'`);
    }
  });

  it("rendu : une ligne par geste, la limite écrite", () => {
    render(<MemoryRouter><BaremeList /></MemoryRouter>);
    expect(screen.getByText("Garde réalisée")).toBeTruthy();
    expect(screen.getAllByText("3 par semaine").length).toBeGreaterThan(1);
  });

  it("le défi du coin dit qui, quoi et ce qu'on y gagne", () => {
    const c = { season_start: "2026-12-01", season_target: 6, season_done: 0, city: "Lyon" };
    expect(coinChallengeTitle(c)).toBe("Le défi de l'hiver, autour de Lyon");
    const line = coinBonusLine(c);
    expect(line).toMatch(/^Un défi à plusieurs\. Si les membres des environs font 6 gestes en tout d'ici fin février/);
    expect(line).toMatch(/chaque participant gagne 20 points et le timbre de l'hiver\.$/);
  });

  it("le barème vit dans un guide replié, la ménagerie et la carte de France en haut", () => {
    const r = read("src/components/keys/Rewards.tsx");
    expect(r).toMatch(/<details id="guide-points"[\s\S]*<BaremeList actions=\{actions\} \/>/);
    expect(r).toContain("questWhy(quest)");
    const p = read("src/pages/Recompenses.tsx");
    // Lot CLE12 : la collection reste entière sur la page, sous « Cette semaine ».
    expect(p.indexOf("<WeekSection />")).toBeLessThan(p.indexOf("<MenagerieSection m="));
    expect(p.indexOf("<MenagerieSection m=")).toBeLessThan(p.indexOf("<Trousseau />"));
    expect(p).not.toContain("AlbumTabs");
  });
});

describe("rendu et branchements", () => {
  it("en-tête : le nom en titre de niveau 1, l'intro", () => {
    render(<MemoryRouter><RewardsHeader /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1, name: "Centre de récompenses" })).toBeTruthy();
    expect(screen.getByTestId("rewards-intro").textContent).toBe(REWARDS_INTRO);
  });

  it("accueil : une feuille, le prénom et le grade de départ", () => {
    expect(welcomeTitle("Camille", 2)).toBe("Camille, vous démarrez Visage connu");
    const w = read("src/components/keys/KeysWelcome.tsx");
    expect(w).not.toContain("setStep");
    expect(w).toContain("onOpenAutoFocus");
  });

  it("entrée du menu seulement quand le jeu est ouvert", () => {
    expect(flattenNavGroups(buildNavGroups("owner", false)).some((e) => e.to === "/recompenses")).toBe(false);
    const espace = buildNavGroups("sitter", false, false, true).find((g) => g.id === "espace")!;
    expect(espace.entries.at(-1)).toMatchObject({ to: "/recompenses", label: "Centre de récompenses" });
  });

  it("barre latérale et en-tête du téléphone : carte d'identité, clé sur l'avatar, flèche seule", () => {
    const nav = read("src/components/layout/MemberSidebar.tsx");
    expect(nav).toContain('data-testid="sidebar-identity"');
    expect(read("src/components/layout/UserMenu.tsx")).toContain("formatFirstName(user.firstName)");
    expect(nav).toContain("Donner mon avis");
    expect(read("src/components/layout/AppTopBar.tsx")).toContain('<KeysIdentityBits part="badge" />');
    expect(read("src/components/layout/BackButton.tsx")).toContain('{!inline && <span className="text-sm hidden min-[380px]:inline">Retour</span>}');
  });

  it("tableau de bord : un seul bloc du jeu, en tête de la colonne de droite à l'ordinateur (CLE10b : après le récit au téléphone)", () => {
    for (const [f, role] of [["OwnerDashboard", "owner"], ["SitterDashboard", "sitter"]] as const) {
      const s = read(`src/components/dashboard/${f}.tsx`);
      const rail = s.indexOf("const railContent = (");
      expect(s.indexOf(`<DashboardBlock block="keys" space="${role}"`), f).toBeGreaterThan(0);
      const keys = s.indexOf("{isDesktopRail && keysBlock}");
      expect(keys, f).toBeGreaterThan(rail);
      expect(keys, f).toBeLessThan(s.indexOf(`block="next_step" space="${role}"`));
      expect(s, f).not.toContain("KeysWeekIdea");
    }
  });
});
