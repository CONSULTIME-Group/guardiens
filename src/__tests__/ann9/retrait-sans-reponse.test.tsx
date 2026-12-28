import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const h = vi.hoisted(() => ({ apps: [] as any[], toNotify: [] as string[], rows: [{ id: "s1" }] as any[], mail: { data: { success: true, sent: true }, error: null } as any, failFor: "", calls: [] as any[], toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: (t: string) => ({
    update: (v: any) => ({ eq: (_a: string, id: string) => ({ eq: (c: string, s: string) => ({ select: () => { h.calls.push(["update", t, v, id, c, s]); return Promise.resolve({ data: h.rows, error: null }); } }) }) }),
    insert: (v: any) => { h.calls.push(["insert", t, v]); return Promise.resolve({ error: null }); },
  }),
  rpc: (n: string, a: any) => {
    h.calls.push([n, a]);
    if (n === "admin_get_listing_applications") return Promise.resolve({ data: h.apps, error: null });
    if (n === "admin_listings_follow") return Promise.resolve({ data: [{ sit_id: "s1", to_notify_ids: h.toNotify }], error: null });
    if (n === "admin_send_message_to_user" && a.p_target_user_id === h.failFor) return Promise.resolve({ error: { message: "non" } });
    return Promise.resolve({ data: 1, error: null });
  },
  functions: { invoke: (n: string, a: any) => { h.calls.push([n, a.body]); return Promise.resolve(h.mail); } },
  auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin-1" } } }) },
} }));
vi.mock("sonner", () => ({ toast: h.toast }));
import { WithdrawListingDialog } from "@/pages/admin/_components/listings/WithdrawListingDialog";
import { candidateWithdrawDrafts, ownerWithdrawDrafts, withdrawListingUpdate } from "@/lib/admin/listingWithdraw";
import { boardActionLabel, boardLine, type ListingFollow } from "@/lib/admin/listingBoard";
import { sitSituation } from "@/lib/admin/listingSituation";
import { sitFieldEvents } from "@/lib/admin/listingHistory";
import { groupApplications, PAUSED_NOTE, sitStateNote } from "@/lib/applicationSitState";
import { TEAM_WITHDRAWN_REASON } from "@/lib/unpublishReason";

const target = { sitId: "s1", ownerId: "o1", city: "Nantes", ownerFirst: "Claire", ownerLastSeenAt: "2026-12-06T10:00:00Z", startDate: "2026-12-24", endDate: "2027-01-28" };
const onClose = vi.fn(); const onDone = vi.fn();
const show = async () => { render(<WithdrawListingDialog target={target} onClose={onClose} onDone={onDone} />); await screen.findByTestId("withdraw-effect"); };
const named = (n: string) => h.calls.filter((c) => c[0] === n);
const app = (id: string, first_name: string, status = "pending") => ({ sitter_id: id, first_name, status });

beforeEach(() => {
  vi.clearAllMocks(); h.calls.length = 0; h.toNotify = []; h.failFor = ""; h.rows = [{ id: "s1" }];
  h.mail = { data: { success: true, sent: true }, error: null };
  h.apps = [app("g1", "Fien"), app("g2", "Bea", "viewed"), app("g3", "Paul", "cancelled")];
});

