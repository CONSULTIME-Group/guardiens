/** Lot ECH2 : le gardien contacté lit l'annonce ouverte et postule depuis la conversation. */
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ sits: { data: [] as unknown[], error: null as unknown }, applications: { data: [] as unknown[], error: null as unknown } }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: "sits" | "applications") => {
      const q: any = { then: (ok: any, ko: any) => Promise.resolve(db[table]).then(ok, ko) };
      for (const m of ["select", "eq", "neq", "not", "or", "in", "order", "limit"]) q[m] = () => q;
      return q;
    },
  },
}));
vi.mock("@/components/sits/owner/InviteToMySitButton", () => ({ default: () => <button>Proposer mon annonce</button> }));

import ContextHeaderCard from "@/components/messages/ContextHeaderCard";

const sit = (id: string, title: string) => ({ id, slug: `garde-${id}`, title, city: "Moissac", start_date: "2027-05-17", end_date: "2027-05-28" });
const show = (isOwner = false) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter><ContextHeaderCard contextType="sitter_inquiry" isOwner={isOwner} otherFirstName="Claire" otherUserId="o1" viewerId="g1" /></MemoryRouter>
  </QueryClientProvider>,
);

describe("ECH2, l'annonce dans la conversation", () => {
  beforeEach(() => { db.sits = { data: [], error: null }; db.applications = { data: [], error: null }; });

  it("montre l'annonce ouverte et ouvre la candidature", async () => {
    db.sits.data = [sit("s1", "Une maison et deux chiens")];
    show();
    expect((await screen.findByRole("link", { name: "Postuler" })).getAttribute("href")).toBe("/sits/s1?espace=gardien&postuler=1");
    expect(screen.getByRole("link", { name: "Voir l'annonce" }).getAttribute("href")).toBe("/annonces/garde-s1");
    expect(screen.getByText("du 17 au 28 mai 2027, à Moissac")).toBeTruthy();
    expect(screen.queryByText(/éventuelle annonce/)).toBeNull();
  });

  it("déjà postulé : plus de bouton, le lien reste", async () => {
    db.sits.data = [sit("s1", "Une maison")];
    db.applications.data = [{ sit_id: "s1" }];
    show();
    expect(await screen.findByText("Vous avez déjà postulé.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Postuler" })).toBeNull();
  });

  it("deux annonces : celle où il reste à postuler", async () => {
    db.sits.data = [sit("s1", "Première"), sit("s2", "Seconde")];
    db.applications.data = [{ sit_id: "s1" }];
    show();
    expect(await screen.findByText("Seconde")).toBeTruthy();
  });

  it("sans annonce ouverte, la phrase actuelle", async () => {
    show();
    expect(await screen.findByText(/en amont d'une éventuelle annonce/)).toBeTruthy();
  });

  it("lecture en échec : rien de faux ne s'affiche", async () => {
    db.sits.error = { message: "panne" };
    const { container } = show();
    await waitFor(() => expect(container.textContent).toBe(""));
  });

  it("le propriétaire garde ses boutons", () => {
    show(true);
    expect(screen.getByRole("button", { name: "Proposer mon annonce" })).toBeTruthy();
  });
});
