/** Lot HOME17 (31/12/2026, « ok je valide go » de Jérémie sur la septième maquette) : groupes de sortie et affinité. */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ count: 645 }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const q: Record<string, unknown> = {};
  for (const m of ["select", "contains"]) q[m] = () => q;
  q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ count: db.count, error: null }).then(ok);
  return { supabase: { from: () => q } };
});

import { AFFINITY_SCORE, HomeChoose } from "@/components/landing/HomeChoose";
import { GROUP_STEPS, HOME_TASTES, HomeGroups, tasteMonth } from "@/components/landing/HomeGroups";
import { computeAffinityScore } from "../../../supabase/functions/_shared/affinity/score";

const mount = () => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><HomeGroups /></MemoryRouter></QueryClientProvider>);

describe("HOME17 · un groupe se forme", () => {
  it("un goût touché change la question, le nombre et le lien", async () => {
    db.count = 645;
    mount();
    expect(await screen.findByText("645 membres aiment la randonnée.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cuisine" }));
    expect(screen.getByRole("button", { name: "Cuisine" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: "Oui, ça me tente" }).getAttribute("href")).toMatch(/^\/sorties\?envie=cuisine\.\d{4}-\d{2}$/);
    expect(await screen.findByText("645 membres aiment la cuisine.")).toBeInTheDocument();
  });

  it("sous dix amateurs, aucun nombre", async () => {
    db.count = 9;
    mount();
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText(/membres aiment/)).toBeNull();
  });

  it("le mois suit l'heure de Paris, le jardin attend mars", () => {
    const now = new Date("2026-12-31T12:00:00+01:00");
    expect(tasteMonth({}, now)).toBe("2027-01-01");
    expect(tasteMonth({ warm: true }, now)).toBe("2027-03-01");
    expect(tasteMonth({ warm: true }, new Date("2026-10-26T12:00:00+01:00"))).toBe("2026-11-01");
  });

  it("dit que deux personnes doivent dire oui, sans jamais parler d'automatisme", () => {
    const text = JSON.stringify([GROUP_STEPS, HOME_TASTES]);
    expect(text).toContain("À partir de deux, le groupe se forme");
    expect(text).not.toMatch(/automatique|voisin|[—–]/i);
  });
});

describe("HOME17 · vous choisissez", () => {
  it("le score montré est celui du vrai moteur pour Camille et Inès", () => {
    const camille = { pets: [{ species: "dog", special_needs: "Un médicament matin et soir" }, { species: "cat" }], life_pace: "Calme", interests: ["Jardinage", "Randonnée"], presence_expected: "Télétravail OK", home_ambiance: ["Campagne"], car_required: true, preferred_sitter_types: ["Télétravailleur·euse"] };
    const ines = { animal_types: ["Chiens"], life_pace: "Calme", lifestyle: ["Calme"], interests: ["Jardinage", "Lecture", "Randonnée"], work_during_sit: "full_remote", sitter_type: "Solo", has_vehicle: true, special_animal_skills: ["Administration de médicaments"] };
    expect(computeAffinityScore(camille as never, ines as never).score).toBe(AFFINITY_SCORE);
  });

  it("dit aussi ce qui reste à discuter, et que la personne décide", () => {
    const { container } = render(<HomeChoose />);
    expect(container.textContent).toContain("elle n'a pas encore gardé de chat");
    expect(container.textContent).toContain("puis vous décidez");
  });
});
