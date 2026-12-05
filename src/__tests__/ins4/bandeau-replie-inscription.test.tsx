/**
 * Lot INS4 (05/12/2026, conseil du 03/12, décision 1) : sur /inscription au
 * téléphone, le bandeau cookies s'ouvre replié en pastille en haut à droite,
 * et la règle du mot de passe tient sur une ligne.
 * Mesure Playwright du 05/12 avant le lot, 390 × 844 : « Créer mon compte »
 * de 815 à 863 px, sous le bandeau (haut à 728 px) ; 360 × 740 : hors écran.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import { PASSWORD_RULE_SHORT } from "@/components/auth/breachedPassword";

function setNarrow(narrow: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: narrow && q.includes("max-width: 767px"),
    media: q, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), onchange: null, dispatchEvent: vi.fn(),
  }));
}

beforeEach(() => { cleanup(); localStorage.clear(); });

async function renderAt(path: string) {
  const { CookieConsentBanner } = await import("@/components/legal/CookieConsentBanner");
  render(<MemoryRouter initialEntries={[path]}><CookieConsentBanner /></MemoryRouter>);
}

describe("INS4, bandeau cookies replié sur l'inscription au téléphone", () => {
  it("replié sur /inscription sous 768 px, sans réserve en bas de page", async () => {
    setNarrow(true);
    await renderAt("/inscription?role=owner");
    expect(await screen.findByTestId("cookie-banner-folded")).toBeTruthy();
    expect(screen.queryByTestId("cookie-banner")).toBeNull();
    expect(document.documentElement.style.getPropertyValue("--cookie-banner-h") || "0px").toBe("0px");
  });
  it("un toucher sur la pastille ouvre le bandeau complet, aucun choix enregistré", async () => {
    setNarrow(true);
    await renderAt("/inscription");
    fireEvent.click(await screen.findByTestId("cookie-banner-unfold"));
    expect(screen.getByTestId("cookie-banner")).toBeTruthy();
    expect(localStorage.getItem("guardiens_cookie_consent_v1")).toBeNull();
  });
  it("bandeau habituel ailleurs, et sur /inscription à partir de 768 px", async () => {
    setNarrow(true);
    await renderAt("/");
    expect(await screen.findByTestId("cookie-banner")).toBeTruthy();
    cleanup();
    setNarrow(false);
    await renderAt("/inscription");
    expect(await screen.findByTestId("cookie-banner")).toBeTruthy();
  });
  it("règle du mot de passe courte au téléphone, entière à partir de 768 px", () => {
    expect(PASSWORD_RULE_SHORT.length).toBeLessThanOrEqual(45);
    const reg = readFileSync("src/pages/Register.tsx", "utf8");
    expect(reg).toContain('<span className="md:hidden" data-testid="password-hint-short">{PASSWORD_RULE_SHORT}</span><span className="hidden md:inline">{PASSWORD_RULE}</span>');
    expect(reg).toContain('className={password ? "min-h-[54px]" : "min-h-0 md:min-h-[54px]"}');
    expect(reg).toContain('id="password-breach-status" aria-live="polite" className="min-h-0 md:min-h-5');
  });
  it("en-tête resserré au téléphone : marque et rappel du rôle (mesure du 05/12 après le lot : bouton de 670 à 718 px à 360 × 740 et à 390 × 844)", () => {
    const reg = readFileSync("src/pages/Register.tsx", "utf8");
    const c2 = readFileSync("src/components/arrival/RegisterArrivalParts.tsx", "utf8");
    expect(reg).toContain('<div className="text-center mb-2 md:mb-4 lg:mb-8">');
    expect(c2).toContain('rounded-xl bg-card px-4 py-1 md:py-3" data-testid="arrival-c2-recap"');
  });
});
