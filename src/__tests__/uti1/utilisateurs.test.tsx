import { beforeEach, describe, expect, it, vi } from "vitest";
import { configure, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { helpLine, memberStage, nextStep, normalizeBoard, normalizeFacts, petsLabel, whenLabel, type MemberFacts } from "@/lib/admin/memberJourney";
import { memberSearchOr } from "@/lib/admin/memberJourneyData";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { buildGestures } from "@/lib/admin/gestures";
import { buildWorkList, isVerbFirst } from "../../../supabase/functions/_shared/admin-work-list";

configure({ asyncUtilTimeout: 8000 });
vi.setConfig({ testTimeout: 20000 });
const NOW = Date.parse("2026-12-22T17:00:00Z");
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

const facts = (p: Partial<MemberFacts> = {}): MemberFacts => normalizeFacts({
  id: "m-1", first_name: "CLAIRE", last_name: "Martin", role: "owner", city: "LYON", postal_code: "69005", email: "claire@mail.fr", account_status: "active",
  created_at: daysAgo(8), last_seen_at: daysAgo(1), completion: 85, email_confirmed: true, email_confirmed_at: daysAgo(8), ...p,
})!;

const rpcCalls: Array<[string, any]> = [];
const chains: Array<[string, unknown[]]> = [];
let board: unknown = null;
vi.mock("@/integrations/supabase/client", () => {
  const chain = (table: string) => {
    const p: any = new Proxy({}, { get(_t, k: string) {
      if (k === "then") return (res: any, rej: any) => Promise.resolve({ data: table === "profiles" ? [{ ...facts({ id: "m-1" }), identity_verified: false }] : table === "admin_signals" ? [{ entity_id: "m-9" }] : [], count: 1, error: null }).then(res, rej);
      if (k === "maybeSingle" || k === "single") return () => Promise.resolve({ data: null, error: null });
      return (...a: unknown[]) => { if (table === "profiles") chains.push([k, a]); return p; };
    } });
    return p;
  };
  return { supabase: {
    from: chain,
    rpc: (n: string, a: any) => {
      rpcCalls.push([n, a]);
      if (n === "admin_member_board") return Promise.resolve(board ? { data: board, error: null } : { data: null, error: { message: "boom" } });
      if (n === "admin_member_facts_for") return Promise.resolve({ data: [facts({ email_confirmed: false })], error: null });
      if (n === "admin_member_cities") return Promise.resolve({ data: ["Saint-Étienne"], error: null });
      return Promise.resolve({ data: [], error: null });
    },
    functions: { invoke: () => Promise.resolve({ data: null, error: null }) },
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "a" } } }), getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel() {},
  } };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "a", email: "a@b.c" }, isAuthenticated: true, loading: false, logout() {} }) }));
const page = async (url: string) => {
  const { default: Page } = await import("@/pages/admin/AdminUsers");
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, retryDelay: 0 } } });
  return render(<QueryClientProvider client={qc}><MemoryRouter initialEntries={[url]}><Page /></MemoryRouter></QueryClientProvider>);
};
beforeEach(() => { rpcCalls.length = 0; chains.length = 0; board = { rows: [facts({ group: "publish", publish_visits: 2, publish_last_at: daysAgo(1), pets: { dog: 1, cat: 2 } }), { ...facts({ id: "m-2", first_name: null, city: null, email_confirmed: false, group: "confirm" }) }], members: 2104, new_7d: 36, active_30d: 429 }; });

describe("UTI1, règles", () => {
  it("l'étape vraie remplace « Actif »", () => {
    expect(memberStage(facts({ email_confirmed: false })).chip).toBe("Email à confirmer");
    expect(memberStage(facts({ city: null })).chip).toBe("Inscription à finir");
    expect(memberStage(facts({ current_sit: { id: "s", status: "published", start_date: "2027-01-02", end_date: "2027-01-09", applications: 5 } })).detail).toBe("Du 2 janvier au 9 janvier, 5 candidats");
    expect(memberStage(facts({ role: "sitter", applications: 3, done_sits: 1 })).detail).toBe("1 garde faite, 3 candidatures");
    expect(memberStage(facts({ account_status: "suspended" })).chip).toBe("Suspendu");
    expect(petsLabel({ dog: 1, cat: 2 })).toBe("1 chien et 2 chats");
    expect(whenLabel("2026-12-21T22:59:00Z", NOW)).toBe("hier");
    expect(whenLabel("2025-10-02T10:00:00Z", NOW)).toBe("le 2 octobre 2025");
  });
  it("un geste met la ligne en attente, une réponse la fait remonter, le temps aussi", () => {
    const f = facts({ group: "publish" });
    expect(helpLine(f)!.waiting).toBe(false);
    expect(helpLine({ ...f, gesture: { kind: "email_sent", at: daysAgo(2) } })!.waiting).toBe(true);
    expect(helpLine({ ...f, gesture: { kind: "email_sent", at: daysAgo(11) } })!.waiting).toBe(false);
    const back = helpLine({ ...f, gesture: { kind: "message_sent", at: daysAgo(1) }, replied_conversation: "c" })!;
    expect([back.waiting, back.action.kind]).toEqual([false, "read_reply"]);
  });
  it("confirmation : second compte, adresse refusée, envoi absent, clic attendu", () => {
    const f = facts({ group: "confirm", email_confirmed: false });
    expect(helpLine({ ...f, twin: { id: "t", email: "claire@mail.com" } })!.action.kind).toBe("open_twin");
    expect(helpLine({ ...f, email_refused: true })!.title).toMatch(/refuse nos emails/);
    expect(helpLine(f)!.title).toMatch(/manque au journal/);
    expect(helpLine({ ...f, signup_sent_at: daysAgo(3) })!.title).toMatch(/attend son clic/);
  });
  it("prochain pas de la fiche", () => {
    expect(nextStep(facts())!.action).toEqual({ kind: "write_publish", label: "Écrire à Claire" });
    expect(nextStep(facts({ role: "both" }))).toBeNull();
    expect(nextStep(facts({ account_status: "deleted" }))).toBeNull();
    expect(nextStep(facts({ sits: { draft: 1 }, current_sit: { id: "s", status: "draft", start_date: null, end_date: null, applications: 0 } }))!.action!.kind).toBe("open_listing");
  });
  it("recherche : ville citée, code postal, prénom et nom, caractères de requête retirés", () => {
    expect(memberSearchOr("", [])).toBeNull();
    expect(memberSearchOr("saint etienne", ["Saint-Étienne", 'L"Isle'])).toContain('city.in.("Saint-Étienne","L\\"Isle")');
    expect(memberSearchOr("69005", [])).toContain("postal_code.like.69005%");
    expect(memberSearchOr("claire martin", [])).toContain("and(first_name.ilike.%claire%,last_name.ilike.%martin%)");
    expect(memberSearchOr("a),b", [])).not.toMatch(/a\)/);
  });
  it("lecture illisible : zéro ligne inventée", () => {
    expect(normalizeBoard(null)).toEqual({ rows: [], members: 0, new_7d: 0, active_30d: 0 });
    expect(normalizeFacts([])).toBeNull();
  });
  it("messages prêts : ton affirmatif, sans tiret long ni promesse", () => {
    for (const t of ["member_publish", "member_finish"] as const) for (const d of memberMessageDrafts(t, { name: "Claire", city: "Lyon", petsLabel: "1 chien" })) {
      expect(d.body).toMatch(/^Bonjour Claire,/);
      expect(d.subject + d.body).not.toMatch(/[\u2013\u2014]|voisin|chercher un gardien|trouver un gardien|Vous êtes passé|vous a freiné/);
    }
  });
});

