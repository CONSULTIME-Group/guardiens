/**
 * Lot ERRFIX du 27/12/2026 : React #418 sur la fiche d'un gardien, au téléphone, pour un membre
 * dont le navigateur a mémorisé l'espace propriétaire. Le serveur rend la fiche d'un visiteur ;
 * le premier rendu du navigateur doit être le même, puis le bloc de contact arrive.
 */
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  value: { user: null as null, hasSession: false, activeRole: "sitter" },
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: (() => {
    const done = () => Promise.resolve({ data: null, error: null, count: 0 });
    const chain: any = new Proxy(
      {},
      {
        get: (_t, key) => {
          if (key === "then") return (ok: any, ko: any) => done().then(ok, ko);
          if (key === "maybeSingle" || key === "single") return done;
          return () => chain;
        },
      },
    );
    return { from: () => chain, rpc: done };
  })(),
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth.value }));
vi.mock("@/hooks/useViewerSitterForAffinity", () => ({ useViewerSitterForAffinity: () => ({ sitter: null }) }));
vi.mock("@/hooks/useProfileReputation", () => ({ useProfileReputation: () => ({ data: null }), useUserBadges: () => ({ data: [] }) }));
vi.mock("@/hooks/useHeroWeights", () => ({ useHeroWeights: () => ({ animals: 40, home: 20, mutual_aid: 20, village: 20 }) }));
vi.mock("@/hooks/useCommunityPulse", () => ({ useCommunityPulse: () => ({ data: null }) }));
vi.mock("@/hooks/useAlmaCulturalFact", () => ({ useAlmaCulturalFact: () => undefined }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));

import PublicSitterProfile from "@/pages/PublicSitterProfile";

const ID = "11111111-1111-4111-8111-111111111111";
const bundle = {
  id: ID,
  profile: { id: ID, role: "sitter", first_name: "Alice", bio: "Une présentation assez longue pour la fiche.", identity_verified: true },
  sitterProfile: { user_id: ID, is_available: true, animal_types: ["cat"] },
  ownerProfile: null,
  gallery: [],
  galleryCount: 0,
  emergencyActive: false,
  hasActiveSubscription: false,
  targetOwnerAffinity: null,
  targetPets: [],
  missionCount: 0,
  externalExperiences: [],
  reviews: [],
  reviewCount: 0,
  avgRating: 0,
  badgesBySitId: {},
};

function page() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(["public-sitter-profile-ssr", ID], bundle);
  // Le serveur lit aussi l'interrupteur de la nouvelle page (lot FP2) avant de rendre.
  client.setQueryData(["feature-flag", "fiche_v2"], { enabled: false, appliesSince: null });
  return (
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[`/gardiens/${ID}`]}>
        <Routes>
          <Route path="/gardiens/:id" element={<PublicSitterProfile />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete (window as { __GUARDIENS_SSR__?: unknown }).__GUARDIENS_SSR__;
  document.documentElement.removeAttribute("data-look");
  document.body.innerHTML = "";
});

describe("fiche gardien : l'espace mémorisé ne change pas le premier rendu", () => {
  it.each([
    ["au téléphone", true],
    ["sur ordinateur", false],
  ])("%s, membre côté propriétaire", async (_label, mobile) => {
    (window as { __GUARDIENS_SSR__?: unknown }).__GUARDIENS_SSR__ = { mobile };
    document.documentElement.setAttribute("data-look", "pinceau");

    auth.value = { user: null, hasSession: false, activeRole: "sitter" };
    const host = document.createElement("div");
    host.innerHTML = renderToString(page());
    expect(host.textContent).toContain("Alice");
    document.body.append(host);

    auth.value = { user: null, hasSession: true, activeRole: "owner" };
    const onRecoverableError = vi.fn();
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => { root = hydrateRoot(host, page(), { onRecoverableError }); });
    expect(onRecoverableError).not.toHaveBeenCalled();
    await act(async () => { root.unmount(); });
  });
});