describe("ANN9, la fenêtre", () => {
  it("candidats déjà prévenus : case décochée, un seul email, aucune écriture sur les candidatures", async () => {
    await show();
    expect(screen.getByTestId("withdraw-effect").textContent).toContain("Les 2 candidatures sont conservées");
    expect(screen.getByTestId("withdraw-people-note").textContent).toContain("Déjà prévenus");
    fireEvent.click(screen.getByText("Retirer et prévenir Claire"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(named("update")).toHaveLength(1);
    expect(named("update")[0].slice(1)).toEqual(["sits", expect.objectContaining({ status: "draft", last_unpublished_reason: TEAM_WITHDRAWN_REASON }), "s1", "status", "published"]);
    expect(named("admin-personal-message")[0][1]).toMatchObject({ mode: "send", recipientUserId: "o1", sitId: "s1", linkUrl: "https://guardiens.fr/sits" });
    expect(named("admin_send_message_to_user")).toHaveLength(0);
    expect(h.toast.success).toHaveBeenCalled();
  });
  it("un candidat sans nouvelles : case cochée, lui seul reçoit le message", async () => {
    h.toNotify = ["g2"];
    await show();
    fireEvent.click(screen.getByText("Retirer et prévenir tout le monde"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(named("admin_send_message_to_user").map((c) => c[1].p_target_user_id)).toEqual(["g2"]);
    expect(named("admin_send_message_to_user")[0][1].p_content).toMatch(/^Bonjour Bea,/);
  });
  it("annonce changée entre-temps : aucun message ne part", async () => {
    h.rows = [];
    await show();
    fireEvent.click(screen.getByTestId("withdraw-submit"));
    await waitFor(() => expect(h.toast.error).toHaveBeenCalled());
    expect(named("admin-personal-message")).toHaveLength(0);
  });
  it("email en échec : l'annonce reste retirée, « Renvoyer » rejoue l'email avec la même clé, sans second retrait", async () => {
    h.mail = { data: null, error: { message: "503" } };
    await show();
    fireEvent.click(screen.getByTestId("withdraw-submit"));
    const again = await screen.findByText("Renvoyer");
    expect(onClose).not.toHaveBeenCalled();
    h.mail = { data: { success: true, sent: true }, error: null };
    fireEvent.click(again);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(named("update")).toHaveLength(1);
    const [a, b] = named("admin-personal-message");
    expect(a[1].requestId).toBe(b[1].requestId);
  });
  it("message non parti pour un candidat : lui seul reste, l'email n'est pas renvoyé", async () => {
    h.toNotify = ["g1", "g2"]; h.failFor = "g2";
    await show();
    fireEvent.click(screen.getByTestId("withdraw-submit"));
    const again = await screen.findByText("Renvoyer");
    h.failFor = "";
    fireEvent.click(again);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(named("admin_send_message_to_user").map((c) => c[1].p_target_user_id)).toEqual(["g1", "g2", "g2"]);
    expect(named("admin-personal-message")).toHaveLength(1);
  });
});

describe("ANN9, quand le geste est proposé", () => {
  const now = new Date("2026-12-26T09:00:00Z");
  const none: ListingFollow = { waiting: 0, oldestWaitingAt: null, newestWaitingAt: null, discussing: 0, refused: 0, toNotifyIds: [], gestureKind: null, gestureAt: null, gestureCount: 0, gestureNames: [], returnAt: null };
  const line = (start: string, seen: string, f = {}) => boardLine({ start_date: start, published_at: "2026-11-01T09:00:00Z", country: "FR", owner: { first_name: "Claire", last_seen_at: seen } }, { ...none, ...f }, undefined, { now });
  const AWAY = "2026-12-01T09:00:00Z", HERE = "2026-12-20T09:00:00Z";
  const two = { waiting: 2, oldestWaitingAt: "2026-12-10T09:00:00Z", newestWaitingAt: "2026-12-11T09:00:00Z" };
  it("commencée, propriétaire absent plus de 14 jours, candidats prévenus ou absents", () => {
    expect(line("2026-12-24", AWAY, two).action).toBe("withdraw");
    expect(line("2026-12-24", AWAY).action).toBe("withdraw");
    expect(boardActionLabel(line("2026-12-24", AWAY), "Claire")).toBe("Retirer l'annonce");
  });
  it("sinon le geste d'avant reste", () => {
    expect(line("2026-12-24", AWAY, { ...two, toNotifyIds: ["a"] }).action).toBe("notify");
    expect(line("2026-12-24", HERE, two).action).toBe("write_owner");
    expect(line("2027-01-02", AWAY, two).action).toBe("write_owner");
    expect(line("2026-12-24", AWAY, { discussing: 1 }).action).toBe("write_owner");
  });
});

describe("ANN9, des textes exacts", () => {
  const sit = { status: "draft", unpublished_at: "2026-12-26T14:00:00Z", last_unpublished_reason: TEAM_WITHDRAWN_REASON };
  it("l'admin lit que l'équipe a retiré l'annonce", () => {
    expect(sitSituation(sit as any)).toMatchObject({ label: "Retirée par l'équipe", bucket: "withdrawn" });
    expect(sitFieldEvents(sit)[0]).toMatchObject({ label: "Retrait par l'équipe", actor: "Équipe" });
    expect(sitSituation({ ...sit, last_unpublished_reason: "plans_changed" } as any).label).toBe("Retirée par le propriétaire");
  });
  it("le candidat garde sa candidature « en cours » et lit que l'annonce est en pause", () => {
    expect(sitStateNote("draft", { appStatus: "pending" })).toBe(PAUSED_NOTE);
    expect(sitStateNote("draft", { appStatus: "pending", fromProposal: true })).toContain("Vous avez dit oui");
    expect(sitStateNote("draft", { appStatus: "cancelled" })).toBe("Annonce remise en brouillon par le propriétaire");
    const g = groupApplications([{ sit_status: "draft", status: "viewed" }, { sit_status: "draft", status: "cancelled" }]);
    expect([g.active.length, g.closed.length]).toEqual([1, 1]);
  });
  it("messages : aucun tiret long, élisions, une seule candidature, sans prénom", () => {
    const c = { name: "Claire", city: "Nantes", startDate: "2026-12-24", endDate: "2027-01-28" };
    const all = [0, 1, 10].flatMap((candidates) => [...ownerWithdrawDrafts({ ...c, candidates }), ...ownerWithdrawDrafts({ name: "", city: null, startDate: null, endDate: null, candidates })]).map((d) => d.subject + d.body)
      .concat(candidateWithdrawDrafts("[prénom]", "Nantes", "Elisa"), candidateWithdrawDrafts("[prénom]", null, ""));
    for (const t of all) expect(t).not.toMatch(/[\u2013\u2014]|undefined|null| ,|\.\./);
    expect(all.join()).toContain("d'Elisa");
    expect(all.join()).toContain("au propriétaire");
    expect(withdrawListingUpdate("x")).toEqual({ status: "draft", unpublished_at: "x", last_unpublished_reason: TEAM_WITHDRAWN_REASON });
  });
  it("l'email automatique après « Masquer » n'accuse plus le propriétaire", () => {
    const fn = readFileSync("supabase/functions/close-orphan-applications/index.ts", "utf8");
    const tpl = readFileSync("supabase/functions/_shared/transactional-email-templates/application-closed-listing-withdrawn.tsx", "utf8");
    expect(fn).toContain('moderation_hidden_at ? "hidden"');
    expect(tpl).toContain("l'annonce a été retirée par l'équipe Guardiens");
  });
});
