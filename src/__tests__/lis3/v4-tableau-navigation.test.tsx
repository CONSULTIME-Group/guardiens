import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

vi.mock("@/components/keys/Carnet", () => ({
  useCarnet: () => ({ enabled: true, grade: { level: 6, commune: "Lyon" }, user: { id: "u1" } }),
}));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import { AussiPourVous, AUSSI_TITLE } from "@/components/look/AussiPourVous";
import { ownerLookRows, petNamesLine, sitterLookRows, VOIR_PLUS_LABEL } from "@/lib/lookDashboard";
import { buildLookMenu, lookMenuBadge, lookSecondTab } from "@/lib/lookMenu";
import { gradeTitle } from "@/lib/keysGrades";

/**
 * Lot LIS3 (13/12/2026) : tableau de bord v4 et navigation à deux étages, derrière l'aperçu ?pinceau=1.
 * Maquettes « v4 · Une carte, une action, et la navigation à deux étages » et « Carte d'accueil · piste B ».
 */
const root = resolve(__dirname, "../../..");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");

describe("LIS3 · lignes du tableau de bord", () => {
  const todos = [
    { key: "messages", label: "Messages à lire", to: "/messages", count: 3 },
    { key: "helps", label: "Votre phrase d'entraide", to: "/ma-ligne" },
  ];

  it("propriétaire : profil, animaux, gardiens à proximité, coup de main ; jamais Messages", () => {
    const rows = ownerLookRows({
      todos, completionScore: 90, missingCount: 1, petNames: ["Rex", "Resa"],
      nearbySitters: 125, nearbyRadiusKm: 30, helpersCount: 90, hasActiveMission: false,
    });
    expect(rows.map((r) => r.key)).toEqual(["helps", "profil", "animaux", "gardiens", "coup-de-main"]);
    expect(rows[1].sub).toBe("Encore une étape · 90 %");
    expect(rows[2].sub).toBe("Rex et Resa");
    expect(rows[3].label).toBe("125 gardiens à proximité");
    expect(rows[3].sub).toBe("À moins de 30 km");
    expect(rows[4].sub).toBe("90 personnes prêtes à aider");
    expect(rows.every((r) => r.art)).toBe(true);
    expect(rows[0].sub).toBe("Dites en une ligne ce que vous aimez faire pour les autres");
  });

  it("propriétaire : profil complet, sans animal ni gardien proche, coup de main en cours", () => {
    const rows = ownerLookRows({
      todos: [], completionScore: 100, missingCount: 0, petNames: [],
      nearbySitters: 0, nearbyRadiusKm: null, helpersCount: 0, hasActiveMission: true,
    });
    expect(rows.map((r) => r.key)).toEqual(["animaux"]);
    expect(rows[0].label).toBe("Ajouter vos animaux");
  });

  it("gardien : candidatures, gardes ouvertes, aide, sorties", () => {
    const rows = sitterLookRows({
      todos, pendingApps: 2, openCount: 24, nearestKm: 14.6, nearbyMissions: 3, outingsOpen: true, applicationsPath: "/mes-candidatures",
    });
    expect(rows.map((r) => r.key)).toEqual(["helps", "candidatures", "gardes", "aide", "sorties"]);
    expect(rows[1].sub).toBe("2 en attente de réponse");
    expect(rows[2].sub).toBe("La plus proche à 15 km");
    expect(rows[3].sub).toBe("3 demandes près de chez vous");
  });

  it("prénoms des animaux", () => {
    expect(petNamesLine(["Rex"])).toBe("Rex");
    expect(petNamesLine(["Rex", "Resa", "Filou"])).toBe("Rex, Resa et Filou");
    expect(petNamesLine(["A", "B", "C", "D", "E"])).toBe("A, B, C et 2 autres");
    // LIS3b : les prénoms saisis en minuscules reprennent leur majuscule (« Rex et resa » vu en recette).
    expect(petNamesLine(["Rex", "resa"])).toBe("Rex et Resa");
  });

  it("rend les lignes illustrées, le grade et « Voir plus »", () => {
    const onToggle = vi.fn();
    const rows = ownerLookRows({ todos: [], completionScore: 90, missingCount: 2, petNames: ["Rex"], nearbySitters: 3, nearbyRadiusKm: 30, helpersCount: 0, hasActiveMission: false });
    const { getByText, getByTestId, container } = render(
      <MemoryRouter><AussiPourVous rows={rows} more={{ open: false, onToggle }} /></MemoryRouter>,
    );
    expect(getByText(AUSSI_TITLE)).toBeTruthy();
    expect(getByText("Encore 2 étapes · 90 %")).toBeTruthy();
    expect(getByText(gradeTitle(6, "Lyon"))).toBeTruthy();
    expect(container.querySelectorAll("img").length).toBe(rows.length + 1);
    fireEvent.click(getByTestId("aussi-voir-plus"));
    expect(onToggle).toHaveBeenCalled();
    expect(getByTestId("aussi-voir-plus").textContent).toContain(VOIR_PLUS_LABEL);
  });

  it("branché dans les deux tableaux de bord : choix du rôle retiré, suite repliée", () => {
    for (const f of ["src/components/dashboard/OwnerDashboard.tsx", "src/components/dashboard/SitterDashboard.tsx"]) {
      const s = read(f);
      expect(s).toContain("{!lookPhone && !compactStory && <RoleSwitch />}");
      expect(s).toContain("{!lookPhone && compactStory && <RoleSwitch />}");
      expect(s).toContain("const foldRest = lookPhone && !moreOpen;");
      expect(s).toContain("{!foldRest && (<>");
      expect(s).toContain("more={{ open: moreOpen, onToggle: () => setMoreOpen((o) => !o) }}");
    }
    expect(read("src/components/season/SeasonMemberCard.tsx")).toContain("if (isLookOn() && !desktop) return null;");
  });
});

