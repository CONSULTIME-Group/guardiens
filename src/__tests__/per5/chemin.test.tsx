/** Lot PER5 : le chemin d'un groupe sur le tableau de bord, ses moments, et ce qui manque pour proposer une sortie. */
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, saveSitter, saveOwner, near } = vi.hoisted(() => ({ rpc: vi.fn(), saveSitter: vi.fn(), saveOwner: vi.fn(), near: { value: { open: true, near: null } as unknown } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, from: vi.fn() } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "me", role: "both", firstName: "Camille" } }) }));
vi.mock("@/hooks/usePerronsEnabled", () => ({ usePerronsEnabled: () => ({ enabled: true, loading: false, preview: false }) }));
vi.mock("@/lib/myProfile", () => ({ useMyProfile: () => ({ data: { first_name: "Camille", avatar_url: null, city: "Annecy" } }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/lib/profileSaved", () => ({ trackProfileSaved: vi.fn() }));
vi.mock("@/hooks/useSitterProfile", () => ({ useSitterProfile: () => ({ data: { interests: ["Ski"] }, loading: false, loadError: null, saveStep: saveSitter }) }));
vi.mock("@/hooks/useOwnerProfile", () => ({ useOwnerProfile: () => ({ data: { interests: ["Ski"] }, loading: false, loadError: null, saveStep: saveOwner }) }));
vi.mock("@/hooks/useHomeV2Data", () => ({ useNearOuting: () => near.value, useSitSignals: () => ({}) }));
vi.mock("@/hooks/useLocalUsefulActions", () => ({ useLocalUsefulActions: () => ({ data: undefined }) }));
vi.mock("@/hooks/useAlmaIdea", () => ({ useAlmaIdea: () => [{ id: "jeu", title: "Une belote", cta: "Voir", path: "/sorties/proposer?via=alma" }, { id: "coup_de_main", title: "Un trajet", cta: "Voir", path: "/petites-missions/creer" }] }));

import PerronInvite from "@/components/perrons/PerronInvite";
import NearYou from "@/components/home2/NearYou";
import { OUTING_TASTES } from "@/components/perrons/PerronTastes";
import { askLine, ideaShows, type Idea } from "@/lib/perronRoom";

const ask = { state: "ask", activity: "randonnee", category: "balades", month: "2027-01-01", city: "Annecy", others: 8, perron: null, people: 0 } as const;
const group = { perron: "g", slug: "rando", title: "Une randonnée près d'Annecy", activity: "randonnee", activity_note: null, month: "2027-01-01", place_label: "Annecy", starts_at: null, meeting: null };
const nadia = { id: "n", first_name: "Nadia", avatar_url: null };
let idea: unknown;
beforeEach(() => {
  rpc.mockReset(); saveSitter.mockReset().mockResolvedValue(true); saveOwner.mockReset().mockResolvedValue(true);
  near.value = { open: true, near: null };
  rpc.mockImplementation((n: string) => Promise.resolve({ data: n === "perron_idea" ? idea : { ok: true }, error: null }));
});
const show = (ui: React.ReactElement) => render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider></MemoryRouter>);
const invite = (i: unknown, props = {}) => { idea = i; return show(<PerronInvite space="sitter" {...props} />); };
const path = async () => within(await screen.findByTestId("perron-path")).getAllByRole("listitem").map((l) => l.textContent);

describe("PER5, le chemin suit le membre", () => {
  it("avant le oui : la règle en trois étapes, et le oui reste privé", async () => {
    invite(ask);
    expect(await path()).toEqual(["Vous dites oui", "À partir de deux, le groupe se forme", "Le jour se choisit ensemble"].map((t) => expect.stringContaining(t)));
    expect(screen.getByText(/reste privé tant que personne d'autre n'a dit oui/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Changer mes goûts" })).toHaveAttribute("href", "/profile?vue=gouts");
  });
  it("après le oui : première étape faite, une autre idée à la demande", async () => {
    invite({ ...group, state: "waiting", status: "waiting", needs_me: false, people: [], next: { ...ask, activity: "lecture" } });
    expect(await screen.findByText("C'est noté pour janvier.")).toBeInTheDocument();
    expect(screen.getByTestId("perron-path")).toHaveAttribute("data-done", "1");
    fireEvent.click(screen.getByRole("button", { name: "Une autre idée" }));
    expect(await screen.findByRole("button", { name: "Oui" })).toBeInTheDocument();
    expect(screen.getByTestId("perron-path")).toHaveAttribute("data-done", "0");
  });
  it("groupe formé : le prénom de l'autre et le geste attendu", async () => {
    invite({ ...group, state: "room", status: "open", needs_me: true, turn: "days", people: [nadia] });
    expect(await screen.findByText("Vous êtes deux à vouloir y aller.")).toBeInTheDocument();
    expect(screen.getByText(/Nadia aussi, le groupe est formé/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Choisir mes jours" })).toHaveAttribute("href", "/perron/rando");
  });
  it("base pas encore à jour : le groupe s'ouvre quand même, rien de vide ne s'affiche", async () => {
    invite({ ...group, state: "room", status: "open", needs_me: true, people: [nadia] });
    expect(await screen.findByRole("link", { name: "Entrer et répondre" })).toBeInTheDocument();
    expect(ideaShows({ state: "none" })).toBe(false);
    expect(ideaShows({ state: "none", why: "done" })).toBe(false);
  });
});

describe("PER5, ce qui manque se demande sur place", () => {
  it("sans goût utile : on ajoute aux goûts déjà donnés, dans les deux fiches", async () => {
    invite({ state: "none", why: "tastes" });
    const send = await screen.findByRole("button", { name: "C'est tout bon" });
    expect(send).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Randonnée" }));
    fireEvent.click(send);
    await waitFor(() => expect(saveSitter).toHaveBeenCalledWith({ interests: ["Ski", "Randonnée"] }, { quiet: true }));
    await waitFor(() => expect(saveOwner).toHaveBeenCalledWith({ interests: ["Ski", "Randonnée"] }, { quiet: true }));
    await waitFor(() => expect(rpc.mock.calls.filter((c) => c[0] === "perron_idea").length).toBeGreaterThan(1));
  });
  it("un échec se dit, et le choix reste", async () => {
    saveSitter.mockResolvedValue(false);
    invite({ state: "none", why: "tastes" });
    fireEvent.click(await screen.findByRole("button", { name: "Lecture" }));
    fireEvent.click(screen.getByRole("button", { name: "C'est tout bon" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("n'ont pas été gardés");
    expect(screen.getByRole("button", { name: "Lecture" })).toHaveAttribute("aria-pressed", "true");
  });
  it("sans commune : demandée ici, sauf si le haut de l'écran la demande déjà", async () => {
    const { unmount } = invite({ state: "none", why: "place" });
    expect(await screen.findByRole("link", { name: "Ajouter ma commune" })).toHaveAttribute("href", "/profile?focus=postal_code");
    unmount();
    invite({ state: "none", why: "place" }, { askPlace: false });
    await waitFor(() => expect(rpc).toHaveBeenCalledTimes(2));
    expect(screen.queryByTestId("perron-invite")).toBeNull();
  });
  it("les six goûts proposés ouvrent tous une sortie", () => {
    const sql = readFileSync("drizzle/migrations/0295_per3_groupe.sql", "utf8");
    for (const t of OUTING_TASTES) expect(sql).toContain(`'${t}'`);
  });
  it("un nombre à partir de cinq, et personne autour se dit sans chiffre", () => {
    expect(askLine(ask)).toBe("Huit membres autour d'Annecy aiment ça aussi.");
    expect(askLine({ ...ask, others: 4 })).toBe("D'autres membres autour d'Annecy aiment ça aussi.");
    expect(askLine({ ...ask, others: 0 })).toBe("Dites oui, et la prochaine personne tentée autour d'Annecy vous rejoint.");
  });
});

describe("PER5, une seule proposition de sortie à l'écran", () => {
  it("le bloc des sorties est là : ni « Proposer une sortie » ni sortie soufflée par Alma", async () => {
    idea = ask;
    show(<NearYou space="sitter" mode="opening" />);
    expect(await screen.findByTestId("home2-near-alma_coup_de_main")).toBeInTheDocument();
    expect(screen.queryByTestId("home2-near-sortie_proposer")).toBeNull();
    expect(screen.queryByTestId("home2-near-alma_jeu")).toBeNull();
  });
  it("rien à proposer : l'écran reste comme avant", async () => {
    idea = { state: "none" } satisfies Idea;
    show(<NearYou space="sitter" mode="opening" />);
    expect(await screen.findByTestId("home2-near-alma_jeu")).toBeInTheDocument();
  });
  it("la sortie déjà proposée au-dessus ne revient pas dessous", async () => {
    near.value = { open: true, near: { km: 3, outing: { id: "o", slug: "o", title: "Rando", taken: 2, starts_at: "2099-01-09T08:30:00Z" } } };
    idea = { ...ask, state: "outing", outing: { id: "o", slug: "o", title: "Rando", starts_at: "2099-01-09T08:30:00Z", meeting: "Gare", people: 2, left: 4 } };
    show(<NearYou space="sitter" mode="opening" />);
    await waitFor(() => expect(screen.queryByTestId("home2-near-sortie")).toBeNull());
  });
});
