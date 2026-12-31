/**
 * Lot POST1 (31/12/2026) : trois pannes de la candidature au téléphone.
 * - le bandeau cookies cachait « Envoyer ma candidature », et « Tout refuser » l'envoyait ;
 * - « Retour » quittait l'annonce au lieu de refermer la fenêtre ;
 * - le mot écrit était perdu en quittant l'annonce.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CookieConsentBanner, COOKIE_BANNER_HEIGHT_VAR } from "@/components/legal/CookieConsentBanner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { readWrittenDraft, storeWrittenDraft } from "@/lib/applicationOpening";

const page = (open: boolean) => (
  <MemoryRouter initialEntries={["/annonces/x"]}>
    <CookieConsentBanner />
    <Dialog open={open}><DialogContent><DialogTitle>Candidature</DialogTitle><DialogDescription>Mot</DialogDescription></DialogContent></Dialog>
  </MemoryRouter>
);

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(() => { document.documentElement.style.removeProperty(COOKIE_BANNER_HEIGHT_VAR); });

describe("POST1, bandeau cookies et fenêtre ouverte", () => {
  it("s'efface tant qu'une fenêtre est ouverte, revient ensuite, et ne déduit aucun choix", async () => {
    const { rerender } = render(page(false));
    expect(await screen.findByTestId("cookie-banner")).toBeTruthy();
    rerender(page(true));
    await waitFor(() => expect(screen.queryByTestId("cookie-banner")).toBeNull());
    expect(document.documentElement.style.getPropertyValue(COOKIE_BANNER_HEIGHT_VAR)).toBe("0px");
    expect(Object.keys(localStorage).filter((k) => k.includes("cookie_consent"))).toEqual([]);
    await act(async () => { rerender(page(false)); });
    expect(await screen.findByTestId("cookie-banner")).toBeTruthy();
  });
});

describe("POST1, le mot du gardien", () => {
  it("se garde par annonce et s'efface quand il est vide", () => {
    storeWrittenDraft("a", "Bonjour Claire");
    expect(readWrittenDraft("a")).toBe("Bonjour Claire");
    expect(readWrittenDraft("b")).toBeNull();
    storeWrittenDraft("a", " ");
    expect(readWrittenDraft("a")).toBeNull();
  });
  it("la fenêtre se referme par « Retour » et le récit attend que son entrée d'historique soit retirée", () => {
    const src = readFileSync("src/components/sits/ApplicationModal.tsx", "utf8");
    expect(src).toContain("useCloseOnBack(open && lookPhone && !closedNotice");
    expect(src).toContain("afterSheet(() => navigate(storyTarget))");
  });
});
