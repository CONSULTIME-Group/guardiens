/** Lot ACC6 : l'onglet resté sur /inscription mène un compte neuf à l'accueil, jamais droit au tableau de bord. */
import { readFileSync } from "node:fs";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ on: true, profile: {} as Record<string, unknown> | null, fail: false }));
vi.mock("@/hooks/useNouvelAccueil", () => ({ useNouvelAccueil: () => ({ on: h.on, ready: true }) }));
vi.mock("@/lib/myProfile", () => ({
  fetchMyProfile: async () => { if (h.fail) throw new Error("réseau"); return { data: h.profile, error: null }; },
}));

import ApresInscription from "@/components/accueil/ApresInscription";

function Ou() {
  const l = useLocation();
  return <p data-testid="ou">{l.pathname + l.search}</p>;
}
function Page({ destination }: { destination: string }) {
  const l = useLocation();
  return l.pathname === "/inscription" ? <ApresInscription userId="u1" destination={destination} /> : <Ou />;
}
async function arrive(destination = "/dashboard") {
  render(<MemoryRouter initialEntries={["/inscription"]}><Page destination={destination} /></MemoryRouter>);
  await waitFor(() => expect(screen.getByTestId("ou")).toBeTruthy());
  return screen.getByTestId("ou").textContent;
}

describe("ACC6 : onglet d'inscription resté ouvert", () => {
  beforeEach(() => { cleanup(); h.on = true; h.fail = false; h.profile = { arrival_welcome_seen_at: null }; });

  it("compte neuf : l'accueil, avec sa destination", async () => {
    expect(await arrive()).toBe("/bienvenue?next=%2Fdashboard");
    cleanup();
    expect(await arrive("/sits/create")).toBe("/bienvenue?next=%2Fsits%2Fcreate");
  });
  it("déjà accueilli : sa destination", async () => {
    h.profile = { arrival_welcome_seen_at: "2026-12-31T06:00:00Z" };
    expect(await arrive()).toBe("/dashboard");
  });
  it("compte d'avant le nouvel accueil : rien ne change", async () => {
    h.on = false;
    expect(await arrive()).toBe("/dashboard");
  });
  it("lecture en échec : la personne entre quand même", async () => {
    h.fail = true;
    expect(await arrive()).toBe("/dashboard");
  });
  it("seule la page d'inscription l'utilise", () => {
    expect(readFileSync("src/routes/inscription/index.tsx", "utf8")).toContain("<PublicOnlyRoute accueil>");
    expect(readFileSync("src/routes/login/index.tsx", "utf8")).toContain("<PublicOnlyRoute>");
  });
});
