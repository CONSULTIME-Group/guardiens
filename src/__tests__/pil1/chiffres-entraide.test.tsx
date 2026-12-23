/** Lot PIL1 : l'onglet « Chiffres » d'Entraide & sorties. */
import { readFileSync, existsSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { emailLabel, fallingSince, headline, journey, leavesFirstScreen, normalizeMutualAidBoard, proposedShare, reading, splitEmails, waitingTitle } from "@/lib/admin/mutualAidBoard";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { adminNavGroups_export } from "@/components/admin/AdminSidebar";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (...a: any[]) => h.rpc(...a), functions: { invoke: vi.fn() }, auth: { getUser: async () => ({ data: { user: null } }) } } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null, logout: () => {} }) }));
import { FiguresTab } from "@/pages/admin/_components/entraide/FiguresTab";

const raw = (): any => ({
  days: 90,
  needs: { published: 34, members: 31, proposed: 8, talked: 2, kept: 2, confirmed: 0, names: ["Myriam", "ingrid"], median_days: 6.04 },
  months: [["2026-08", 4], ["2026-09", 8], ["2026-10", 22], ["2026-11", 7], ["2026-12", 2]].map(([month, n]) => ({ month, n })),
  waiting: [{ id: "m1", title: "Rempoter", city: "ANNECY", first_name: "Fanfan", helper: "Rachel", since: "2026-10-21T09:00:00Z", proposals: 1 }, { id: "m2", title: "Chat", city: "Bons-en-Chablais", first_name: "Audrey", helper: "Luna", since: "2026-11-23T17:00:00Z", proposals: 1 }],
  composer: { opened: 23, left_first: 17, published: 3 },
  stopped: [{ user_id: "u1", first_name: "abdeldjalil", city: "Pantin", at: "2026-12-14T12:00:00Z" }],
  helpers: { total: 1028, recent: 248, described: 191, joined: 201, joined_ready: 64 },
  emails: [{ template: "mutual-aid-weekly-digest", received: 531, opened: 234, clicked: 27 }, { template: "mission-help-needed", received: 39, opened: 17, clicked: 4 }, { template: "mission-invitation", received: 5, opened: 5, clicked: 2 }, { template: "helper-to-guard", received: 2, opened: 2, clicked: 0 }],
});
const board = (x = {}) => normalizeMutualAidBoard({ ...raw(), ...x });
const seeWaiting = vi.fn();
const show = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><FiguresTab onSeeWaiting={seeWaiting} /></MemoryRouter></QueryClientProvider>);
let answer: any;
beforeEach(() => { answer = { data: raw(), error: null }; seeWaiting.mockReset(); h.rpc.mockReset().mockImplementation(async () => answer); });

