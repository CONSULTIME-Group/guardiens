/**
 * Lot CLE9 (10/12/2026, maquette v2 « Mes récompenses, en trois temps », « ok
 * go » de Jérémie) : la page dit à quoi elle sert, se lit en trois temps, la
 * barre latérale porte une carte d'identité, « Mes récompenses » entre dans le
 * menu, la flèche seule dans l'en-tête du téléphone.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { BaremeGrid, RewardsHeader } from "@/components/keys/Rewards";
import {
  CARNET_LABEL,
  GRADE_RULE,
  PROFILE_PREVIEW_NOTE,
  REWARDS_INTRO,
  REWARDS_INTRO_FUN,
  REWARDS_STEPS,
  gradeRankLine,
} from "@/lib/keysCarnet";
import { buildNavGroups, flattenNavGroups, REWARDS_NAV_LABEL } from "@/lib/navModel";

const read = (p: string) => readFileSync(p, "utf8");

describe("textes", () => {
  it("le nom de la page et des entrées", () => {
    expect(CARNET_LABEL).toBe("Mes récompenses");
    expect(REWARDS_NAV_LABEL).toBe(CARNET_LABEL);
    expect(read("src/lib/userMenuModel.ts")).toContain('label: "Mes récompenses"');
  });

  it("l'intro dit à quoi sert la page : points, grade, repère de confiance, plaisir", () => {
    expect(REWARDS_INTRO).toMatch(/points/);
    expect(REWARDS_INTRO).toMatch(/grade/);
    expect(REWARDS_INTRO).toMatch(/repère de confiance/);
    expect(REWARDS_INTRO).toMatch(/profil et vos candidatures/);
    expect(REWARDS_INTRO_FUN).toMatch(/pour le plaisir/);
    expect(GRADE_RULE).toMatch(/gestes confirmés/);
    expect(PROFILE_PREVIEW_NOTE).toMatch(/visibles de vous seul/);
  });

  it("trois temps dans l'ordre", () => {
    expect(REWARDS_STEPS.map((s) => s.id)).toEqual(["grade", "gagner", "collection"]);
    expect(REWARDS_STEPS[0].sub).toMatch(/confiance/);
  });

  it("rang du grade", () => {
    expect(gradeRankLine(6)).toBe("Le plus haut des six grades");
    expect(gradeRankLine(2)).toBe("Grade 2 sur 6");
  });

  it("aucun tiret, aucun « voisin », aucun « Mes clés » dans les textes du lot", () => {
    for (const f of ["src/lib/keysCarnet.ts", "src/components/keys/Rewards.tsx", "src/pages/Recompenses.tsx"]) {
      const src = read(f).replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, "");
      expect(src, f).not.toMatch(/[—–]/);
      expect(src, f).not.toMatch(/voisin/i);
      expect(src, f).not.toContain("Mes clés");
    }
  });
});

describe("rendu", () => {
  it("en-tête : titre, intro, trois ancres numérotées", () => {
    render(<MemoryRouter><RewardsHeader /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1, name: "Mes récompenses" })).toBeTruthy();
    expect(screen.getByTestId("rewards-intro").textContent).toBe(REWARDS_INTRO);
    const links = screen.getByTestId("rewards-tabs").querySelectorAll("a");
    expect([...links].map((a) => a.getAttribute("href"))).toEqual(["#grade", "#gagner", "#collection"]);
    expect(links[0].textContent).toBe("1 · Mon grade");
  });

  it("barème : cinq gestes avec leurs points", () => {
    render(<MemoryRouter><BaremeGrid /></MemoryRouter>);
    expect(screen.getAllByText("+30").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Une garde réalisée").length).toBe(2); // liste téléphone, tuiles ordinateur
  });
});

describe("menu et en-têtes", () => {
  it("« Mes récompenses » dans Mon espace seulement quand le jeu est ouvert", () => {
    const closed = flattenNavGroups(buildNavGroups("owner", false));
    expect(closed.some((e) => e.to === "/recompenses")).toBe(false);
    const open = buildNavGroups("sitter", false, false, true);
    const espace = open.find((g) => g.id === "espace")!;
    expect(espace.entries.at(-1)).toMatchObject({ to: "/recompenses", label: "Mes récompenses" });
    const nav = read("src/components/layout/Navigation.tsx");
    expect(nav.match(/rewardsOpen\)/g)?.length).toBe(2); // barre latérale et feuille du téléphone
  });

  it("barre latérale : carte d'identité, prénom lisible, grade en lien, plus de pastille séparée", () => {
    const nav = read("src/components/layout/Navigation.tsx");
    expect(nav).toContain('data-testid="sidebar-identity"');
    expect(nav).toContain("formatFirstName(user?.firstName)");
    expect(nav).toContain('<KeysIdentityBits part="badge" />');
    expect(nav).not.toContain("<KeysHeaderChip");
    expect(read("src/components/keys/Carnet.tsx")).toContain("to={CARNET_PATH}");
  });

  it("en-tête du téléphone : la clé sur l'avatar, plus de pastille (lot CLE9b)", () => {
    const top = read("src/components/layout/AppTopBar.tsx");
    expect(top).not.toContain("<KeysHeaderChip");
    expect(top).toContain('<KeysIdentityBits part="badge" />');
    expect(read("src/components/layout/Navigation.tsx")).toMatch(/Donner mon avis[\s\S]{0,300}bêta/);
  });

  it("en-tête du téléphone : la flèche seule", () => {
    const back = read("src/components/layout/BackButton.tsx");
    expect(back).toContain('{!inline && <span className="text-sm hidden min-[380px]:inline">Retour</span>}');
    expect(back).toContain("h-11 w-11");
  });

  it("tableau de bord : le bandeau en tête de la colonne de droite, l'idée juste dessous", () => {
    for (const [f, role] of [["OwnerDashboard", "owner"], ["SitterDashboard", "sitter"]] as const) {
      const s = read(`src/components/dashboard/${f}.tsx`);
      const rail = s.indexOf("const railContent = (");
      const keys = s.indexOf(`<DashboardBlock block="keys" space="${role}"`);
      const quests = s.indexOf(`{isDesktopRail && <DashboardBlock block="quests" space="${role}"`);
      expect(keys, f).toBeGreaterThan(rail);
      expect(keys, f).toBeLessThan(quests);
    }
  });

  it("feuille d'accueil : la sélection s'ouvre sur le bouton principal", () => {
    const w = read("src/components/keys/KeysWelcome.tsx");
    expect(w).toContain("onOpenAutoFocus");
    expect(w).toContain("nextRef.current?.focus");
  });
});
