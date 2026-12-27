/** Lot VILLE1 (27/12/2026) : la recherche de ville de l'accueil répond, et le bouton suit l'envie choisie. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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
vi.mock("@/hooks/useRecentPublishedSits", () => ({ useRecentPublishedSits: () => ({ data: [{ owner: { latitude: 45.86, longitude: 4.94 } }, { owner: null }] }) }));

import CityAnswerSection, { wishTarget } from "@/components/landing/CityAnswerSection";
import { answerHeadline, cityWishes, loadCityAnswer, topInterests, type CityAnswer } from "@/lib/cityAnswer";

const lyon: CityAnswer = { city: "Lyon", radius: 30, members: 147, sitters: 128, helpers: 91, interests: [{ label: "la randonnée", count: 51 }, { label: "la cuisine", count: 49 }] };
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
    const texts = [...Object.values(answerHeadline(few)), ...cityWishes(few, { open: 0, nearestKm: null }).flatMap((w) => [w.title, w.text])];
    expect(texts.join(" ")).not.toMatch(/\d/);
  });

  it("garde les deux centres d'intérêt les plus partagés, propices à une sortie", () => {
    expect(topInterests([["Randonnée", "Voyage"], ["Randonnée", "Voyage", "Cuisine"], ["Cuisine"], ["Ski"], null])).toEqual([{ label: "la cuisine", count: 2 }, { label: "la randonnée", count: 2 }]);
  });

  it("un secteur presque vide regarde à 100 km", async () => {
    db.total = 0; db.detail = { gardiens_count: 0, helpers_count: 0 };
    db.people = Array.from({ length: 6 }, (_, i) => ({ id: `p${i}`, role: i ? "sitter" : "owner", available_for_help: i < 2, latitude_approx: 44.8, longitude_approx: 2.57 }));
    const a = await loadCityAnswer("Rodez", 44.35, 2.57);
    expect(a).toMatchObject({ radius: 100, members: 6, sitters: 5, helpers: 2 });
  });

  it("une lecture en échec ne passe jamais pour un secteur vide", async () => {
    db.total = null; db.detail = null;
    expect(await loadCityAnswer("Lyon", 45.76, 4.84)).toBeNull();
  });
});

describe("VILLE1 · le bouton suit l'envie", () => {
  it("sans choix, rejoindre ; avec un choix, l'inscription vers le bon formulaire", () => {
    show();
    const cta = () => screen.getByTestId("city-answer-cta");
    expect(cta()).toHaveTextContent("Rejoindre les 147 membres");
    expect(cta()).toHaveAttribute("href", "/inscription");
    const outing = screen.getByRole("button", { name: /51 aiment la randonnée, 49 la cuisine/ });
    fireEvent.click(outing);
    expect(outing).toHaveAttribute("aria-pressed", "true");
    expect(cta()).toHaveTextContent("Proposer une sortie");
    expect(cta()).toHaveAttribute("href", "/inscription?redirect=%2Fsorties%2Fproposer");
    fireEvent.click(outing);
    expect(cta()).toHaveTextContent("Rejoindre les 147 membres");
  });

  it("lot VILLE2 : la garde la plus proche d'abord, le total dit comme un total", () => {
    show();
    expect(screen.getByRole("button", { name: /Une maison à garder à 14 km.*2 gardes ouvertes en tout/ })).toBeInTheDocument();
    const line = (nearestKm: number | null, a = lyon) => cityWishes(a, { open: 19, nearestKm }).find((w) => w.key === "garder");
    expect(line(0)).toMatchObject({ title: "Une maison à garder tout près", text: "19 gardes ouvertes en tout." });
    for (const far of [31, 116, null]) expect(line(far)).toMatchObject({ title: "19 gardes ouvertes en tout", text: "En France et ailleurs." });
    expect(line(85, { ...lyon, city: "Rodez", radius: 100 })?.title).toBe("Une maison à garder à 85 km");
  });

  it("faire garder sa maison choisit le rôle propriétaire, un membre va droit au formulaire", () => {
    expect(wishTarget("maison", "/sits/create", false)).toBe("/inscription?role=owner&redirect=%2Fsits%2Fcreate");
    expect(wishTarget("maison", "/sits/create", true)).toBe("/sits/create");
    expect(wishTarget("garder", "/annonces?ville=Lyon", false)).toBe("/annonces?ville=Lyon");
  });
});
