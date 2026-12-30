import { describe, expect, it, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { bubblePlacement, presentSteps, spotlightRect, TOUR_END_ACTION, tourSteps, TOUR_HREF } from "@/lib/keysTour";
import { launchStartLine, launchTitle } from "@/lib/keysLaunch";

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
const read = (p: string) => readFileSync(p, "utf8");

describe("LANC1 : textes", () => {
  it("titre et point de départ", () => {
    expect(launchTitle("Martine")).toBe("Martine, vos gestes ont maintenant leurs clés");
    expect(launchTitle(null)).toBe("Vos gestes ont maintenant leurs clés");
    expect(launchStartLine(1, 60)).toBe("Vous partez de Nouvelle tête avec 60 points. Un geste confirmé, et vous devenez Visage connu.");
    expect(launchStartLine(1, 0)).toBe("Vous partez de Nouvelle tête. Un geste confirmé, et vous devenez Visage connu.");
    expect(launchStartLine(2, 80, "Encore 70 points pour devenir Figure du quartier.")).toBe("Vous partez de Visage connu avec 80 points. Encore 70 points pour devenir Figure du quartier.");
  });
  it("aucun tiret long ni demi-cadratin, aucune « quête »", () => {
    for (const f of ["src/lib/keysTour.ts", "src/lib/keysLaunch.ts", "src/components/keys/KeysTour.tsx", "src/components/keys/KeysWelcome.tsx"]) {
      const t = read(f);
      expect(t).not.toMatch(/[–—]/);
      expect(t.replace(/keys_quest\w*/g, "")).not.toMatch(/quête/i);
    }
  });
});

describe("LANC1 : étapes", () => {
  it("six étapes, la première suit le grade", () => {
    expect(tourSteps(1).map((s) => s.key)).toEqual(["cle", "prochain-pas", "six-cles", "cartes", "coin", "collection"]);
    expect(tourSteps(1)[0].title).toBe("Votre clé");
    expect(tourSteps(3)[0].title).toBe("Votre grade");
    expect(TOUR_END_ACTION.label).toBe("Voir mon prochain pas");
  });
  it("une étape sans bloc se saute", () => {
    const present = new Set(['[data-tour="grade"]', '[data-testid="six-cles"]', '[data-tour="collection"]']);
    const out = presentSteps(tourSteps(1), (s) => present.has(s));
    expect(out.map((s) => s.key)).toEqual(["cle", "six-cles", "collection"]);
    expect(out[1].target).toBe('[data-testid="six-cles"]');
  });
  it("la zone éclairée laisse la place à la bulle au téléphone", () => {
    const s = spotlightRect({ top: 72, left: 16, width: 358, height: 900 }, 390, 844, 260, true);
    expect(s.top + s.height).toBeLessThanOrEqual(844 - 260 - 12);
    expect(s.width).toBeLessThanOrEqual(390 - s.left - 4);
  });
  it("à l'ordinateur la bulle se place sous, au-dessus ou dans la zone", () => {
    expect(bubblePlacement({ top: 100, left: 300, width: 600, height: 300 }, 1440, 900, 380, 260).side).toBe("below");
    expect(bubblePlacement({ top: 500, left: 300, width: 600, height: 300 }, 1440, 900, 380, 260).side).toBe("above");
    expect(bubblePlacement({ top: 90, left: 300, width: 900, height: 780 }, 1440, 900, 380, 260).side).toBe("inside");
  });
});

describe("LANC1 : visite", () => {
  beforeEach(() => { document.body.innerHTML = ""; window.scrollTo = vi.fn() as never; });
  function Loc() { const l = useLocation(); return <span data-testid="loc">{l.pathname + l.search}</span>; }
  it("?visite=1 ouvre la visite, Suivant passe d'étape, la fin mène au prochain pas", async () => {
    vi.useFakeTimers();
    const { default: KeysTour } = await import("@/components/keys/KeysTour");
    render(
      <MemoryRouter initialEntries={[TOUR_HREF]}>
        <div data-tour="grade">grade</div>
        <div data-testid="next-step">geste</div>
        <div data-testid="six-cles">clés</div>
        <KeysTour level={1} ready />
        <Loc />
      </MemoryRouter>,
    );
    await act(async () => { vi.advanceTimersByTime(900); });
    expect(screen.getByTestId("loc").textContent).toBe("/recompenses");
    expect(screen.getByTestId("keys-tour-bubble").getAttribute("data-step")).toBe("cle");
    expect(screen.getByText("Alma vous fait visiter · 1 sur 3")).toBeTruthy();
    fireEvent.click(screen.getByTestId("keys-tour-next"));
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByTestId("keys-tour-bubble").getAttribute("data-step")).toBe("prochain-pas");
    fireEvent.click(screen.getByTestId("keys-tour-next"));
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByTestId("keys-tour-next").textContent).toBe("Terminer");
    fireEvent.click(screen.getByTestId("keys-tour-next"));
    expect(screen.getByTestId("keys-tour-end")).toBeTruthy();
    expect(screen.getByTestId("keys-tour-end-action").textContent).toBe("Voir mon prochain pas");
    fireEvent.click(screen.getByTestId("keys-tour-end-action"));
    expect(screen.queryByTestId("keys-tour-end")).toBeNull();
    vi.useRealTimers();
  });
  it("« Passer la visite » et Échap la ferment", async () => {
    vi.useFakeTimers();
    const { default: KeysTour, startKeysTour } = await import("@/components/keys/KeysTour");
    render(<MemoryRouter initialEntries={["/recompenses"]}><div data-tour="grade">g</div><KeysTour level={2} ready /></MemoryRouter>);
    expect(screen.queryByTestId("keys-tour")).toBeNull();
    act(() => startKeysTour());
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByTestId("keys-tour")).toBeTruthy();
    fireEvent.click(screen.getByTestId("keys-tour-skip"));
    expect(screen.queryByTestId("keys-tour")).toBeNull();
    act(() => startKeysTour());
    await act(async () => { vi.advanceTimersByTime(500); });
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("keys-tour")).toBeNull();
    vi.useRealTimers();
  });
});

