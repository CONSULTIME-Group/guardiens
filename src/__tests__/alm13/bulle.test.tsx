/** Lot ALM13 : tirage de l'accueil, bulle d'Alma et ce qu'elle montre une fois dépliée. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const st = vi.hoisted(() => ({ flag: true, events: [] as Array<[string, any]> }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: st.flag, loading: false, appliesSince: null }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o?: any) => { st.events.push([t, o?.metadata]); return Promise.resolve(); } }));

import AlmaBulle, { BUBBLE_IDEAS } from "@/components/visitor/AlmaBulle";
import { BUBBLE_SERVICES } from "@/components/visitor/AlmaBullePanneau";
import { HOME_VARIANT_KEY, drawHomeVariant, storedHomeVariant } from "@/lib/homeVariant";
import { setStoredConsent } from "@/lib/cookieConsent";

const show = (path = "/") => { window.history.replaceState({}, "", path); return render(<MemoryRouter><AlmaBulle /></MemoryRouter>); };

beforeEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); st.flag = true; st.events.length = 0; setStoredConsent("denied", "denied"); });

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
  it("se déplie sur les services, par leur nom et sans photo", async () => {
    show("/?alma=1");
    const pill = screen.getByTestId("alma-bulle");
    expect(pill.textContent).toContain("Vous cherchez quelqu'un pour");
    fireEvent.click(pill);
    const panel = await screen.findByTestId("alma-bulle-panneau");
    expect(BUBBLE_SERVICES.map((s) => s.label)).toEqual(["garder ma maison", "un coup de main", "une sortie à plusieurs", "un chantier participatif"]);
    for (const s of BUBBLE_SERVICES) expect(screen.getByRole("link", { name: s.label }).getAttribute("href")).toBe(`/inscription?redirect=${encodeURIComponent(s.to)}`);
    expect(panel.querySelector("img")).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "un coup de main" }));
    expect(st.events.map((e) => e[0])).toEqual(["alma_bubble_shown", "alma_bubble_opened", "alma_bubble_clicked"]);
  });
  it("chaque fin de phrase est courte et sans double sens", () => {
    for (const i of BUBBLE_IDEAS) { expect(i.length).toBeLessThanOrEqual(22); expect(i).not.toMatch(/quelqu'un|rencontr|voisin|^une sortie$/); }
  });
});
