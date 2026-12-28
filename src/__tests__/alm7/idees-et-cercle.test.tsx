/** Lot ALM7 (25/12/2026) : une idée à la fois, et le cercle sous une garde à venir. */
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ navigate: vi.fn(), track: vi.fn() }));
vi.mock("@/lib/router-compat", () => ({ useNavigate: () => h.navigate }));
vi.mock("@/lib/analytics", () => ({ trackEvent: h.track }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import AlmaIdeaCard from "@/components/dashboard/story/AlmaIdeaCard";
import AlmaCircleCard from "@/components/dashboard/story/AlmaCircleCard";
import { almaIdeas, circleFits, circlePath, isCircleClosed, isIdeaSnoozed } from "@/lib/almaIdeas";
import { readOutingPrefill } from "@/lib/outingPrefill";

const WINTER = new Date("2026-12-26T10:00:00");
const SUMMER = new Date("2027-07-10T10:00:00");
const ids = (weather: string | null, now: Date) => almaIdeas({ weather, city: "Lyon", now }).map((i) => i.id);

beforeEach(() => { localStorage.clear(); h.navigate.mockClear(); h.track.mockClear(); });

describe("ALM7 : le choix de l'idée", () => {
  it("dedans par mauvais temps, dehors quand le ciel est clair", () => {
    expect(["belote", "jeu", "coup_de_main"]).toContain(ids("pluie", SUMMER)[0]);
    expect(["randonnee", "balade", "poussette", "coup_de_main"]).toContain(ids("clair", WINTER)[0]);
    expect(ids("pluie", WINTER)).not.toContain("poussette");
    expect(ids(null, SUMMER)).toHaveLength(6);
  });
  it("tourne d'un jour à l'autre", () => {
    expect(ids("pluie", WINTER)[0]).not.toBe(ids("pluie", new Date("2026-12-27T10:00:00"))[0]);
  });
  it("chaque sortie ouvre un formulaire prérempli, dans les règles de texte", () => {
    for (const now of [WINTER, SUMMER]) for (const i of almaIdeas({ weather: null, city: null, now })) {
      expect(`${i.eyebrow} ${i.title} ${i.text} ${decodeURIComponent(i.path)}`).not.toMatch(/voisin|offert|[\u2013\u2014]/i);
      if (i.id === "coup_de_main") continue;
      const d = readOutingPrefill(new URLSearchParams(i.path.split("?")[1]));
      expect(d.category && d.activity && d.title && d.description).toBeTruthy();
    }
  });
});

describe("ALM7 : la carte", () => {
  const ideas = almaIdeas({ weather: "pluie", city: "Lyon", now: WINTER });
  const belote = [ideas.find((i) => i.id === "belote")!, ideas.find((i) => i.id === "coup_de_main")!];
  it("prépare sur place, puis ouvre le formulaire rempli", () => {
    render(<AlmaIdeaCard userId="u1" ideas={belote} />);
    expect(screen.getByText("Il pleut sur Lyon")).toBeTruthy();
    fireEvent.click(screen.getByText("Préparer la partie"));
    fireEvent.click(screen.getByText("En ligne"));
    fireEvent.click(screen.getByText("Relire et publier"));
    expect(h.navigate.mock.calls[0][0]).toMatch(/^\/sorties\/proposer\?.*lieu=online/);
  });
  it("une autre idée, puis une semaine de silence", () => {
    render(<AlmaIdeaCard userId="u1" ideas={belote} />);
    fireEvent.click(screen.getByText("Une autre idée"));
    expect(screen.getByText("Demander un coup de main")).toBeTruthy();
    fireEvent.click(screen.getByText("Plus tard"));
    expect(screen.getByRole("status").textContent).toContain("la semaine prochaine");
    expect(isIdeaSnoozed("u1")).toBe(true);
    expect(isIdeaSnoozed("u1", Date.now() + 8 * 86_400_000)).toBe(false);
  });
});

describe("ALM7 : le cercle", () => {
  const guard = { id: "s1", start_date: "2027-02-14", end_date: "2027-02-21" };
  it("une semaine au moins avant le départ, avec ses deux dates", () => {
    expect(circleFits(guard, "2026-12-25")).toBe(true);
    expect(circleFits(guard, "2027-02-10")).toBe(false);
    expect(circleFits({ id: "x", start_date: "2027-02-14", end_date: null }, "2026-12-25")).toBe(false);
    expect(circlePath(guard)).toBe("/sits/create?debut=2027-02-14&fin=2027-02-21&via=alma");
  });
  it("ouvre l'annonce aux mêmes dates, ou se tait pour cette garde", () => {
    render(<AlmaCircleCard userId="u1" guard={guard} />);
    fireEvent.click(screen.getByText("Ouvrir ma maison à ces dates"));
    expect(h.navigate).toHaveBeenCalledWith(circlePath(guard));
    fireEvent.click(screen.getByText("Je préfère la garder fermée"));
    expect(isCircleClosed("u1", "s1")).toBe(true);
    expect(isCircleClosed("u1", "s2")).toBe(false);
  });
});
