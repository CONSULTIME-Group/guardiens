import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, toastMock } = vi.hoisted(() => ({ rpc: vi.fn(), toastMock: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
vi.mock("sonner", () => ({ toast: toastMock }));

import BlockMemberDialog from "@/components/members/BlockMemberDialog";
import { isMemberUnavailable, leaveLines } from "@/lib/blocking";
import { JOIN_REFUSAL } from "@/lib/outings";

const EMPTY = { sit: null, groups: [], outings: [] };
const SHARED = { sit: null, groups: [{ id: "g", title: "Randonnée près de Lyon" }], outings: [{ id: "o", title: "Belote au café", starts_at: "2027-02-13T09:00:00Z", mine: true }] };
let shared: unknown = EMPTY;
let result: { data: unknown; error: unknown } = { data: { ok: true, already: false }, error: null };
const setup = () => {
  const onBlocked = vi.fn();
  render(<BlockMemberDialog userId="u2" name="Loïc" open onOpenChange={vi.fn()} onBlocked={onBlocked} />);
  return onBlocked;
};
const go = async () => {
  const button = screen.getByRole("button", { name: "Bloquer Loïc" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
};

beforeEach(() => {
  vi.clearAllMocks();
  shared = EMPTY;
  result = { data: { ok: true, already: false }, error: null };
  rpc.mockImplementation((name: string) => Promise.resolve(name === "shared_with_member" ? { data: shared, error: null } : result));
});

describe("BLK1, bloquer un membre", () => {
  it("rien en commun : aucune question, le blocage part", async () => {
    const onBlocked = setup();
    await go();
    await waitFor(() => expect(onBlocked).toHaveBeenCalled());
    expect(rpc).toHaveBeenCalledWith("block_member", { p_user: "u2", p_leave: true });
    expect(screen.queryByRole("radio")).toBeNull();
  });
  it("un groupe et une sortie en commun : le choix est posé, garder sa place est possible", async () => {
    shared = SHARED;
    setup();
    expect(await screen.findByText(/vous quittez le groupe/)).toBeInTheDocument();
    expect(screen.getByText(/la place de Loïc se libère/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /Je garde ma place/ }));
    await go();
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("block_member", { p_user: "u2", p_leave: false }));
  });
  it("garde acceptée : le message dit que le fil reste ouvert", async () => {
    shared = { ...EMPTY, sit: { id: "s", title: "Chez Inès", end_date: "2027-02-01" } };
    setup();
    expect(await screen.findByText(/vos messages restent ouverts jusqu'à sa fin/)).toBeInTheDocument();
  });
  it("échec : la personne le lit, rien n'est annoncé comme fait", async () => {
    result = { data: null, error: { message: "x" } };
    const onBlocked = setup();
    await go();
    await waitFor(() => expect(toastMock.error).toHaveBeenCalled());
    expect(onBlocked).not.toHaveBeenCalled();
    expect(toastMock.success).not.toHaveBeenCalled();
  });
  it("textes et raccords", () => {
    expect(leaveLines(null, "Loïc")).toEqual([]);
    expect(isMemberUnavailable({ message: "MEMBER_UNAVAILABLE: ce membre est indisponible" })).toBe(true);
    expect(JOIN_REFUSAL.blocked_there).toContain("bloquée");
    const read = (p: string) => readFileSync(p, "utf8");
    expect(read("src/components/messages/ConversationHeader.tsx")).toContain("<BlockMemberDialog");
    expect(read("src/pages/PublicSitterProfile.tsx")).toContain("<BlockMemberLink");
    expect(read("src/components/settings/BlockedMembersCard.tsx")).toContain("fetchBlockedMembers");
  });
});
