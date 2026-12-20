/** Lot SSR-D (20/12/2026) : liste des annonces, vitrine de l'accueil et données structurées dans le HTML du serveur. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fetchListingsSeed, handOverListingsSeed } from "@/lib/listingsSeed";
import { PREFETCH_MAX_IDS } from "../../../scripts/vite-plugin-listings-prefetch.mjs";

const read = (p: string) => readFileSync(p, "utf8");
const json = (rows: unknown, ok = true) => ({ ok, json: async () => rows }) as Response;

afterEach(() => {
  const w = window as unknown as Record<string, unknown>;
  delete w.__GUARDIENS_LISTINGS__;
  delete w.__guardiensSeedHandedOver;
});

describe("lecture des annonces par le serveur", () => {
  it("deux vagues, mêmes tables que la lecture anticipée, résultat à la forme attendue par la recherche", async () => {
    const calls: string[] = [];
    const fetchImpl = vi.fn(async (url: string) => {
      const path = url.split("/rest/v1/")[1];
      calls.push(path.split("?")[0]);
      if (path.startsWith("public_open_sits")) return json([{ id: "s1", user_id: "u1", property_id: "p1" }]);
      if (path.startsWith("public_closed_sits")) return json([{ id: "s2", user_id: "u2" }]);
      return json([]);
    }) as unknown as typeof fetch;
    const seed = await fetchListingsSeed(fetchImpl);
    expect(seed).not.toBeNull();
    expect(Object.keys(seed!).sort()).toEqual(["badges", "closed", "gallery", "open", "ownerProfs", "owners", "pets", "reviews"]);
    expect(calls.slice(0, 2).sort()).toEqual(["public_closed_sits", "public_open_sits"]);
    expect(calls.slice(2).sort()).toEqual(["owner_gallery", "public_badge_attributions", "public_owner_profiles", "public_pets", "public_profiles", "reviews"]);
    const owners = (fetchImpl as unknown as { mock: { calls: [string][] } }).mock.calls.map((c) => c[0]).find((u) => u.includes("public_profiles"))!;
    expect(owners).toContain("id=in.(u1,u2)");
  });

  it("lecture en échec, ou trop de propriétaires : null, la recherche lit comme avant", async () => {
    expect(await fetchListingsSeed((async () => json([], false)) as unknown as typeof fetch)).toBeNull();
    const many = Array.from({ length: PREFETCH_MAX_IDS + 1 }, (_, i) => ({ id: `s${i}`, user_id: `u${i}`, property_id: null }));
    const fetchImpl = (async (url: string) => json(url.includes("public_open_sits") ? many : [])) as unknown as typeof fetch;
    expect(await fetchListingsSeed(fetchImpl)).toBeNull();
  });

  it("remise à la recherche : une fois, avec l'heure de lecture du serveur, sans écraser une lecture déjà posée", () => {
    const seed = { open: [], closed: [], owners: [], gallery: [], pets: [], reviews: [], badges: [], ownerProfs: [] };
    const w = window as unknown as { __GUARDIENS_LISTINGS__?: { at: number } };
    handOverListingsSeed(null, 1);
    expect(w.__GUARDIENS_LISTINGS__).toBeUndefined();
    handOverListingsSeed(seed, 1234);
    expect(w.__GUARDIENS_LISTINGS__?.at).toBe(1234);
    w.__GUARDIENS_LISTINGS__ = undefined;
    handOverListingsSeed(seed, 9999);
    expect(w.__GUARDIENS_LISTINGS__).toBeUndefined();
  });

  it("le navigateur ne lance jamais cette lecture", () => {
    expect(read("src/lib/listingsSeed.ts")).toContain('enabled: typeof window === "undefined"');
  });
});

describe("recherche : en attente avant la première recherche, jamais vide", () => {
  const src = read("src/components/search/SearchSitter.tsx");
  it("l'attente couvre l'état d'avant la première recherche", () => {
    expect(src).toContain("const loading = searching || !firstSearchSettled;");
  });
  it("les cartes du serveur tiennent la place des formes d'attente, onglet des annonces seulement", () => {
    expect(src).toContain('loading && !refreshing && !firstSearchSettled && seedCardsHtml && tab === "sits"');
    expect(src).toContain('data-testid="search-seed-cards"');
  });
});

describe("page des annonces", () => {
  const src = read("src/pages/PublicListings.tsx");
  it("cartes, compteurs et ItemList partent des annonces du serveur tant que la recherche n'a pas rendu les siennes", () => {
    expect(src).toContain("const { seed, readAt } = useListingsSeed();");
    expect(src).toContain('const shownAll = listState?.status === "ready" ? listState.items : seedPending ? seedItems : [];');
    expect(src).toContain("seedCardsHtml={seedCardsHtml}");
    expect(src).toContain("bootCounts?.openCount ?? seedModel?.openCount ?? 0");
  });
  it("le tri de richesse de l'ItemList est une lecture que le serveur exécute", () => {
    expect(src).toContain('queryKey: ["annonces-rich", shownIdsKey]');
    expect(src).not.toContain("setRich(");
  });
});

describe("accueil et données structurées", () => {
  it("la vitrine lit sorties et coups de main par useQuery", () => {
    const src = read("src/components/landing/LiveListingsStrip.tsx");
    expect(src).toContain('queryKey: ["home-next-outing"]');
    expect(src).toContain('queryKey: ["home-open-needs"]');
    expect(src).not.toContain("useEffect");
  });
  it("PageMeta neutralise les blocs du serveur avant d'écrire les siens", () => {
    const src = read("src/components/PageMeta.tsx");
    expect(src).toContain(`'script[type="application/ld+json"]:not([data-dom-owned])'`);
    expect(src).toContain("__GUARDIENS_SSR__?.head?.meta?.jsonLd");
  });
});

describe("lot SSR-E : fiche d'un coup de main lue par le serveur", () => {
  it("classement des coups de main proches : proches d'abord, distance absente en null (JSON)", async () => {
    const { rankRelatedMissions } = await import("@/lib/needVisitorBundle");
    const here = { latitude: 45.75, longitude: 4.85 };
    const pool = [
      { id: "loin", latitude: 48.85, longitude: 2.35 },
      { id: "sans-point", latitude: null, longitude: null },
      { id: "proche", latitude: 45.76, longitude: 4.86 },
    ];
    const ranked = rankRelatedMissions(here, pool);
    expect(ranked.map((r) => r.id)).toEqual(["proche"]);
    const far = rankRelatedMissions(here, pool.filter((r) => r.id !== "proche"));
    expect(far.map((r) => r.id)).toEqual(["loin", "sans-point"]);
    expect(far[1].__distance_km).toBeNull();
    expect(JSON.parse(JSON.stringify(far))[1].__distance_km).toBeNull();
  });
  it("la page part de la lecture du serveur et ne la refait pas pour un visiteur", () => {
    const page = read("src/pages/SmallMissionDetail.tsx");
    expect(page).toContain("const seed = useNeedVisitorSeed(id);");
    expect(page).toContain("const [loading, setLoading] = useState(!seed);");
    expect(page).toContain("if (!user && id && seedSkip.current === id) { seedSkip.current = \"\"; return; }");
    const lib = read("src/lib/needVisitorBundle.ts");
    expect(lib).toContain('enabled: typeof window === "undefined" && !!id && !id.startsWith("demo-")');
    expect(lib).toContain('.from("public_small_missions")');
  });
});

describe("lot SSR-F : facette entraide du profil dans le HTML du serveur", () => {
  it("la ligne « ce que je propose » est une lecture que le serveur exécute", () => {
    const page = read("src/pages/PublicSitterProfile.tsx");
    expect(page).toContain('queryKey: ["public-helper-line", id ?? ""]');
    expect(page).not.toContain("setHelpsWith(");
  });
});
