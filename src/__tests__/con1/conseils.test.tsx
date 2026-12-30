/** Lot CON1 : la page des conseils, les trois moments d'Alma, et « Besoin d'aide » sans guide. */
import { existsSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const auth = vi.hoisted(() => ({ user: null as { id: string } | null }));
const guide = vi.hoisted(() => ({ result: { data: null as unknown, error: null as unknown } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const q: any = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve(guide.result) };
  return { supabase: { from: () => q } };
});

import AlmaTips from "@/pages/AlmaTips";
import ExpressDatesCard from "@/components/sits/create/ExpressDatesCard";
import HelpButton from "@/components/messages/HelpButton";
import { ADVICE_TOPICS, SEASON_ADVICE, seasonOf } from "@/data/almaAdvice";
import { dayQuestion, houseGuideTip, shortNoticeTip } from "@/lib/almaMoments";
import { tipBreed } from "@/lib/almaBreedTips";

const page = () => (
  <QueryClientProvider client={new QueryClient()}><MemoryRouter><AlmaTips /></MemoryRouter></QueryClientProvider>
);
afterEach(() => { cleanup(); auth.user = null; });

describe("CON1 · la page", () => {
  it("le serveur rend tous les conseils et leurs liens", () => {
    const html = renderToString(page());
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    for (const t of ADVICE_TOPICS) {
      expect(doc.getElementById(t.id), t.id).toBeTruthy();
      expect(doc.querySelector(`a[href="#${t.id}"]`)).toBeTruthy();
      for (const a of t.advice) expect(doc.body.textContent).toContain(a.title);
    }
    expect(doc.getElementById("saison")).toBeTruthy();
    expect(doc.querySelector('a[href="/actualites/regles-belote-feuille-de-score"]')).toBeTruthy();
  });
  it("une saison par mois, chacune avec son geste", () => {
    expect([12, 1, 2, 3, 6, 8, 9, 11].map(seasonOf)).toEqual(["hiver", "hiver", "hiver", "printemps", "ete", "ete", "automne", "automne"]);
    for (const s of Object.values(SEASON_ADVICE)) expect(s.action.to.startsWith("/")).toBe(true);
  });
  it("un visiteur part vers une page ouverte, un membre vers son espace", () => {
    render(page());
    expect(screen.getByText("Ouvrir mon guide de la maison").getAttribute("href")).toBe("/ressources");
    cleanup(); auth.user = { id: "u" }; render(page());
    expect(screen.getByText("Ouvrir mon guide de la maison").getAttribute("href")).toBe("/owner-profile?section=communication");
  });
  it("règles du site : ponctuation, vocabulaire, fichiers présents", () => {
    const all = JSON.stringify([ADVICE_TOPICS, SEASON_ADVICE]);
    expect(all).not.toMatch(/[\u2013\u2014]|voisin/i);
    for (const [, f] of all.matchAll(/"(\/(?:telechargements|saison)\/[^"]+)"/g)) expect(existsSync(`public${f}`), f).toBe(true);
  });
});

describe("CON1 · les moments", () => {
  it("départ proche seulement", () => {
    expect(shortNoticeTip("2027-01-09", "2026-12-30")).toContain("invitez vous-même");
    for (const d of ["2027-01-13", "2026-12-29", "", "2027-0"]) expect(shortNoticeTip(d, "2026-12-30"), d).toBeNull();
  });
  it("la carte des dates le dit, et se tait quand le départ est loin", () => {
    const card = (start: string, end: string) => render(<ExpressDatesCard period={"autre" as never} today="2026-12-30" startDate={start} endDate={end} onDates={() => {}} dateError={null} flexibleDates={false} onFlexibleDates={() => {}} />);
    card("2027-01-05", "2027-01-12"); expect(screen.getByTestId("alma-short-notice")).toBeTruthy(); cleanup();
    card("2027-03-05", "2027-03-12"); expect(screen.queryByTestId("alma-short-notice")).toBeNull();
  });
  it("guide de la maison : ce qui manque, et la piscine", () => {
    expect(houseGuideTip({ vet_phone: "", emergency_contact_phone: null }, false)).toContain("deux numéros");
    expect(houseGuideTip({ vet_phone: "04", emergency_contact_phone: "" }, false)).toContain("proche");
    expect(houseGuideTip({ vet_phone: "04", emergency_contact_phone: "06" }, false)).toBeNull();
    expect(houseGuideTip({ vet_phone: "04", emergency_contact_phone: "06" }, true)).toContain("piscine");
  });
  it("question de candidature", () => {
    expect(dayQuestion(["Oslo"])).toContain("avec Oslo");
    expect(dayQuestion(["Oslo", "Mia"])).toContain("vos animaux");
    expect(dayQuestion([])).toContain("chez vous");
  });
  it("race lue comme la base l'écrit", () => {
    expect(tipBreed({ animal_breed: "berger_allemand" })).toEqual({ breed: "berger allemand", species: "dog" });
    expect(tipBreed({ breed: "x" })).toBeNull();
  });
});

describe("CON1 · Besoin d'aide", () => {
  const open = async () => {
    render(<MemoryRouter><HelpButton propertyId="p" ownerId="o" ownerName="Claire" sitId="s" sitCity="Lyon" conversationId={null as never} isOwner={false} /></MemoryRouter>);
    fireEvent.click(screen.getAllByRole("button")[0]);
    fireEvent.click(await screen.findByText("Problème avec un animal"));
  };
  it("sans guide, il dit ce qui manque", async () => {
    guide.result = { data: null, error: null }; await open();
    expect(await screen.findByText(/ne contient pas encore le téléphone du vétérinaire/)).toBeTruthy();
  });
  it("lecture en échec, il le dit", async () => {
    guide.result = { data: null, error: { message: "x" } }; await open();
    expect(await screen.findByText(/n'a pas pu être lu/)).toBeTruthy();
  });
});
