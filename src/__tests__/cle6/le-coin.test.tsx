/**
 * Lot CLE6 (09/12/2026) : le coin d'un guide et la saison. Textes, seuils,
 * bloc du guide et de la page ville, carte du tableau de bord, migration 0221
 * et branchements (copie Prerender, contrat de production).
 */
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const keys = vi.hoisted(() => ({ enabled: true }));
vi.mock("@/hooks/useKeysGrades", () => ({ useKeysEnabled: () => ({ enabled: keys.enabled, loading: false, preview: false }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import CoinCarnet from "@/components/keys/CoinCarnet";
import {
  coinDateLine,
  coinFigures,
  coinSentence,
  coinShown,
  myCoinLine,
  seasonCircles,
  seasonName,
  seasonPostmark,
  seasonTitle,
  seasonWhisper,
  type CoinStats,
} from "@/lib/keysCoin";

const read = (p: string) => readFileSync(p, "utf8");

const lyon: CoinStats = {
  guide_slug: "lyon", city: "Lyon", region: "auvergne_rhone_alpes", window_from: "2026-09-10", window_to: "2026-12-09",
  gardes: 2, coups_de_main: 2, sorties: 0, balades: 0, questions: 0, nouveaux: 36, gestes: 4,
  season_start: "2026-12-01", season_target: 6, season_done: 0, season_reached: false,
};

describe("textes du coin", () => {
  it("dates, saison et cachet", () => {
    expect(coinDateLine("2026-09-10", "2026-12-09")).toBe("du 10 septembre au 9 décembre 2026");
    expect(coinDateLine("2026-11-01", "2027-01-30")).toBe("du 1er novembre 2026 au 30 janvier 2027");
    expect(seasonName("2026-12-01")).toBe("hiver 2026-2027");
    expect(seasonName("2027-03-01")).toBe("printemps 2027");
    expect(seasonPostmark("2026-12-01")).toBe("HIVER 26-27");
    expect(seasonPostmark("2027-06-01")).toBe("ÉTÉ 27");
  });

  it("chiffres sans les zéros, accordés, et phrase datée pour les robots", () => {
    expect(coinFigures(lyon).map((f) => `${f.n} ${f.label}`)).toEqual(["2 gardes", "2 coups de main", "36 nouveaux membres"]);
    expect(coinFigures({ ...lyon, gardes: 1, coups_de_main: 0, nouveaux: 1 }).map((f) => f.label)).toEqual(["garde", "nouveau membre"]);
    expect(coinSentence(lyon)).toBe("Du 10 septembre au 9 décembre 2026, à 15 km de Lyon : 2 gardes, 2 coups de main et 36 nouveaux membres.");
  });

  it("seuil de 3 gestes, cercles jusqu'à 12", () => {
    expect(coinShown(lyon)).toBe(true);
    expect(coinShown({ ...lyon, gestes: 2 })).toBe(false);
    expect(coinShown(null)).toBe(false);
    expect(seasonCircles(6, 2)).toEqual({ total: 6, filled: 2 });
    expect(seasonCircles(6, 9)).toEqual({ total: 6, filled: 6 });
    expect(seasonCircles(13, 2)).toBeNull();
  });

  it("parle de gestes, sans tampon", () => {
    expect(seasonTitle(lyon)).toBe("Objectif de l'hiver : 6 gestes à plusieurs");
    expect(seasonWhisper(lyon)).toBe("Le premier geste de l'hiver attend quelqu'un.");
    expect(seasonWhisper({ ...lyon, season_done: 5 })).toBe("Encore 1 geste pour boucler l'hiver.");
    expect(seasonWhisper({ ...lyon, season_start: "2027-03-01", season_done: 2 })).toBe("Encore 4 gestes pour boucler le printemps.");
    expect(seasonWhisper({ ...lyon, season_done: 6, season_reached: true })).toBe("Le coin de Lyon a fait son hiver.");
    const all = read("src/lib/keysCoin.ts") + read("src/components/keys/CoinCarnet.tsx") + read("src/components/keys/KeysCoinCard.tsx");
    const visible = all.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    expect(visible).not.toMatch(/tampon/i);
    expect(all).not.toMatch(/[—–]/);
    expect(visible).not.toMatch(/voisin/i);
  });

  it("phrase du membre au tableau de bord", () => {
    const base = { guide_slug: "lyon", city: "Lyon", region: "auvergne_rhone_alpes", season_start: "2026-12-01", season_target: 6, season_done: 2, season_reached: false };
    expect(myCoinLine({ ...base, mine: 0, season_stamp: false })).toBeNull();
    expect(myCoinLine({ ...base, mine: 1, season_stamp: false })).toBe("Un de ces gestes est le vôtre.");
    expect(myCoinLine({ ...base, mine: 2, season_stamp: false })).toBe("2 de ces gestes sont les vôtres.");
    expect(myCoinLine({ ...base, mine: 2, season_stamp: true })).toBe("+20 points et le timbre « Lyon, hiver 2026-2027 » sont à vous.");
  });
});

describe("bloc du coin", () => {
  beforeEach(() => { keys.enabled = true; });
  const show = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

  it("guide : timbre, chiffres, dates, saison et boutons drapeau ouvert", () => {
    show(<CoinCarnet stats={lyon} guideSlug="lyon" city="Lyon" variant="guide" />);
    expect(screen.getByRole("heading", { name: "Le coin de Lyon" })).toBeTruthy();
    expect(screen.getByTestId("coin-figures").textContent).toContain("36nouveaux membres");
    expect(screen.getByText("Sur Guardiens, du 10 septembre au 9 décembre 2026, à moins de 15 km")).toBeTruthy();
    expect(screen.getByRole("img", { name: "0 geste sur 6" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Partager une balade" }).getAttribute("href")).toBe("/balades/partager?ville=lyon");
    expect(screen.getByRole("link", { name: "ou proposer une sortie" }).getAttribute("href")).toBe("/sorties/proposer");
  });

  it("drapeau fermé : chiffres visibles de tous, saison et boutons rangés", () => {
    keys.enabled = false;
    show(<CoinCarnet stats={lyon} guideSlug="lyon" city="Lyon" variant="guide" />);
    expect(screen.getByTestId("coin-figures")).toBeTruthy();
    expect(screen.queryByTestId("coin-season")).toBeNull();
    expect(screen.queryByRole("link", { name: "Partager une balade" })).toBeNull();
  });

  it("coin calme : invitation dans le guide, rien sur la page ville", () => {
    const calm = { ...lyon, city: "Colmar", guide_slug: "colmar", region: "grand_est", gestes: 1 };
    const { unmount } = show(<CoinCarnet stats={calm} guideSlug="colmar" city="Colmar" variant="guide" />);
    expect(screen.getByRole("heading", { name: "Le coin de Colmar attend son premier geste" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Partager une balade" }).getAttribute("href")).toBe("/balades/partager?ville=colmar");
    unmount();
    const { container } = show(<CoinCarnet stats={calm} guideSlug="colmar" city="Colmar" variant="city" />);
    expect(container.textContent).toBe("");
  });

  it("page ville : bouton de publication d'annonce", () => {
    keys.enabled = false;
    show(<CoinCarnet stats={lyon} guideSlug="lyon" city="Lyon" variant="city" />);
    expect(decodeURIComponent(screen.getByRole("link", { name: "Publier une annonce à Lyon" }).getAttribute("href") ?? "")).toContain("/sits/create?via=ville");
  });
});

describe("branchements", () => {
  it("le guide et la page ville attendent le coin avant de se dire prêts", () => {
    const guide = read("src/pages/GuideDetail.tsx");
    expect(guide).toContain("!coinPending(guide.slug, guideCoin)");
    expect(guide).toMatch(/<CoinCarnet[^>]*variant="guide"/);
    // Lot GUIDE2 : les balades des membres passent devant la vie du coin.
    expect(guide.indexOf("<GuideWalksBlock")).toBeLessThan(guide.indexOf("<CoinCarnet"));
    expect(guide).toContain("hideInvite={coinHasShare}");
    expect(guide).toContain("(!coinShown(guideCoin.data) || keysOpen)");
    const city = read("src/pages/CityPage.tsx");
    expect(city).toContain("coinPending(cityGuide?.slug, cityCoin)");
    expect(city).toMatch(/<CoinCarnet[^>]*variant="city"/);
    // Lot CLE6c : les deux gabarits de la page ville (statique et base) portent le coin et les balades.
    expect(city.match(/<CoinCarnet /g)).toHaveLength(4);
    expect(city.match(/<NearbyWalksBlock /g)).toHaveLength(4);
    // Lot CLE6d : pages pilotes (CityPilotV2Body) par localBlocks.
    expect(city.match(/localBlocks=\{cityGuide/g)).toHaveLength(2);
    expect(read("src/components/city/CityPilotV2Body.tsx")).toContain("{localBlocks && <div");
  });

  it("coin dans Mes récompenses (lot CLE9 : carte « Le coin de … » du temps « Gagner des points »)", () => {
    expect(read("src/pages/Recompenses.tsx")).toContain("<PointsSection />");
    expect(read("src/components/keys/Rewards.tsx")).toContain("useMyCoin()");
    expect(read("src/pages/Recompenses.tsx")).toContain("<SeasonStampsSection />");
  });

  it("migration 0221 : 15 km, 90 jours, objectif, garde-fous, droits, tâche de nuit", () => {
    const m = read("drizzle/migrations/0221_cle6_le_coin.sql");
    expect(m).toContain("cle6_le_coin");
    expect(m).toContain("<= 15");
    expect(m).toContain("- 90");
    expect(m).toContain("greatest(3, r.before_season + 2)");
    expect(m).toContain("m.created_at <= now() - interval '7 days'");
    expect(m).toContain("NOT public.keys_is_excluded(e.user_id)");
    expect(m).toContain("REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_coin_stats FROM anon, authenticated;");
    expect(m).toContain("REVOKE ALL ON FUNCTION public.keys_coin_refresh() FROM PUBLIC, anon, authenticated;");
    expect(m).toContain("'keys-coin-daily'");
    for (const line of m.split("\n").filter((l) => /^\s*UPDATE public\./.test(l))) expect(line).toContain("WHERE");
    const fix = read("drizzle/migrations/0222_cle6b_region_du_coin.sql");
    expect(fix).toContain("public.keys_region(public.keys_dept_from_postal(g.postal_code))");
    expect(fix).toContain("UPDATE public.keys_coin_stats SET region = region WHERE true;");
    const contracts = read("scripts/db/production-contracts.json");
    expect(contracts).toContain("0222_cle6b_region_du_coin.sql");
    expect(contracts).toContain("0221_cle6_le_coin.sql");
  });
});
