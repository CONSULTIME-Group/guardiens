/**
 * Lot perf 2 : sur /annonces, les lectures des annonces partent avant que la
 * ville cherchée soit située, et en rayon la liste n'attend pas le
 * département de référence (compteurs département et région complétés à son
 * arrivée, mesure d'impression retenue jusque-là).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null, hasSession: false, authChecked: true }) }));
vi.mock("@/hooks/useSubscriptionAccess", () => ({ useSubscriptionAccess: () => ({ hasAccess: false }) }));

const log: string[] = [];
let releaseGeocode: (() => void) | null = null;
vi.mock("@/lib/geocode", async (orig) => ({
  ...(await orig<typeof import("@/lib/geocode")>()),
  geocodeCity: () => {
    log.push("geocode:start");
    return new Promise((resolve) => {
      releaseGeocode = () => { log.push("geocode:end"); resolve({ lat: 45.764, lng: 4.8357, city: "Lyon" }); };
    });
  },
}));
let deptMode: "never" | "now" = "never";
vi.mock("@/lib/sitSearchRules", async (orig) => ({
  ...(await orig<typeof import("@/lib/sitSearchRules")>()),
  communeDeptFromCoords: () => (deptMode === "now" ? Promise.resolve("69") : new Promise(() => {})),
}));

const owners = ["o1", "o2"].map((id, i) => ({
  id, first_name: `P${i}`, avatar_url: null, city: ["Villeurbanne", "Bron"][i], postal_code: ["69100", "69500"][i],
  departement_code: "69", country: "FR", identity_verified: false, is_founder: false,
  latitude_approx: [45.77, 45.74][i], longitude_approx: [4.88, 4.91][i],
}));
const sits = owners.map((o, i) => ({
  id: `sit-${i + 1}`, slug: `annonce-${i + 1}`, title: `Annonce ${i + 1}`, status: "published",
  city: o.city, country: "FR", departement_code: "69", user_id: o.id, property_id: `prop-${i + 1}`,
  start_date: "2030-01-01", end_date: "2030-02-01", created_at: "2026-09-01T00:00:00Z",
  accepting_applications: true, property: { type: "house", photos: [] },
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: { invoke: () => Promise.resolve({ data: null, error: null }) },
    rpc: () => Promise.resolve({ data: [], error: null }),
    auth: { getSession: () => Promise.resolve({ data: { session: null } }) },
    from: (table: string) => {
      let head = false;
      log.push(`read:${table}`);
      const builder: any = new Proxy({}, {
        get: (_t, key: string) => {
          if (["insert", "update", "delete", "upsert"].includes(key)) return () => { throw new Error("Écriture interdite"); };
          if (key === "then") return (ok: any, fail: any) => {
            const data = (table === "sits" || table === "public_open_sits") && !head ? sits : table === "public_profiles" ? owners : [];
            return Promise.resolve({ data, count: (table === "sits" || table === "public_open_sits") ? sits.length : 0, error: null }).then(ok, fail);
          };
          return (...args: unknown[]) => {
            if (key === "select") head = !!(args[1] as any)?.head;
            return builder;
          };
        },
      });
      return builder;
    },
  },
}));

import SearchSitter from "@/components/search/SearchSitter";

const mount = (url: string) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[url]}>
    <SearchSitter mode="public" />
  </MemoryRouter></QueryClientProvider>);
};

beforeEach(() => { log.length = 0; releaseGeocode = null; deptMode = "never"; });
afterEach(() => cleanup());

const firstCard = () => waitFor(() => expect(document.querySelector('[data-testid="search-card-real"]')).not.toBeNull(), { timeout: 4000 });

describe("/annonces en parallèle (lot perf 2)", () => {
  it("les annonces et leurs propriétaires sont lus pendant le géocodage de la ville", async () => {
    mount("/annonces?ville=Lyon&zone=radius&rayon=40");
    await waitFor(() => expect(releaseGeocode).not.toBeNull());
    // Lecture des propriétaires (seconde salve) avant la fin du géocodage.
    await waitFor(() => expect(log).toContain("read:public_owner_profiles"));
    expect(log).not.toContain("geocode:end");
    for (const t of ["read:public_closed_sits", "read:owner_gallery", "read:public_pets", "read:public_badge_attributions"]) expect(log).toContain(t);
    releaseGeocode!();
    await firstCard();
  });

  it("rayon : la liste s'affiche sans attendre le département de référence", async () => {
    mount("/annonces?ville=Lyon&zone=radius&rayon=40");
    await waitFor(() => expect(releaseGeocode).not.toBeNull());
    releaseGeocode!();
    await firstCard();
  });

  it("aucune lecture de la table departements par les cartes", async () => {
    deptMode = "now";
    mount("/annonces");
    await firstCard();
    expect(log).not.toContain("read:departements");
  });
});

describe("garde-fous du code (lot perf 2)", () => {
  it("mesure d'impression retenue tant que les compteurs attendent, recherche remplacée ignorée", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("src/components/search/SearchSitter.tsx", "utf8");
    // Lot RCH1 : outOfZoneShown porte déjà !loading et tab === "sits".
    expect(src).toMatch(/const outOfZoneShown = [^\n]*tab === "sits" && !loading/);
    expect(src).toContain("if (!outOfZoneShown || deptCountsPending) return;");
    expect(src).toMatch(/if \(searchGenRef\.current !== gen\) return;\n  setResultCoords/);
    expect(src).toMatch(/const sitBase = tab === "sits" \? takeOrLoadSitBase\(\) : null;[\s\S]{0,400}await geocodeCity\(city\)/);
  });
});
