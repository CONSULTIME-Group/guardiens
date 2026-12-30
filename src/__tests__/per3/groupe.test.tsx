import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Room } from "@/lib/perronRoom";

const { rpc, access } = vi.hoisted(() => ({ rpc: vi.fn(), access: { enabled: true, loading: false, preview: false } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, from: vi.fn() } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "me" } }) }));
vi.mock("@/hooks/usePerronsEnabled", () => ({ usePerronsEnabled: () => access }));

import PerronInvite from "@/components/perrons/PerronInvite";
import AnswerPanel from "@/components/perrons/room/AnswerPanel";
import Stage from "@/components/perrons/room/Stage";
import PerronRoom from "@/pages/PerronRoom";
import { captainDays, linkParts, monthDays, outingIcs, peopleLine, stageOf } from "@/lib/perronRoom";

const p = (id: string, first_name: string) => ({ id, first_name, avatar_url: null, verified: true, seats: 1, with_dog: false, me: id === "me" });
const room = (x: Partial<Room> = {}): Room => ({
  ok: true, inside: true, id: "g", slug: "rando", title: "Une randonnée près de Lyon en février", activity: "randonnee", month: "2027-02-01", scope: "near", place_label: "Lyon",
  capacity: 12, taken: 3, status: "open", closes_on: "2027-02-28", today: "2026-12-30", people: [p("me", "Ana"), p("a", "Claire"), p("b", "Loïc")], captain: null, can_postpone: true, captain_offered_to_me: false,
  captain_vote: "voting", my_captain_vote: null, days: [{ day: "2027-02-13", ok: ["a", "b"] }, { day: "2027-02-20", ok: ["a", "b"] }], best_days: ["2027-02-13", "2027-02-20"], vote_ends_at: null, answered: ["a", "b"], requests: [], outing: null, blocked: [], ...x,
});
const outing = { id: "o", slug: "o", title: "Randonnée", starts_at: "2027-02-20T08:30:00Z", place: "Gare, quai 1", status: "open", past: false, lat: null, lng: null, exact: false, going: true, left: 4 };
const calls = (name: string) => rpc.mock.calls.filter((c) => c[0] === name);
const show = (ui: React.ReactElement) => render(<MemoryRouter initialEntries={["/perron/rando"]}><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider></MemoryRouter>);
const nop = () => {};
const stage = (r: Room) => show(<Stage room={r} onChanged={nop} onAnswer={nop} onFix={nop} onInvite={nop} />);
let idea: unknown = { state: "none" };
let answer: unknown = { ok: true, inside: false };

beforeEach(() => {
  rpc.mockReset();
  access.enabled = true;
  idea = { state: "none" };
  answer = { ok: true, inside: false };
  rpc.mockImplementation((n: string) => Promise.resolve({ data: n === "perron_idea" ? idea : n === "perron_room" ? answer : { ok: true }, error: null }));
});

describe("PER3, les règles", () => {
  it("une étape à la fois", () => {
    expect(stageOf(room())).toBe("answer");
    expect(stageOf(room({ status: "waiting" }))).toBe("waiting");
    expect(stageOf(room({ captain_offered_to_me: true }))).toBe("offer");
    expect(stageOf(room({ status: "dated", captain: "a", outing }))).toBe("dated");
    expect(stageOf(room({ status: "dated", captain: "a", outing: { ...outing, past: true } }))).toBe("past");
    expect(stageOf(room({ status: "closed" }))).toBe("closed");
  });
  it("le capitaine choisit parmi les jours du plus grand nombre", () => {
    expect(captainDays(room({ captain: "me" })).sort()).toEqual(["2027-02-13", "2027-02-20"]);
  });
  it("le mois entier, calé sur le lundi", () => {
    const m = monthDays(room({ month: "2027-05-01" }), "me");
    expect(m.lead).toBe(5);
    expect(m.days).toHaveLength(31);
  });
  it("seul un lien https devient un lien", () => {
    expect(linkParts("voir https://exemple.fr/a et javascript:alert(1)").filter((x) => x.href)).toHaveLength(1);
  });
  it("l'agenda échappe les virgules", () => {
    expect(outingIcs(outing, "https://guardiens.fr/x")).toContain("LOCATION:Gare\\, quai 1");
  });
  it("les places se lisent sans redire les prénoms", () => {
    expect(peopleLine(room({ captain: "a" }))).toBe("Capitaine : Claire. Neuf places à prendre.");
  });
});

