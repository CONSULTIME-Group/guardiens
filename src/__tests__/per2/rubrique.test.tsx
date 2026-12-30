import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const h = vi.hoisted(() => ({ member: false, navigate: vi.fn(), sayYes: vi.fn(), ask: vi.fn() }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: h.member ? { id: "u1" } : null, isAuthenticated: h.member }) }));
vi.mock("@/lib/router-compat", () => ({ useNavigate: () => h.navigate, Link: ({ to, children, ...p }: { to: string; children: React.ReactNode }) => <a href={to} {...p}>{children}</a> }));
vi.mock("@/lib/perronsData", () => ({ sayYes: h.sayYes, askToJoin: h.ask, fetchTowns: async () => [] }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import WishPanel from "@/components/perrons/WishPanel";
import { PerronRow } from "@/components/perrons/PerronUI";
import type { Perron } from "@/lib/perrons";

const wrap = (ui: React.ReactNode) => render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);
const perron: Perron = { id: "p1", slug: "belote", title: "Belote près de Lyon en février 2027", category: "jeux", activity: "belote", activity_note: null, month: "2027-02-01", scope: "near", place_label: "Lyon", town_slug: "lyon", status: "open", people: 2, places_left: 2, starts_at: null, outing_slug: null, meeting: null, mine: false, asked: false };
afterEach(() => { cleanup(); h.member = false; vi.clearAllMocks(); });

describe("PER2 : « Ça me dit »", () => {
  it("un visiteur part s'inscrire avec son choix, rien n'est enregistré", () => {
    wrap(<WishPanel today="2026-12-30" path="/sorties/lyon" me={null} />);
    expect(screen.queryByRole("button", { name: "Ça me dit" })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Jouer" }));
    fireEvent.click(screen.getByRole("radio", { name: "Belote" }));
    fireEvent.click(screen.getByRole("radio", { name: "Février" }));
    fireEvent.click(screen.getByRole("button", { name: "Ça me dit" }));
    expect(h.navigate).toHaveBeenCalledWith(`/inscription?redirect=${encodeURIComponent("/sorties/lyon?envie=belote.2027-02")}`);
    expect(h.sayYes).not.toHaveBeenCalled();
  });
  it("au retour, le choix est prêt et attend le geste du membre", async () => {
    h.member = true; h.sayYes.mockResolvedValue({ ok: true, state: "waiting" });
    wrap(<WishPanel today="2026-12-30" path="/sorties/lyon" me={{ city: "Écully", near: true }} initial={{ activity: "belote", month: "2027-02-01" }} />);
    expect(h.sayYes).not.toHaveBeenCalled();
    expect(screen.getByText(/en février, près d'Écully/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ça me dit" }));
    await waitFor(() => expect(screen.getByTestId("wish-done").textContent).toContain("C'est noté."));
    expect(h.sayYes).toHaveBeenCalledWith({ category: "jeux", activity: "belote", month: "2027-02-01" });
  });
  it("un refus se dit, et mène au profil quand la commune manque", async () => {
    h.member = true; h.sayYes.mockResolvedValue({ ok: false, reason: "no_place" });
    wrap(<WishPanel today="2026-12-30" path="/sorties/lyon/belote" activity="belote" me={{ city: null, near: false }} />);
    fireEvent.click(screen.getByRole("button", { name: "Ça me dit" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Indiquez votre commune");
    expect(screen.getByRole("link", { name: "Ouvrir mon profil" })).toBeTruthy();
  });
  it("rejoindre un perron ouvert : un mot, puis un seul envoi", async () => {
    h.member = true; h.ask.mockResolvedValue({ ok: true });
    wrap(<ul><PerronRow perron={perron} back="/sorties" /></ul>);
    fireEvent.click(screen.getByRole("button", { name: /Ça me dit/ }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Bonjour" } });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));
    expect((await screen.findByRole("status")).textContent).toContain("Votre mot est envoyé");
    expect(h.ask).toHaveBeenCalledWith("p1", "Bonjour");
  });
  it("complet ou déjà dedans : aucun bouton", () => {
    wrap(<ul><PerronRow perron={{ ...perron, places_left: 0 }} back="/sorties" /><PerronRow perron={{ ...perron, id: "p2", mine: true }} back="/sorties" /></ul>);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.getByRole("link", { name: "Entrer dans le groupe" })).toHaveAttribute("href", "/perron/" + perron.slug);
  });
});
