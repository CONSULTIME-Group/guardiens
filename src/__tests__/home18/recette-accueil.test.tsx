/** Lot HOME18 (31/12/2026) : recette de l'accueil public. Un nombre affiché est celui de la page où il mène. */
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ cards: [] as unknown[], error: null as unknown }));
vi.mock("@/integrations/supabase/client", () => {
  const chain = (reply: () => { data: unknown; error: unknown }) => {
    const q: Record<string, unknown> = {};
    for (const m of ["select", "gte", "lte", "limit", "in"]) q[m] = () => q;
    q.then = (ok: (v: unknown) => unknown) => Promise.resolve(reply()).then(ok);
    return q;
  };
  const people = Array.from({ length: 6 }, (_, i) => ({ id: `p${i}`, role: i < 2 ? "owner" : "sitter", available_for_help: false, latitude_approx: 45.76, longitude_approx: 4.83 }));
  return { supabase: {
    rpc: async (fn: string) => ({ data: fn === "home_members_nearby" ? 6 : [{ gardiens_count: 4, helpers_count: 0 }], error: null }),
    from: (t: string) => chain(() => (t === "public_profiles" ? { data: people, error: null } : { data: db.error ? null : db.cards, error: db.error })),
  } };
});

import { placeName } from "@/components/landing/HomeProximitySearch";
import { cityRows } from "@/components/landing/CityAnswerSection";
import { readCityAnswer } from "@/lib/cityAnswer";

afterEach(() => { vi.unstubAllGlobals(); db.cards = []; db.error = null; });

describe("HOME18 · recette de l'accueil", () => {
  it("compte les fiches de gardien, propriétaires compris, comme la recherche", async () => {
    db.cards = Array.from({ length: 5 }, () => ({ interests: null }));
    expect(await readCityAnswer("Lyon", 45.76, 4.83)).toMatchObject({ members: 6, sitters: 5 });
  });

  it("garde le compte habituel quand les fiches ne se lisent pas", async () => {
    db.error = { message: "coupure" };
    expect(await readCityAnswer("Lyon", 45.76, 4.83)).toMatchObject({ sitters: 4 });
  });

  it("nomme la commune d'un code postal, la plus peuplée d'abord", async () => {
    const read = vi.fn(async () => ({ json: async () => [{ nom: "Petitbourg", population: 80 }, { nom: "Lyon", population: 500000 }] }));
    vi.stubGlobal("fetch", read);
    expect(await placeName("69005")).toBe("Lyon");
    expect(await placeName("69005 Lyon")).toBe("Lyon");
    expect(await placeName("Annecy")).toBe("Annecy");
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("garde le code postal dans les liens : la commune seule peut avoir un homonyme", () => {
    const answer = { city: "Saint-Denis", radius: 30, members: 20, sitters: 10, helpers: 5, owners: 5, interests: [] };
    expect(cityRows(answer, "", "97400").map((r) => r.to).join(" ")).toContain("/recherche-gardiens?ville=97400");
    expect(cityRows(answer, "")[0].to).toBe("/recherche-gardiens?ville=Saint-Denis");
  });

  it("garde la saisie si l'annuaire ne répond pas", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("coupure"); }));
    expect(await placeName("69005")).toBe("69005");
  });

  it("l'accueil et le hub comptent les gardes de France, comme /annonces", () => {
    expect(readFileSync("src/components/landing/LiveListingsStrip.tsx", "utf8")).toContain('(s.country ?? "FR") === "FR").length');
    expect(readFileSync("src/pages/HouseSittingHub.tsx", "utf8")).toContain("queryFn: countOpenSits");
  });
});
