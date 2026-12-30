/** Lot BARRE1 : menu du téléphone au-dessus du bandeau cookies, « Connexion » lisible, clics mesurés. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", async (orig) => ({ ...(await orig<typeof import("@/lib/analytics")>()), trackEvent }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ hasSession: false, authChecked: true, user: null }) }));
vi.mock("@/components/layout/useShellMode", () => ({ useShellMode: () => "public" }));

import PublicHeader, { NAV_DEFS } from "@/components/layout/PublicHeader";

const zOf = (el: Element) => Number(/(?:^|\s)z-\[(\d+)\]/.exec(el.className)?.[1] ?? 0);
const mount = () => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={["/"]}><PublicHeader authedVariant /></MemoryRouter></QueryClientProvider>);
const openMenu = async () => {
  fireEvent.click(screen.getByRole("button", { name: /ouvrir la navigation/ }));
  return screen.findByRole("dialog", undefined, { timeout: 10000 });
};

describe("barre publique (lot BARRE1)", () => {
  beforeEach(() => trackEvent.mockClear());

  it("le menu ouvert et son voile passent au-dessus du bandeau cookies", async () => {
    mount();
    const dialog = await openMenu();
    const banner = readFileSync("src/components/legal/CookieConsentBanner.tsx", "utf8");
    const bannerZ = Math.max(...[...banner.matchAll(/z-\[(\d+)\]/g)].map((m) => Number(m[1])));
    expect(bannerZ).toBeGreaterThan(0);
    expect(zOf(dialog)).toBeGreaterThan(bannerZ);
    const overlay = document.querySelector('[data-state="open"].fixed.inset-0');
    expect(overlay).not.toBeNull();
    expect(zOf(overlay!)).toBeGreaterThan(bannerZ);
    expect(dialog.className).not.toMatch(/(^|\s)z-50(\s|$)/);
  });

  it("« Connexion » ne descend plus sous 14 px", () => {
    mount();
    const login = document.querySelector('header a[href="/login"]');
    expect(login?.className).toContain("text-sm");
    expect(login?.className).not.toContain("text-xs");
  });

  it("chaque lien de la barre laisse une trace, avec la page de départ", () => {
    mount();
    const header = document.querySelector("header")!;
    for (const to of ["/", ...NAV_DEFS.map((n) => n.to), "/login", "/inscription"]) {
      trackEvent.mockClear();
      const link = header.querySelector(`a[href="${to}"]`)!;
      fireEvent.click(link);
      expect(trackEvent, to).toHaveBeenCalledTimes(1);
      expect(trackEvent.mock.calls[0][0]).toBe("public_nav_clicked");
      expect(trackEvent.mock.calls[0][1]).toMatchObject({ transport: "beacon", metadata: { to, place: "barre", member: false } });
    }
  });

  it("le menu du téléphone compte son ouverture et le lien touché, puis se referme", async () => {
    mount();
    const dialog = await openMenu();
    expect(trackEvent).toHaveBeenCalledWith("public_menu_opened", expect.objectContaining({ transport: "beacon" }));
    trackEvent.mockClear();
    fireEvent.click(within(dialog).getByRole("link", { name: /Tarifs/ }));
    expect(trackEvent).toHaveBeenCalledTimes(1);
    expect(trackEvent.mock.calls[0][1]).toMatchObject({ metadata: { to: "/tarifs", place: "menu" } });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