describe("LANC1 : branchements", () => {
  it("fenêtre dans l'espace membre, visite et relance sur le centre", () => {
    expect(read("src/components/layout/AppLayout.tsx")).toContain('import("@/components/keys/KeysWelcome")');
    const page = read("src/pages/Recompenses.tsx");
    expect(page).toContain("<KeysTour ");
    expect(page).toContain('data-tour="collection"');
    const rewards = read("src/components/keys/Rewards.tsx");
    expect(rewards).toContain('data-tour="grade"');
    expect(page).toContain('data-testid="rewards-relaunch-tour"');
    const welcome = read("src/components/keys/KeysWelcome.tsx");
    expect(welcome).toContain("navigate(TOUR_HREF)");
    expect(welcome).toContain("viaTour");
  });
});

describe("LANC1 : email et envoi", () => {
  it("send-mass-email lit grade et points au lancement, la campagne est prête dans l'admin", () => {
    const f = read("supabase/functions/send-mass-email/index.ts");
    expect(f).toContain('const LANCEMENT_CLES_TEMPLATE = "lancement-les-cles"');
    expect(f).toContain('.from("keys_grade_stats").select("user_id, level, points").in("user_id", ids.slice(i, i + IN_CHUNK))');
    expect(f).toContain("{ level: 1, points: 0 }");
    const admin = read("src/pages/admin/AdminMassEmails.tsx");
    expect(admin).toContain('key: "lancement_les_cles"');
    expect(admin).toContain('template_name: "lancement-les-cles"');
  });
});

describe("LANC1b : bloc plus haut que l'écran à l'ordinateur", () => {
  it("la zone éclairée s'arrête au-dessus de la bulle, qui se pose dessous", () => {
    const tall = { top: 90, left: 300, width: 900, height: 780 };
    const spot = spotlightRect(tall, 1440, 657, 260 + 16, true);
    const place = bubblePlacement(spot, 1440, 657, 380, 260);
    expect(place.side).toBe("below");
    expect(place.top + 260).toBeLessThanOrEqual(657 - 8);
  });
});
