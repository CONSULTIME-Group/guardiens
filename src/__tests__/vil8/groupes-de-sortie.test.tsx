/** Lot VIL8 : les groupes de sortie sur les pages ville, après la garde, sans jamais annoncer un groupe existant. */
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import CityGroups, { groupTarget, GROUP_STEPS, GROUP_TASTES, sharedTastes } from "@/components/city/CityGroups";
import type { CityAnswer } from "@/lib/cityAnswer";

const rennes: CityAnswer = { city: "Rennes", radius: 30, members: 22, sitters: 18, helpers: 12, owners: 6, interests: [{ label: "la randonnée", count: 7 }, { label: "la cuisine", count: 6 }, { label: "la musique", count: 6 }] };

describe("VIL8 · goûts partagés", () => {
  it("dit les nombres, avec les seuls goûts qui ouvrent un groupe", () => {
    expect(sharedTastes(rennes)).toBe("À moins de 30 km, 7 membres aiment la randonnée et 6 la cuisine.");
  });
  it("reste sans nombre avant la lecture, sous 5 membres et sous 5 amateurs", () => {
    for (const a of [null, { ...rennes, members: 4 }, { ...rennes, interests: [{ label: "la randonnée", count: 4 }] }]) expect(sharedTastes(a)).not.toMatch(/\d/);
  });
});

describe("VIL8 · un goût touché ouvre l'envie", () => {
  it("prend le premier mois, et le printemps pour le jardin", () => {
    const now = new Date("2026-12-31T12:00:00Z");
    expect(groupTarget(GROUP_TASTES[0], now)).toMatch(/^\/sorties\?envie=randonnee\.20(26-12|27-01)$/);
    expect(groupTarget({ activity: "jardinage", warm: true }, now)).toBe("/sorties?envie=jardinage.2027-03");
  });
  it("chaque goût ouvre bien un groupe en base", () => {
    const sql = readFileSync("drizzle/migrations/0208_per3_groupe.sql", "utf8");
    for (const t of GROUP_TASTES) expect(sql).toContain(`'${t.activity}'`);
  });
});

describe("VIL8 · le bloc", () => {
  it("explique les trois temps et ne parle d'aucun groupe existant", () => {
    const { container } = render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><CityGroups slug="rennes" city="Rennes" lat={null} lng={null} isMember={false} /></MemoryRouter></QueryClientProvider>);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Trouvez avec qui marcher, cuisiner ou jouer près de Rennes");
    expect(GROUP_STEPS[1].title).toBe("À partir de deux, le groupe se forme.");
    expect(container.textContent).not.toMatch(/groupes? (près|autour|en cours|ouverts?|à Rennes)/i);
    expect(screen.getByRole("link", { name: "Proposer une sortie à une date précise" })).toHaveAttribute("href", "/inscription?redirect=%2Fsorties%2Fproposer");
  });
  it("vient après la garde et avant les liens", () => {
    const body = readFileSync("src/components/city/CityPilotV2Body.tsx", "utf8");
    const at = (s: string) => body.indexOf(s);
    expect(at("city-v2-local-facts")).toBeLessThan(at("<CityGroups"));
    expect(at("<CityOtherWays")).toBeLessThan(at("<CityGroups"));
    expect(at("<CityGroups")).toBeLessThan(at('data-testid="city-v2-links"'));
  });
});