describe("PIL1, règles", () => {
  it("grand titre et lecture, chaque phrase portée par ses nombres", () => {
    expect(headline(board())).toBe("34 besoins en 90 jours, 2 ont trouvé leur personne");
    expect(reading(board())).toBe("Un besoin sur quatre reçoit une proposition. Ensuite, l'auteur répond rarement. Et les besoins publiés baissent depuis octobre.");
    const few = { needs: { ...raw().needs, published: 1, proposed: 0, talked: 0, kept: 0 }, days: null };
    expect(headline(board(few))).toBe("1 besoin depuis le début, aucun n'a encore trouvé sa personne");
    expect(headline(board({ days: 30, needs: { published: 0 } }))).toBe("Aucun besoin publié en 30 jours");
    expect(reading(board({ needs: { published: 0 } }))).toBe("");
    expect(proposedShare({ ...board().needs, published: 7, proposed: 5 })).toBe("5 besoins sur 7 reçoivent une proposition.");
  });
  it("la baisse se lit sur les mois finis, jamais sur le mois en cours", () => {
    const m = (...n: number[]) => n.map((x, i) => ({ month: `2026-${String(8 + i).padStart(2, "0")}`, n: x }));
    expect(fallingSince(m(4, 8, 22, 7, 2))).toBe("octobre");
    expect(fallingSince(m(4, 8, 20, 22, 0))).toBeNull(); expect(fallingSince(m(1, 2, 5, 1, 0))).toBeNull();
  });
  it("le parcours garde le même ensemble et dit qui s'est tu", () => {
    const j = journey(board());
    expect(j.map((x) => x.n)).toEqual([34, 8, 2, 2, 0]);
    expect(j.map((x) => x.detail)).toEqual(["par 31 membres", "au bout de 6 jours, en général", "6 sont restés silencieux", "Myriam et Ingrid", "la question part après la date"]);
  });
  it("premier écran, propositions, emails", () => {
    expect(leavesFirstScreen({ opened: 23, leftFirst: 17, published: 3 })).toBe(true); expect(leavesFirstScreen({ opened: 6, leftFirst: 6, published: 0 })).toBe(false);
    expect(waitingTitle(board().waiting)).toBe("2 propositions attendent leur réponse");
    expect(splitEmails(board().emails).others).toHaveLength(2); expect(splitEmails(board().emails.slice(2)).main).toHaveLength(2);
    expect(emailLabel("mission-inconnu")).toBe("Autre email d'entraide");
  });
  it("une réponse sans chiffres est un échec", () => { expect(() => normalizeMutualAidBoard(null)).toThrow(); expect(() => normalizeMutualAidBoard({})).toThrow(); });
  it("message : deux versions, sans tiret long", () => {
    const d = memberMessageDrafts("mission_stopped", { name: "Laure", city: "Caluire" });
    expect(d).toHaveLength(2); for (const x of d) { expect(x.body).toContain("Bonjour Laure"); expect(x.body).not.toMatch(/[\u2013\u2014]/); }
  });
});

describe("PIL1, écran", () => {
  it("dit où ça s'arrête et mène aux gestes", async () => {
    show();
    expect((await screen.findByTestId("figures-headline")).textContent).toContain("34 besoins en 90 jours");
    expect(h.rpc).toHaveBeenCalledWith("admin_mutual_aid_board", { p_days: 90 });
    expect(screen.getByTestId("figures-waiting").textContent).toContain("Fanfan, à Annecy, a reçu celle de Rachel le 21 octobre.");
    fireEvent.click(screen.getByText("Voir ces 2 besoins")); expect(seeWaiting).toHaveBeenCalled();
    fireEvent.click(screen.getByText("Écrire à Abdeldjalil"));
    expect((await screen.findByTestId("wtm-context")).textContent).toContain("14 décembre");
  });
  it("les petits envois attendent repliés, la période change la lecture", async () => {
    show();
    await screen.findByTestId("figures-headline");
    expect(screen.getAllByTestId("figures-email")).toHaveLength(2);
    fireEvent.click(screen.getByText("Voir les 2 autres emails d'entraide")); expect(screen.getAllByTestId("figures-email")).toHaveLength(4);
    fireEvent.click(screen.getByText("Depuis le début"));
    await waitFor(() => expect(h.rpc).toHaveBeenLastCalledWith("admin_mutual_aid_board", { p_days: null }));
  });
  it("lecture en échec : dite, jamais des zéros", async () => {
    answer = { data: null, error: { message: "timeout" } }; show();
    expect(await screen.findByRole("alert")).toBeTruthy(); expect(screen.queryByTestId("figures-headline")).toBeNull();
  });
});

describe("PIL1, une seule page pour l'entraide", () => {
  it("l'entrée de menu est retirée, l'ancienne adresse mène à l'onglet", () => {
    expect(adminNavGroups_export.flatMap((g) => g.items).map((i) => i.to)).not.toContain("/admin/pilotage-entraide");
    expect(readFileSync("src/routes/_admin/admin/pilotage-entraide/index.tsx", "utf8")).toContain("/admin/small-missions?tab=chiffres");
    expect(existsSync("src/pages/admin/AdminMutualAidPilot.tsx")).toBe(false);
  });
  it("la copie à appliquer est celle du registre", () => {
    expect(readFileSync("scripts/db/a-appliquer/pil1.sql", "utf8")).toBe(readFileSync("drizzle/migrations/0254_pil1_chiffres_entraide.sql", "utf8"));
  });
});
