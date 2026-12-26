import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const h = vi.hoisted(() => ({ tables: {} as Record<string, any[]>, fail: "", calls: [] as any[], toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock("@/integrations/supabase/client", () => {
  const query = (t: string) => {
    const q: any = { then: (ok: any, ko: any) => Promise.resolve(h.fail === t ? { data: null, error: { message: "refusé" } } : { data: h.tables[t] ?? [], error: null }).then(ok, ko) };
    for (const m of ["select", "in", "eq", "gte", "order", "limit"]) q[m] = (...a: any[]) => { h.calls.push([t, m, ...a]); return q; };
    q.update = (v: any) => { h.calls.push(["update", t, v]); return q; };
    q.insert = () => Promise.resolve({ error: null });
    return q;
  };
  return { supabase: {
    from: query,
    rpc: (n: string, a: any) => { h.calls.push([n, a]); return Promise.resolve({ data: n.startsWith("admin_get") || n === "admin_listings_follow" ? [] : 1, error: null }); },
    functions: { invoke: (n: string, a: any) => { h.calls.push([n, a.body]); return Promise.resolve({ data: { success: true, sent: true, html: "" }, error: null }); } },
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin-1" } } }) },
  } };
});
vi.mock("sonner", () => ({ toast: h.toast }));
import { fetchMemberMail, mailProblem, recentContactNote, type MemberMail } from "@/lib/admin/memberMail";
import { boardLine, type ListingFollow } from "@/lib/admin/listingBoard";
import { resentWithdrawDrafts } from "@/lib/admin/listingWithdraw";
import { WithdrawListingDialog } from "@/pages/admin/_components/listings/WithdrawListingDialog";
import { WriteToMemberDialog } from "@/pages/admin/_components/users/WriteToMemberDialog";

const NOW = Date.parse("2026-12-26T17:00:00Z");
const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const named = (n: string) => h.calls.filter((c) => c[0] === n);
const mail = (o: Partial<MemberMail> = {}): MemberMail => ({ cut: null, personal: [], messages: [], ...o });
beforeEach(() => { vi.clearAllMocks(); h.calls.length = 0; h.fail = ""; h.tables = { profiles: [{ id: "o1", email: "Claire@Exemple.fr" }], sits: [{ id: "s1" }] }; });

describe("ANN10, ce qui empêche un email d'arriver", () => {
  const refused = mail({ personal: [{ at: "2026-12-26T16:19:25Z", refusedAt: "2026-12-26T16:19:27Z" }] });
  it("adresse coupée, avec sa date et sa raison", () => {
    const p = mailProblem(mail({ cut: { at: "2026-12-11T09:00:00Z", reason: "complaint" } }), "Julie");
    expect(p).toMatchObject({ kind: "cut", label: "Adresse coupée depuis le 11/12" });
    expect(p!.detail).toContain("Julie a classé nos emails en indésirables");
  });
  it("email refusé, jusqu'à la visite suivante ou l'email suivant", () => {
    expect(mailProblem(refused, "Claire", "2026-12-09T10:00:00Z")).toMatchObject({ kind: "refused", label: "Email refusé le 26/12", detail: "Claire reste à prévenir." });
    expect(mailProblem(refused, "Claire", "2026-12-26T18:00:00Z")).toBeNull();
    expect(mailProblem(mail({ personal: [{ at: "2026-12-27T09:00:00Z", refusedAt: null }, ...refused.personal] }), "Claire")).toBeNull();
    expect(mailProblem(undefined, "Claire")).toBeNull();
  });
  it("un message laissé dans la messagerie remplace « reste à prévenir »", () => {
    const left = { ...refused, messages: ["2026-12-26T18:00:00Z"] };
    expect(mailProblem(left, "Claire", "2026-12-09T10:00:00Z")!.detail).toBe("Le message du 26/12 l'attend dans sa messagerie.");
    expect(mailProblem({ ...refused, messages: ["2026-12-20T18:00:00Z"] }, "Claire", "2026-12-09T10:00:00Z")!.detail).toBe("Claire reste à prévenir.");
    expect(mailProblem(mail({ cut: { at: "2026-12-11T09:00:00Z", reason: "bounce" }, messages: ["2026-12-21T09:00:00Z"] }), "Julie", "2026-12-22T09:00:00Z")!.detail).toContain("Reste la messagerie du site.");
  });
  it("texte renvoyé un autre jour : la date du retrait remplace « aujourd'hui »", () => {
    const c = { name: "Claire", city: "Nantes", startDate: "2026-12-24", endDate: "2027-01-28", candidates: 0 };
    for (const d of resentWithdrawDrafts(c, "2026-12-26T16:19:00Z", new Date("2026-12-28T09:00:00Z"))) { expect(d.body).toContain("le 26 décembre"); expect(d.body).not.toContain("aujourd'hui"); }
    expect(resentWithdrawDrafts(c, "2026-12-26T16:19:00Z", new Date(NOW))[0].body).toContain("aujourd'hui");
  });
  it("lecture : adresse comparée en minuscules, emails non partis écartés, erreur levée", async () => {
    h.tables.suppressed_emails = [{ email: "claire@exemple.fr", reason: "bounce", created_at: "2026-12-11T09:00:00Z" }];
    h.tables.email_send_log = [
      { recipient_email: "claire@exemple.fr", status: "suppressed", created_at: "2026-12-12T09:00:00Z", bounced_at: null },
      { recipient_email: "claire@exemple.fr", status: "sent", created_at: "2026-12-10T09:00:00Z", bounced_at: null },
    ];
    expect((await fetchMemberMail(["o1", "o1"])).get("o1")).toEqual({ cut: { at: "2026-12-11T09:00:00Z", reason: "bounce" }, personal: [{ at: "2026-12-10T09:00:00Z", refusedAt: null }], messages: [] });
    h.fail = "suppressed_emails";
    await expect(fetchMemberMail(["o1"])).rejects.toBeTruthy();
  });
  it("un email refusé laisse l'annonce à traiter", () => {
    const l = { id: "s1", status: "published", start_date: "2026-12-20", published_at: "2026-11-01T00:00:00Z", owner: { last_seen_at: "2026-12-24T00:00:00Z" } } as any;
    const f = { waiting: 1, discussing: 0, refused: 0, oldestWaitingAt: "2026-12-10T00:00:00Z", newestWaitingAt: "2026-12-10T00:00:00Z", toNotifyIds: [], gestureKind: "owner_written", gestureAt: "2026-12-26T16:19:26Z", gestureCount: 1, gestureNames: [], returnAt: "2026-12-29T16:00:00Z" } as unknown as ListingFollow;
    const group = (mailRefusedAt: string | null) => boardLine(l, f, undefined, { now: new Date(NOW), mailRefusedAt }).group;
    expect(group(null)).toBe("waiting");
    expect(group("2026-12-26T16:19:27Z")).toBe("todo");
    expect(group("2026-12-20T16:19:27Z")).toBe("waiting");
  });
});

describe("ANN10, déjà écrit", () => {
  it("dit le jour de Paris, et le nombre à partir de deux", () => {
    expect(recentContactNote([], NOW)).toBeNull();
    expect(recentContactNote(["2026-12-18T10:00:00Z"], NOW)).toBeNull();
    // 23 h 30 UTC le 25 : déjà le 26 à Paris.
    expect(recentContactNote(["2026-12-25T23:30:00Z"], NOW)).toBe("L'équipe lui a déjà écrit aujourd'hui.");
    expect(recentContactNote(["2026-12-25T10:00:00Z"], NOW)).toBe("L'équipe lui a déjà écrit hier.");
    expect(recentContactNote(["2026-12-23T10:00:00Z", "2026-12-25T10:00:00Z"], NOW)).toContain("2 fois en 7 jours, la dernière hier");
  });
});

const write = () => render(<QueryClientProvider client={new QueryClient()}><WriteToMemberDialog target={{ userId: "o1", userName: "Claire", channel: "email" } as any} onClose={() => {}} /></QueryClientProvider>);
describe("ANN10, fenêtre « Écrire »", () => {
  it("rappelle le dernier contact sans bloquer", async () => {
    h.tables.email_send_log = [{ recipient_email: "claire@exemple.fr", status: "sent", created_at: ago(2), bounced_at: null }];
    write();
    expect((await screen.findByTestId("wtm-recent")).textContent).toContain("L'équipe lui a déjà écrit il y a 2 jours.");
    expect(screen.queryByTestId("mail-cut-notice")).toBeNull();
  });
  it("adresse coupée : passe à la messagerie et le dit", async () => {
    h.tables.suppressed_emails = [{ email: "claire@exemple.fr", reason: "complaint", created_at: "2026-12-11T09:00:00Z" }];
    write();
    expect((await screen.findByTestId("mail-cut-notice")).textContent).toContain("Claire ne reçoit plus nos emails depuis le 11 décembre.");
    expect(screen.queryByText("Objet")).toBeNull();
  });
  it("lecture en panne : dite, la fenêtre reste utilisable", async () => {
    h.fail = "admin_message_logs";
    write();
    expect(await screen.findByText("Derniers contacts : lecture indisponible.")).toBeTruthy();
  });
});

describe("ANN10, fenêtre de retrait", () => {
  const target = { sitId: "s1", ownerId: "o1", city: "Nantes", ownerFirst: "Claire", ownerLastSeenAt: null, startDate: "2026-12-24", endDate: "2027-01-28" };
  it("adresse coupée : le texte part dans la messagerie, aucun email", async () => {
    h.tables.suppressed_emails = [{ email: "claire@exemple.fr", reason: "complaint", created_at: "2026-12-11T09:00:00Z" }];
    const onClose = vi.fn();
    render(<WithdrawListingDialog target={target} onClose={onClose} onDone={() => {}} />);
    await screen.findByTestId("mail-cut-notice");
    expect(screen.queryByText("Objet")).toBeNull();
    fireEvent.click(screen.getByText("Retirer et écrire à Claire"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(named("admin_send_message_to_user")[0][1].p_target_user_id).toBe("o1");
    expect(named("admin-personal-message")).toHaveLength(0);
  });
  it("état des emails illisible : la fenêtre s'ouvre et tente l'email", async () => {
    h.fail = "suppressed_emails";
    const onClose = vi.fn();
    render(<WithdrawListingDialog target={target} onClose={onClose} onDone={() => {}} />);
    fireEvent.click(await screen.findByText("Retirer et prévenir Claire"));
    await waitFor(() => expect(named("admin-personal-message")).toHaveLength(1));
  });
});