describe("PER3, l'écran", () => {
  it("mes jours puis mon vote partent ensemble, et je ne figure pas dans la liste", async () => {
    const done = vi.fn();
    show(<AnswerPanel room={room()} onDone={done} onRefused={nop} />);
    fireEvent.click(screen.getByRole("button", { name: /Samedi 13 février/i }));
    fireEvent.click(screen.getByRole("button", { name: "Continuer" }));
    expect(screen.queryByRole("radio", { name: /Ana/ })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: /Claire/ }));
    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));
    await waitFor(() => expect(done).toHaveBeenCalled());
    expect(rpc).toHaveBeenCalledWith("perron_choose_days", { p_perron: "g", p_days: ["2027-02-13"] });
    expect(calls("perron_vote_captain")[0][1]).toMatchObject({ p_choice: "a", p_me_ok: true });
  });
  it("le brassard se propose en privé, et se décline", async () => {
    stage(room({ captain_offered_to_me: true }));
    fireEvent.click(screen.getByRole("button", { name: "Je passe mon tour" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("perron_captain", { p_perron: "g", p_take: false }));
  });
  it("une demande passe avant le reste", () => {
    stage(room({ requests: [{ id: "r", user_id: "z", first_name: "Inès", avatar_url: null, verified: true, message: "Bonjour", created_at: "2026-12-30T08:00:00Z", my_answer: null }] }));
    expect(screen.getByRole("button", { name: "Bienvenue" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Donner mes jours" })).toBeNull();
  });
  it("hors du groupe : la porte, et rien du groupe", async () => {
    show(<PerronRoom />);
    expect(await screen.findByText("Ce groupe est réservé à ses membres.")).toBeInTheDocument();
    expect(calls("perron_thread")).toHaveLength(0);
  });
  it("drapeau éteint : aucune lecture, ni sur l'accueil ni sur la page", () => {
    access.enabled = false;
    show(<><PerronInvite space="owner" /><PerronRoom /></>);
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("PER3, la proposition de l'accueil", () => {
  const ask = { state: "ask", activity: "randonnee", category: "balades", month: "2027-02-01", city: "Lyon", others: 14, perron: null, people: 0 };
  it("oui ouvre l'envie", async () => {
    idea = ask;
    show(<PerronInvite space="sitter" />);
    fireEvent.click(await screen.findByRole("button", { name: "Oui" }));
    await waitFor(() => expect(calls("perron_say_yes")).toHaveLength(1));
  });
  it("un groupe existe déjà : oui demande à le rejoindre", async () => {
    idea = { ...ask, perron: "g", people: 1 };
    show(<PerronInvite space="owner" />);
    expect(await screen.findByText(/Une personne en parle déjà/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Oui" }));
    expect(await screen.findByText("Votre demande est envoyée.")).toBeInTheDocument();
    expect(calls("perron_say_yes")).toHaveLength(0);
  });
  it("pas ce mois-ci se retient", async () => {
    idea = ask;
    show(<PerronInvite space="sitter" />);
    fireEvent.click(await screen.findByRole("button", { name: "Pas ce mois-ci" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("perron_decline", { p_activity: "randonnee", p_month: "2027-02-01" }));
  });
});

it("les deux copies de la migration sont identiques", () => {
  expect(readFileSync("scripts/db/a-appliquer/per3.sql", "utf8")).toBe(readFileSync("drizzle/migrations/0295_per3_groupe.sql", "utf8"));
});