describe("UTI1, alerte d'inscription", () => {
  it("entre dans « Ce qui vous attend » même si le voyant des emails va bien, avec les personnes", () => {
    const m = buildWorkList({ sources: {}, signals: [{ id: "x", signal_type: "signup_email_down", severity: "critical", entity_type: "system", entity_id: "e", detected_at: "2026-12-22T16:00:00Z", metadata: { summary: "2 personnes attendent leur confirmation." } }] } as any, NOW);
    expect(m.items).toHaveLength(1);
    expect(isVerbFirst(m.items[0].title)).toBe(true);
    const [g] = buildGestures(m, NOW);
    expect(g).toMatchObject({ kind: "link", chip: "En panne", link: "/admin/users", detail: "2 personnes attendent leur confirmation.", sort: 0 });
    expect(m.items[0]).toMatchObject({ family: "site", tone: "urgent", link: "/admin/users", detail: "2 personnes attendent leur confirmation." });
  });
});

describe("UTI1, page", () => {
  it("ouvre sur « À aider » avec les comptes des onglets, sans lire la liste", async () => {
    await page("/admin/users");
    const b = await screen.findByTestId("members-board");
    expect(within(b).getByText("Claire")).toBeTruthy();
    expect(within(b).getByText(/Profil à 85 %, 1 chien et 2 chats, a ouvert «\sPublier\s» 2 fois, hier/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "À aider · 2" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: /^Tous · 2\s104$/ })).toBeTruthy();
    expect(rpcCalls.some(([n]) => n === "admin_member_facts_for")).toBe(false);
    fireEvent.click(within(b).getByRole("button", { name: "Écrire à Claire" }));
    const dlg = await screen.findByRole("dialog");
    expect((within(dlg).getByLabelText("Adresse du lien") as HTMLInputElement).value).toBe("https://guardiens.fr/sits/create");
  });
  it("lecture en échec : dite et relançable", async () => {
    board = null;
    await page("/admin/users");
    expect(await screen.findByRole("button", { name: /Relancer la lecture/ })).toBeTruthy();
    expect(screen.queryByText(/Tout est fait/)).toBeNull();
  });
  it("Tous : étape vraie, tri par dernière visite, recherche par ville", async () => {
    await page("/admin/users?tab=tous");
    await waitFor(() => expect(screen.getByTestId("member-stage").textContent).toContain("Email à confirmer"));
    expect(chains.some(([k, a]) => k === "order" && a[0] === "last_seen_at")).toBe(true);
    fireEvent.change(screen.getByRole("searchbox", { name: "Rechercher un membre" }), { target: { value: "saint etienne" } });
    await waitFor(() => expect(chains.some(([k, a]) => k === "or" && String(a[0]).includes('city.in.("Saint-Étienne")'))).toBe(true));
  });
  it("Nouveaux et gardiens endormis : listes filtrées", async () => {
    const { unmount } = await page("/admin/users?tab=nouveaux");
    await screen.findByTestId("member-stage");
    expect(chains.some(([k, a]) => k === "gte" && a[0] === "created_at")).toBe(true);
    unmount(); chains.length = 0;
    await page("/admin/users?tab=tous&signal=dormant_sitter");
    await waitFor(() => expect(chains.some(([k, a]) => k === "in" && a[0] === "id" && (a[1] as string[])[0] === "m-9")).toBe(true));
    expect(readFileSync("src/pages/admin/_components/dashboard/KeyFiguresRow.tsx", "utf8")).toContain("/admin/users?tab=nouveaux");
  });
});
