/** Lot ERR3 (22/12/2026) : qui a été gêné, en français, et le geste utile. */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const { rpc, update } = vi.hoisted(() => ({ rpc: vi.fn(), update: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc,
    auth: { getUser: async () => ({ data: { user: { id: "admin" } } }) },
    from: () => ({ update: (patch: unknown) => ({ in: async (_c: string, ids: string[]) => { update(patch, ids); return { error: null }; }, eq: async (_c: string, id: string) => { update(patch, [id]); return { error: null }; } }) }),
  },
}));

import AdminErrors from "@/pages/admin/AdminErrors";
import { afterVisit, errorHistory, errorTab, errorWhen, headline, normalizeErrorBoard, repeatLine, whatHappened } from "@/lib/admin/errorBoard";
import { priorResolutions } from "@/lib/admin/errorPresentation";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7) CriOS/123";
const react = (n: number, args = "HTML") => `Uncaught Error: Minified React error #${n}; visit https://react.dev/errors/${n}?args[]=${args}`;
const base = {
  user_id: null, user_email: null, stack: "at x", source: null, line_no: null, col_no: null, severity: "error", context: {}, fingerprint: "f", occurrences: 1,
  first_seen_at: "2026-12-22T16:25:58Z", last_seen_at: "2026-12-22T16:25:58Z", last_person_at: null, resolved_at: null, resolved_by: null, admin_notes: null, created_at: "2026-12-22T16:25:58Z",
  user_agent: IPHONE, audience: "visitor", people_count: 0, member: null, pages_after: null,
};
const raw = {
  rows: [
    { ...base, id: "ines", user_id: "u1", audience: "member", people_count: 1, pages_after: 0, message: react(418), url: "https://guardiens.fr/gardiens/abc?depuis=conversation", context: { pathname: "/gardiens/abc", referrer: "https://guardiens.fr/messages/xyz" }, member: { id: "u1", first_name: "INES", role: "sitter", city: "nice", avatar_url: null } },
    { ...base, id: "camille", user_id: "u2", audience: "member", people_count: 1, pages_after: 11, message: react(418, "text"), url: "https://guardiens.fr/", member: { id: "u2", first_name: "Camille", role: "sitter", city: null, avatar_url: null } },
    { ...base, id: "robot", audience: "robot", message: react(520), url: "https://guardiens.fr/house-sitting/paris", user_agent: "Mozilla/5.0 (compatible; bingbot/2.0)" },
    { ...base, id: "equipe", user_id: "adm", audience: "team", message: "TypeError: x", url: "https://guardiens.fr/admin/users" },
    { ...base, id: "clos", audience: "robot", message: react(418), url: "https://guardiens.fr/gardiens/def", resolved_at: "2026-12-21T17:25:00Z", admin_notes: "Corrigé le 21/12/2026 (PR 739)", first_seen_at: "2026-12-20T00:00:00Z" },
  ],
  closed_total: 665, month: { members: 12, errors: 39, peak: { day: "2026-12-13", errors: 28 } },
};
const board = normalizeErrorBoard(raw);
const get = (id: string) => board.rows.find((r) => r.id === id)!;

describe("lecture d'un dossier", () => {
  it("dit la page et ce que la personne a vu", () => {
    expect(whatHappened(get("ines"))).toBe("Le profil d'un gardien s'est réaffiché d'un coup");
    expect(whatHappened(get("camille"))).toBe("La page d'accueil s'est réaffichée d'un coup");
    expect(whatHappened(get("equipe"))).toBe("Un élément s'est arrêté sur l'espace admin");
    const net = { ...get("camille"), context: { status: 504 }, url: "https://guardiens.fr/messages/1" };
    expect(whatHappened(net)).toBe("La messagerie a attendu le serveur trop longtemps");
    expect(errorWhen(get("ines"), Date.parse("2026-12-22T21:00:00Z"))).toBe("aujourd'hui à 17 h 25");
  });
  it("dit la suite de la visite", () => {
    const later = Date.parse("2026-12-22T20:00:00Z");
    expect(afterVisit(get("ines"), later)).toEqual({ text: "Dernière page de sa visite", calm: false });
    expect(afterVisit(get("ines"), Date.parse("2026-12-22T16:28:00Z"))?.calm).toBe(true);
    expect(afterVisit(get("camille"), later)?.text).toBe("A continué sa visite, 11 pages ensuite");
    expect(afterVisit(get("robot"), later)).toBeNull();
  });
  it("range les personnes devant, robots et équipe à part, les dossiers confiés chez Claude", () => {
    expect(["ines", "robot", "equipe", "clos"].map((id) => errorTab(get(id)))).toEqual(["regarder", "calme", "calme", "closes"]);
    expect(errorTab({ ...get("robot"), fix_requested_at: "2026-12-22T18:00:00Z" })).toBe("confiees");
    expect(errorTab({ ...get("ines"), fix_requested_at: "2026-12-20T18:00:00Z", fix_attempted_at: "2026-12-21T06:00:00Z" })).toBe("regarder");
  });
  it("distingue une récidive d'une erreur voisine", () => {
    const h = errorHistory(board.rows, priorResolutions(board.rows));
    expect(repeatLine(get("ines"), h)).toBe("Déjà close le 21 décembre, elle revient.");
    expect(repeatLine(get("camille"), h)).toBe("Une erreur voisine a été corrigée le 21 décembre.");
  });
  it("résume en une phrase", () => {
    expect(headline(board, Date.parse("2026-12-22T21:00:00Z"))).toBe("2 membres ont rencontré une erreur, la dernière aujourd'hui.");
    expect(headline({ ...board, rows: [get("robot")] })).toBe("Personne n'est gêné en ce moment.");
  });
});

describe("la page", () => {
  beforeEach(() => { rpc.mockReset().mockResolvedValue({ data: raw, error: null }); update.mockReset(); });
  const open = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={["/admin/errors"]}><AdminErrors /></MemoryRouter></QueryClientProvider>);

  it("montre les deux membres, sans message technique, et le reste en une ligne", async () => {
    open();
    expect(await screen.findAllByTestId("error-line")).toHaveLength(2);
    expect(document.body.textContent).not.toContain("Minified React");
    expect(screen.getByText(/1 vue par des robots, 1 par notre équipe/)).toBeTruthy();
    expect(screen.getByText(/dont 28 le 13 décembre/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Closes · 665" })).toBeTruthy();
  });
  it("confie les deux d'un geste", async () => {
    open();
    fireEvent.click(await screen.findByRole("button", { name: "Confier les 2 à Claude" }));
    await waitFor(() => expect(update).toHaveBeenCalled());
    expect(update.mock.calls[0][0]).toMatchObject({ fix_requested_by: "admin" });
    expect(update.mock.calls[0][1]).toEqual(["ines", "camille"]);
  });
  it("la fiche garde la technique repliée et permet d'écrire à la personne", async () => {
    open();
    const line = (await screen.findAllByTestId("error-line"))[0];
    fireEvent.click(within(line).getByRole("button", { name: /Voir le dossier/ }));
    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByText("Détail technique").closest("details")!.open).toBe(false);
    expect(within(sheet).getByRole("button", { name: "Écrire à Ines" })).toBeTruthy();
    fireEvent.click(within(sheet).getByRole("button", { name: "Clore" }));
    await waitFor(() => expect(update.mock.calls[0]?.[1]).toEqual(["ines"]));
  });
});
