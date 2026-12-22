/**
 * Lot CLE7 (10/12/2026) : accueil de « Les clés », grade de départ,
 * notifications du jeu (migration 0223) et branchements.
 */
import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ data: null as unknown, marked: 0 }));
vi.mock("@/hooks/useKeysWelcome", () => ({
  useKeysWelcome: () => ({ data: state.data, markSeen: () => { state.marked += 1; } }),
}));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", firstName: "camille" } }) }));
vi.mock("@/hooks/useKeysGrades", async (orig) => ({
  ...(await orig<typeof import("@/hooks/useKeysGrades")>()),
  useMyGrade: () => ({ grade: null, loading: false }),
  useKeysEnabled: () => ({ enabled: true, loading: false }),
}));

import KeysWelcome from "@/components/keys/KeysWelcome";
import KeysStartCard from "@/components/keys/KeysStartCard";
import { welcomeTitle, startBecause, startCardVisible, startGradeName, type KeysWelcomeData } from "@/lib/keysLaunch";

const read = (p: string) => readFileSync(p, "utf8");
const base: KeysWelcomeData = { seen_at: null, level: 2, gardes: 2, annonces: 1, coups_de_main: 0, sorties: 0, profil: true, identite: true };

describe("grade de départ", () => {
  it("dit ce qui a compté, deux raisons au plus", () => {
    expect(startBecause(base)).toBe("Grâce à vos 2 gardes et votre annonce.");
    expect(startBecause({ ...base, gardes: 0, annonces: 0 })).toBe("Grâce à votre profil complet et votre identité vérifiée.");
    expect(startBecause({ ...base, gardes: 1, coups_de_main: 3 })).toBe("Grâce à votre garde et vos 3 coups de main.");
    expect(startBecause({ ...base, gardes: 0, annonces: 0, profil: false, identite: false })).toBeNull();
    expect(startGradeName(base)).toBe("Visage connu");
    expect(startGradeName({ level: 0 })).toBe("Nouvelle tête");
  });

  it("reste 7 jours sur Récompenses", () => {
    const now = new Date("2026-12-20T10:00:00Z");
    expect(startCardVisible({ ...base, seen_at: "2026-12-15T10:00:00Z" }, now)).toBe(true);
    expect(startCardVisible({ ...base, seen_at: "2026-12-12T10:00:00Z" }, now)).toBe(false);
    expect(startCardVisible(base, now)).toBe(false);
  });

  it("textes affirmatifs, sans tiret, sans « voisin »", () => {
    const all = read("src/lib/keysLaunch.ts") + read("src/components/keys/KeysWelcome.tsx") + read("src/components/keys/KeysStartCard.tsx") + read("drizzle/migrations/0223_cle7_lancement.sql");
    expect(all).not.toMatch(/[—–]/);
    expect(all.replace(/\/\*[\s\S]*?\*\//g, "").replace(/--.*$/gm, "")).not.toMatch(/voisin/i);
    expect(welcomeTitle("Camille", 2)).toBe("Camille, vous démarrez Visage connu");
    expect(welcomeTitle("", 2)).toBe("Vous démarrez Visage connu");
    // Lot CLE12 : au grade 1, le titre regarde la première clé.
    expect(welcomeTitle("", 1)).toBe("Votre première clé vous attend");
  });
});

describe("accueil", () => {
  beforeEach(() => { state.data = { ...base }; state.marked = 0; });
  const show = () => render(<MemoryRouter><KeysWelcome /></MemoryRouter>);

  it("lot LANC1 : fenêtre d'annonce personnelle, le bouton range l'accueil et ouvre la visite", () => {
    show();
    expect(screen.getByTestId("keys-welcome-title").textContent).toBe("Camille, vos gestes ont maintenant leurs clés");
    expect(screen.getByTestId("keys-welcome-start").textContent).toMatch(/^Vous partez de Visage connu\./);
    expect(screen.getByRole("button", { name: /Faire la visite avec Alma/ })).toBeTruthy();
    fireEvent.click(screen.getByTestId("keys-welcome-next"));
    expect(state.marked).toBe(1);
  });

  it("« Plus tard » range l'accueil ; déjà vu : rien", () => {
    const { unmount } = show();
    fireEvent.click(screen.getByTestId("keys-welcome-later"));
    expect(state.marked).toBe(1);
    unmount();
    state.data = { ...base, seen_at: "2026-12-10T00:00:00Z" };
    const { container } = show();
    expect(container.textContent).toBe("");
    expect(screen.queryByTestId("keys-welcome")).toBeNull();
  });

  it("carte du grade de départ sur Récompenses", () => {
    state.data = { ...base, seen_at: new Date().toISOString() };
    render(<KeysStartCard />);
    expect(screen.getByRole("heading", { name: "Visage connu" })).toBeTruthy();
    expect(screen.getByText("Grâce à vos 2 gardes et votre annonce.")).toBeTruthy();
  });
});

describe("branchements", () => {
  it("accueil monté dans l'espace membre (lot LANC1), grade de départ sur Récompenses", () => {
    expect(read("src/components/layout/AppLayout.tsx")).toContain("<KeysWelcome paused={!!showOnboarding || surveyActive} />");
    for (const f of ["src/components/dashboard/OwnerDashboard.tsx", "src/components/dashboard/SitterDashboard.tsx"]) {
      expect(read(f)).not.toContain("<KeysWelcome");
    }
    // Lot CLE10 : la raison du grade de départ est dans le bloc du grade.
    expect(read("src/pages/Recompenses.tsx")).toContain("<GradeHero ");
    expect(read("src/components/keys/Rewards.tsx")).toContain("startBecause(welcome)");
  });

  it("migration 0223 : drapeau ouvert seulement, rattrapage muet, niveau de départ, droits", () => {
    const m = read("drizzle/migrations/0223_cle7_lancement.sql");
    expect(m).toContain("cle7_lancement");
    expect(m).toContain("NOT public.keys_game_open() OR public.keys_is_excluded(p_user)");
    expect(m).toContain("WHEN (NEW.reverses_id IS NULL AND NEW.origin <> 'backfill')");
    expect(m).toContain("FOR EACH ROW WHEN (NEW.seen_at IS NULL)");
    expect(m).toContain("SELECT g.user_id, g.level");
    expect(m).toContain("REVOKE ALL ON FUNCTION public.keys_notify(uuid, text, text, text, text) FROM PUBLIC, anon, authenticated;");
    for (const line of m.split("\n").filter((l) => /^\s*UPDATE public\./.test(l))) expect(line).toContain("WHERE");
    expect(read("scripts/db/production-contracts.json")).toContain("0223_cle7_lancement.sql");
  });
});
