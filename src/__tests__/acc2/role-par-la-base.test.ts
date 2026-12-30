/** Lot ACC2 : la base refuse à un membre d'écrire profiles.role. L'accueil passe par les fonctions prévues. */
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: [] as unknown[][], updates: [] as Record<string, unknown>[], rpcError: null as unknown }));
vi.mock("@/integrations/supabase/client", () => {
  const chain = (table: string) => {
    const q: any = { error: null, data: null, count: 0 };
    for (const m of ["select", "eq", "order", "limit", "insert", "upsert"]) q[m] = () => q;
    q.maybeSingle = () => Promise.resolve({ data: {}, error: null });
    q.single = () => Promise.resolve({ data: { id: "p1" }, error: null });
    q.update = (patch: Record<string, unknown>) => {
      if (table === "profiles") h.updates.push(patch);
      const error = table === "profiles" && "role" in patch ? { code: "P0001", message: "Modification interdite d'un champ sensible du profil" } : null;
      return { eq: () => Promise.resolve({ error }) };
    };
    return q;
  };
  return { supabase: { from: chain, rpc: (...a: unknown[]) => { h.rpc.push(a); return Promise.resolve({ data: null, error: h.rpcError }); }, auth: { getUser: () => Promise.resolve({ data: {} }) } } };
});
import { changeMyRole } from "@/lib/changeMyRole";
import { saveWishes } from "@/lib/welcomeData";
import { saveHome, saveSitterAnswers } from "@/lib/welcomeSit";

const open = ["change_user_role", { p_user_id: "u1", p_new_role: "both" }];
const keep = (role: string) => ["deactivate_my_space", { p_keep: role }];
beforeEach(() => { h.rpc.length = 0; h.updates.length = 0; h.rpcError = null; });

describe("ACC2, le rôle passe par la base", () => {
  it.each([
    ["both", "sitter", [keep("sitter")]], ["both", "owner", [keep("owner")]], ["sitter", "both", [open]],
    ["owner", "sitter", [open, keep("sitter")]], ["both", "both", []],
  ] as const)("de %s à %s", async (from, to, calls) => {
    await changeMyRole("u1", from, to);
    expect(h.rpc).toEqual(calls);
  });
  it("« Garder une maison » seule aboutit sur un compte neuf ouvert aux deux rôles", async () => {
    expect((await saveWishes("u1", "both", ["garder"], {})).role).toBe("sitter");
    expect(h.rpc).toEqual([keep("sitter")]);
    expect(h.updates).toEqual([{ arrival_intent: "sitter" }]);
  });
  it("un refus de la base remonte, l'écran le dit", async () => {
    h.rpcError = { message: "refus" };
    await expect(saveWishes("u1", "both", ["confier"], {})).rejects.toBeTruthy();
  });
  it("candidater ou faire garder sa maison ouvre le second espace", async () => {
    await saveSitterAnswers("u1", "owner", { firstName: "Camille", city: "Écully" }, { free: "oui", animals: ["Chats"], comes: "Solo" });
    await saveHome("u1", "sitter", { propertyId: null, type: null, place: null, pets: [] }, { type: "house", place: null, pets: [] });
    expect(h.rpc).toEqual([open, open]);
    expect(h.updates.some((u) => "role" in u)).toBe(false);
  });
});
