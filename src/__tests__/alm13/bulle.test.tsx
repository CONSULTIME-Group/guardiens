/** Lot ALM13 : tirage de l'accueil, bulle d'Alma et ce qu'elle montre une fois dépliée. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const st = vi.hoisted(() => ({ flag: true, events: [] as Array<[string, any]>, sits: [] as any[] }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: st.flag, loading: false, appliesSince: null }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o?: any) => { st.events.push([t, o?.metadata]); return Promise.resolve(); } }));
vi.mock("@/hooks/useRecentPublishedSits", () => ({ useRecentPublishedSits: () => ({ data: st.sits }) }));

import AlmaBulle, { bubbleIdeas } from "@/components/visitor/AlmaBulle";
import { bubbleHouses, bubbleTiles } from "@/components/visitor/AlmaBullePanneau";
import { HOME_VARIANT_KEY, drawHomeVariant, storedHomeVariant } from "@/lib/homeVariant";
import { setStoredConsent } from "@/lib/cookieConsent";

const sit = (id: string, over: object = {}) => ({ id, slug: `m-${id}`, title: "t", city: "MIREPOIX", country: "FR", departement_code: "09", start_date: "2027-01-01", end_date: "2027-01-31", user_id: `u${id}`, cover_photo_url: "https://x.test/a.jpg", cover_score: 50, ...over });
const show = (path = "/") => { window.history.replaceState({}, "", path); return render(<MemoryRouter><AlmaBulle /></MemoryRouter>); };

beforeEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); st.flag = true; st.events.length = 0; st.sits = [sit("1"), sit("2"), sit("3")]; setStoredConsent("denied", "denied"); });

describe("ALM13 : un visiteur sur deux", () => {
  it("moitié-moitié, puis toujours la même version, et l'adresse ne touche pas au tirage", () => {
    expect(drawHomeVariant("", () => 0.49)).toBe("bulle");
    expect(drawHomeVariant("", () => 0.99)).toBe("bulle");
    localStorage.clear();
    expect(drawHomeVariant("", () => 0.5)).toBe("avant");
    expect(drawHomeVariant("?alma=1", () => 0.9)).toBe("bulle");
    expect(storedHomeVariant()).toBe("avant");
  });
  it("version « avant » : aucune bulle, la visite est comptée", () => {
    localStorage.setItem(HOME_VARIANT_KEY, "avant");
    show();
    expect(screen.queryByTestId("alma-bulle")).toBeNull();
    expect(st.events).toEqual([["home_variant_seen", { variant: "avant" }]]);
  });
  it("attend la réponse aux cookies, et suit le réglage", () => {
    localStorage.clear();
    localStorage.setItem(HOME_VARIANT_KEY, "bulle");
    show();
    expect(screen.queryByTestId("alma-bulle")).toBeNull();
    cleanup();
    setStoredConsent("denied", "denied");
    st.flag = false;
    show();
    expect(screen.queryByTestId("alma-bulle")).toBeNull();
  });
});

describe("ALM13 : la bulle", () => {
  it("se déplie sur quatre idées et trois vraies maisons", async () => {
    show("/?alma=1");
    const pill = screen.getByTestId("alma-bulle");
    expect(pill.textContent).toContain("Vous cherchez quelqu'un pour");
    fireEvent.click(pill);
    expect(await screen.findByText("Vous cherchez quelqu'un pour…")).toBeTruthy();
    for (const t of bubbleTiles(true).concat(bubbleTiles(false))) {
      const link = screen.queryByText(t.label)?.closest("a");
      if (link) expect(link.getAttribute("href")).toBe(`/inscription?redirect=${encodeURIComponent(t.to)}`);
    }
    expect(screen.getByText("garder la maison")).toBeTruthy();
    expect(screen.getByTestId("bulle-maisons").querySelectorAll("li")).toHaveLength(3);
    fireEvent.click(screen.getByText("un chantier à plusieurs"));
    expect(st.events.map((e) => e[0])).toEqual(["alma_bubble_shown", "alma_bubble_opened", "alma_bubble_clicked"]);
  });
  it("trop peu de maisons : la partie disparaît", async () => {
    st.sits = [sit("1"), sit("2", { user_id: "u1" }), sit("3", { city: null }), sit("4", { cover_photo_url: null })];
    expect(bubbleHouses(st.sits as any)).toHaveLength(1);
    show("/?alma=1");
    fireEvent.click(screen.getByTestId("alma-bulle"));
    await screen.findByText("Vous cherchez quelqu'un pour…");
    expect(screen.queryByTestId("bulle-maisons")).toBeNull();
  });
  it("les plus belles maisons d'abord", () => {
    expect(bubbleHouses([sit("1"), sit("2", { cover_score: 90 }), sit("3", { cover_score: 70 })] as any).map((s) => s.id)).toEqual(["2", "3", "1"]);
  });
  it("chaque idée dit une chose à faire, et tient sur la ligne", () => {
    for (const i of [...bubbleIdeas(true), ...bubbleIdeas(false)]) { expect(i.length).toBeLessThanOrEqual(21); expect(i).not.toMatch(/quelqu'un|rencontr|voisin/); }
  });
});
