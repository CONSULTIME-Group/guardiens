/** Lot VILLE1 (27/12/2026) : la recherche de ville de l'accueil répond, refaite par HOME17 (31/12/2026) : toute la communauté, puis rejoindre. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const db = vi.hoisted(() => ({ total: 147 as number | null, detail: { gardiens_count: 128, helpers_count: 91 } as unknown, people: [] as unknown[], interests: [] as unknown[] }));
vi.mock("@/integrations/supabase/client", () => {
  const chain = (rows: () => unknown[]) => {
    const q: Record<string, unknown> = {};
    for (const m of ["select", "gte", "lte", "limit", "in"]) q[m] = () => q;
    q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: rows(), error: null }).then(ok);
    return q;
  };
  return { supabase: {
    rpc: async (fn: string) => ({ data: fn === "home_members_nearby" ? db.total : db.detail === null ? null : [db.detail], error: null }),
    from: (t: string) => chain(() => (t === "public_profiles" ? db.people : db.interests)),
  } };
});
const track = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", () => ({ trackEvent: track }));
vi.mock("@/hooks/useRecentPublishedSits", () => ({ useRecentPublishedSits: () => ({ data: [{ city: "Chasselay", start_date: "2027-01-10", end_date: "2027-01-21", owner: { latitude: 45.86, longitude: 4.94 } }, { owner: null }] }) }));

import CityAnswerSection, { cityRows, openSitsText } from "@/components/landing/CityAnswerSection";
import { answerHeadline, loadCityAnswer, topInterests, type CityAnswer } from "@/lib/cityAnswer";

const lyon: CityAnswer = { city: "Lyon", radius: 30, members: 147, sitters: 128, helpers: 91, owners: 47, interests: [{ label: "la randonnée", count: 51 }, { label: "la cuisine", count: 49 }, { label: "le vélo", count: 9 }] };
const show = (answer = lyon, isMember = false) => render(<MemoryRouter><CityAnswerSection answer={answer} lat={45.76} lng={4.84} isMember={isMember} /></MemoryRouter>);

describe("VILLE1 · ce que la ville raconte", () => {
  beforeEach(() => { track.mockClear(); db.total = 147; db.detail = { gardiens_count: 128, helpers_count: 91 }; db.people = []; db.interests = []; });

  it("une ville peuplée s'annonce par son nombre, une petite ville commence", () => {
    expect(answerHeadline(lyon).title).toBe("147 personnes autour de Lyon");
    expect(answerHeadline({ ...lyon, city: "Annecy" }).title).toBe("147 personnes autour d’Annecy");
    const small = answerHeadline({ ...lyon, city: "Besançon", members: 5 });
    expect(small.title).toBe("Autour de Besançon, ça commence avec 5 personnes");
    expect(small.join).toBe("Être la 6e personne");
  });

  it("sous 5 membres, aucun nombre de personnes", () => {
    const few = { ...lyon, city: "Rodez", members: 3, sitters: 2, helpers: 2 };
    const texts = [...Object.values(answerHeadline(few)), ...cityRows(few, "").flatMap((r) => [String(r.count ?? ""), r.title, r.text])];
    expect(texts.join(" ")).not.toMatch(/\d/);
  });

  it("garde les trois centres d'intérêt les plus partagés, propices à une sortie", () => {
    expect(topInterests([["Randonnée", "Voyage"], ["Randonnée", "Voyage", "Cuisine"], ["Cuisine"], ["Ski"], null])).toEqual([{ label: "la cuisine", count: 2 }, { label: "la randonnée", count: 2 }]);
  });

  it("un secteur presque vide regarde à 100 km", async () => {
    db.total = 0; db.detail = { gardiens_count: 0, helpers_count: 0 };
    db.people = Array.from({ length: 6 }, (_, i) => ({ id: `p${i}`, role: i ? "sitter" : "owner", available_for_help: i < 2, latitude_approx: 44.8, longitude_approx: 2.57 }));
    const a = await loadCityAnswer("Rodez", 44.35, 2.57);
    expect(a).toMatchObject({ radius: 100, members: 6, sitters: 5, helpers: 2, owners: 1 });
  });

  it("une lecture en échec ne passe jamais pour un secteur vide", async () => {
    db.total = null; db.detail = null;
    expect(await loadCityAnswer("Lyon", 45.76, 4.84)).toBeNull();
  });
});

describe("HOME17 · toute la communauté", () => {
  it("gardiens, propriétaires, coups de main, puis les goûts, et un seul bouton", () => {
    show();
    const section = screen.getByTestId("city-answer");
    expect(within(section).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["gardiens", "propriétaires", "prêts à donner un coup de main", "Ce qu'elles aiment le plus"]);
    for (const n of ["128", "47", "91"]) expect(within(section).getByText(n)).toBeInTheDocument();
    expect(section.textContent).toContain("Une annonce ouverte, à Chasselay : début janvier 2027, environ 2 semaines.");
    expect(screen.getByTestId("city-answer-cta")).toHaveTextContent("Rejoindre les 147 membres");
    expect(screen.getByTestId("city-answer-cta")).toHaveAttribute("href", "/inscription");
  });

  it("un goût partagé par moins de dix personnes ne s'affiche pas, un membre n'a pas de bouton", () => {
    show(lyon, true);
    expect(within(screen.getByTestId("city-answer-tastes")).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByText("le vélo")).toBeNull();
    expect(screen.queryByTestId("city-answer-cta")).toBeNull();
  });

  it("aucune annonce dans le rayon : la phrase ne parle pas d'annonce", () => {
    expect(openSitsText([], 45.76, 4.84, 30)).not.toMatch(/annonce/);
  });

  it("aucun visage de membre dans la réponse", () => {
    show();
    for (const img of document.querySelectorAll("img")) expect(img.getAttribute("src")).toContain("univers-ensemble");
  });
});