describe("LIS3 · carte d'accueil peinte sur la page (piste B)", () => {
  const s = read("src/components/dashboard/story/StoryHero.tsx");
  it("plus de panneau givré au téléphone avec l'allure : aquarelle et sol de neige sur la page", () => {
    expect(s).toContain("const lookPage = !desktop && isLookOn();");
    expect(s).toContain('data-look-card={lookPage ? "page" : "givre"}');
    expect(s).toContain('data-testid="story-art-page"');
    expect(s).toContain("LOOK_ART.neigeSol");
    expect(read("src/styles.css")).toMatch(/html\[data-look="pinceau"\]:not\(\[data-season="hiver"\]\) \[data-look-snow\]/);
  });
});

describe("LIS3 · navigation à deux étages", () => {
  it("menu : 7 entrées au plus, ni Accueil, ni Messages, ni recherche", () => {
    const m = buildLookMenu({ role: "owner", userId: "u1", outingsOpen: true, rewardsOpen: true, isAdmin: false });
    expect(m.map((e) => e.label)).toEqual(["Mes annonces", "Trouver une garde", "Entraide et sorties", "Centre de récompenses", "Mon profil", "À lire", "Associations et projets"]);
    const all = JSON.stringify(m);
    expect(all).not.toContain('"/messages"');
    expect(all).not.toContain('"/dashboard"');
    expect(all).not.toContain('"/search"');
    expect(m.find((e) => e.key === "profil")!.children!.some((c) => c.action === "logout")).toBe(true);
    expect(m.find((e) => e.key === "lire")!.children!.map((c) => c.to)).toEqual(["/guides", "/races", "/conseils", "/actualites"]);
  });

  it("gardien : candidatures, accès, sans récompenses quand le jeu est fermé", () => {
    const m = buildLookMenu({ role: "sitter", userId: "u1", outingsOpen: false, rewardsOpen: false, isAdmin: true });
    expect(m[0].label).toBe("Mes candidatures");
    expect(m[1]).toMatchObject({ label: "Trouver un gardien", to: "/recherche-gardiens" }); // lot RCH17
    expect(m.map((e) => e.key)).not.toContain("recompenses");
    const kids = m.find((e) => e.key === "profil")!.children!.map((c) => c.label);
    expect(kids).toContain("Mon accès");
    expect(kids).toContain("Espace admin");
  });

  it("barre du bas : Gardiens ou Annonces, Messages, Menu ; la pastille du menu oublie les messages", () => {
    expect(lookSecondTab("owner").label).toBe("Gardiens");
    expect(lookSecondTab("sitter").label).toBe("Annonces");
    expect(lookMenuBadge({ sits: 2, messages: 5, entraide: 1 })).toBe(3);
    const nav = read("src/components/layout/Navigation.tsx");
    expect(nav).toContain('[{ to: "/messages", icon: MessageCircle, label: "Messages", badge: unreadCount }]');
    expect(nav).toContain('{look ? "Menu" : "Plus"}');
    expect(nav).toContain("<LookMenu");
    expect(nav).toContain("url(/look/pinceau-court.webp)");
    // LIS3b : une seule croix, celle de la feuille.
    expect(read("src/components/look/LookMenu.tsx")).not.toContain("Fermer le menu");
  });

  it("en-tête du téléphone : le logo, la cloche et la photo du membre (PHOTO7)", () => {
    const bar = read("src/components/layout/AppTopBar.tsx");
    expect(bar).toContain("const lookPhone = mobileHeader && isLookOn();");
    expect(bar).toContain("{!lookPhone && (\n              <Suspense");
    expect(bar).toContain("{!lookPhone && (\n        <span className=\"relative shrink-0\">");
    expect(bar).toContain('<MemberPhotoEntry width={29} surface="top_bar" />');
  });
});
