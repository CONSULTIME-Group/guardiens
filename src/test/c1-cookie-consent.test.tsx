import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";

const scripts = () =>
  Array.from(document.querySelectorAll("script")).map((s) => s.src).filter((s) => /googletagmanager|google-analytics/.test(s));

const consentUpdates = () =>
  ((window as any).dataLayer || [])
    .map((a: any) => Array.from(a))
    .filter((a: any[]) => a[0] === "consent" && a[1] === "update");

const conversionEvents = () =>
  ((window as any).dataLayer || [])
    .map((a: any) => Array.from(a))
    .filter((a: any[]) => a[0] === "event" && a[1] === "conversion" && String(a[2]?.send_to || "").startsWith("AW-18547606637/"));

async function freshModule() {
  const previousListener = (window as any).__guardiensConsentListener;
  if (previousListener) window.removeEventListener("consent-changed", previousListener);
  delete (window as any).__guardiensConsentListener;
  vi.resetModules();
  document.head.querySelectorAll("script").forEach((s) => s.remove());
  delete (window as any).gtag;
  delete (window as any).dataLayer;
  delete (window as any)["ga-disable-G-9JP4VR1RRP"];
  return await import("@/lib/cookieConsent");
}

const setUA = (ua: string) => Object.defineProperty(navigator, "userAgent", { value: ua, configurable: true });

describe("C1, consentement cookies", () => {
  beforeEach(() => {
    localStorage.clear();
    setUA("Mozilla/5.0 (iPhone) Safari");
  });

  it("aucun chargement GA sans choix, Consent Mode à denied en premier", async () => {
    const m = await freshModule();
    m.initConsent();
    expect(scripts()).toHaveLength(0);
    const first = Array.from((window as any).dataLayer[0]);
    expect(first).toEqual(["consent", "default", expect.objectContaining({
      analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    })]);
  });

  it("aucun chargement après refus, un seul chargement après double acceptation", async () => {
    const m = await freshModule();
    m.initConsent();
    m.setStoredConsent("denied", "denied");
    expect(scripts()).toHaveLength(0);
    m.setStoredConsent("granted", "granted");
    expect(scripts()).toHaveLength(1);
  });

  it("un choix complet est respecté, sans bandeau", async () => {
    localStorage.setItem("guardiens_cookie_consent_v1", JSON.stringify({ value: "granted", ads: "granted", timestamp: Date.now() - 10 * 864e5 }));
    const m = await freshModule();
    expect(m.shouldShowBanner()).toBe(false);
    m.initConsent();
    expect(scripts()).toHaveLength(1);
  });

  it("une réponse publicitaire absente redemande le bandeau et laisse ce volet bloqué", async () => {
    localStorage.setItem("guardiens_cookie_consent_v1", JSON.stringify({ value: "granted", timestamp: Date.now() - 10 * 864e5 }));
    const m = await freshModule();
    expect(m.shouldShowBanner()).toBe(true);
    m.initConsent();
    // la mesure d'audience reprend, la mesure publicitaire reste refusée
    expect(scripts()).toHaveLength(1);
    expect(consentUpdates()).toEqual(
      expect.arrayContaining([
        ["consent", "update", { analytics_storage: "granted" }],
        ["consent", "update", { ad_storage: "denied" }],
      ]),
    );
  });

  it("choix mémorisé, puis redemandé après 182 jours", async () => {
    const m = await freshModule();
    expect(m.CONSENT_TTL_DAYS).toBe(182);
    m.setStoredConsent("denied", "denied");
    expect(m.shouldShowBanner()).toBe(false);
    localStorage.setItem("guardiens_cookie_consent_v1", JSON.stringify({ value: "denied", ads: "denied", timestamp: Date.now() - 183 * 864e5 }));
    expect(m.shouldShowBanner()).toBe(true);
  });

  it("la conversion Google Ads part seulement avec l'accord publicitaire, une fois par compte", async () => {
    const m = await freshModule();
    m.initConsent();
    m.setStoredConsent("granted", "denied");
    m.reportSignupConversion("compte-1");
    expect(conversionEvents()).toHaveLength(0);
    m.setStoredConsent("granted", "granted");
    m.reportSignupConversion("compte-2");
    expect(conversionEvents()).toHaveLength(1);
    m.reportSignupConversion("compte-2");
    expect(conversionEvents()).toHaveLength(1);
  });

  it("le retrait supprime _ga et _ga_*", async () => {
    const m = await freshModule();
    document.cookie = "_ga=GA1.1.1; path=/";
    document.cookie = "_ga_9JP4VR1RRP=GS1; path=/";
    document.cookie = "autre=1; path=/";
    m.initConsent();
    m.setStoredConsent("denied", "denied");
    expect(document.cookie).not.toMatch(/_ga/);
    expect(document.cookie).toMatch(/autre=1/);
    expect((window as any)["ga-disable-G-9JP4VR1RRP"]).toBe(true);
  });

  it("initialise la destination Ads avant une conversion confirmée, sans valeur de vente inventée", async () => {
    const m = await freshModule();
    m.setStoredConsent("denied", "granted");
    m.reportSignupConversion("owner-confirmed");
    expect(scripts()).toHaveLength(1);
    const commands = ((window as any).dataLayer || []).map((a: any) => Array.from(a));
    const config = commands.findIndex((a: any[]) => a[0] === "config" && a[1] === "AW-18547606637");
    const conversion = commands.findIndex((a: any[]) => a[0] === "event" && a[1] === "conversion");
    expect(config).toBeGreaterThanOrEqual(0);
    expect(conversion).toBeGreaterThan(config);
    expect(conversionEvents()[0][2]).toEqual({ send_to: "AW-18547606637/ZyrJCOqwr68dEO2ImIxF" });
    expect(commands.some((a: any[]) => a[0] === "config" && a[1] === "G-9JP4VR1RRP")).toBe(false);
  });

  it("ne met pas en attente une conversion refusée pour la rejouer après acceptation", async () => {
    const m = await freshModule();
    m.initConsent();
    m.setStoredConsent("denied", "denied");
    m.reportSignupConversion("blocked-owner");
    m.setStoredConsent("denied", "granted");
    expect(conversionEvents()).toHaveLength(0);
  });

  it("robot et Prerender : ni bandeau ni mesure", async () => {
    for (const ua of ["Mozilla/5.0 (compatible; Googlebot/2.1)", "Mozilla/5.0 Prerender (+https://github.com/prerender/prerender)"]) {
      setUA(ua);
      const m = await freshModule();
      expect(m.shouldShowBanner()).toBe(false);
      m.initConsent();
      expect(scripts()).toHaveLength(0);
    }
  });

  it("bandeau : trois boutons au même niveau, textes exacts, aucune case pré-cochée", async () => {
    await freshModule();
    const { CookieConsentBanner, COOKIE_BANNER_TEXT } = await import("@/components/legal/CookieConsentBanner");
    render(<MemoryRouter><CookieConsentBanner /></MemoryRouter>);
    // Lot COOK1 (12/11/2026) : bandeau compact, le titre n'apparaît qu'une fois « Personnaliser » ouvert.
    expect(screen.queryByText("Un mot sur les cookies")).toBeNull();
    expect(screen.getByText("Google Analytics et mesure de nos publicités, seulement avec votre accord.")).toBeTruthy();
    const actions = screen.getByTestId("cookie-actions").querySelectorAll("button");
    expect(Array.from(actions).map((b) => b.textContent)).toEqual(["Tout accepter", "Tout refuser", "Personnaliser"]);
    const classes = new Set(Array.from(actions).map((b) => b.className));
    expect(classes.size).toBe(1);
    fireEvent.click(screen.getByText("Personnaliser"));
    expect(screen.getByText("Un mot sur les cookies")).toBeTruthy();
    expect(screen.getByRole("switch", { name: /Mesure d'audience/ }).getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("switch", { name: /Mesure des publicités/ }).getAttribute("aria-checked")).toBe("false");
    await act(async () => { fireEvent.click(screen.getByText("Enregistrer mon choix")); });
    const saved = JSON.parse(localStorage.getItem("guardiens_cookie_consent_v1")!);
    expect(saved.value).toBe("denied");
    expect(saved.ads).toBe("denied");
    for (const v of Object.values(COOKIE_BANNER_TEXT)) expect(v).not.toMatch(/[\u2013\u2014]/);
  });

  it("textes de la page /cookies et de l'admin sans tiret long", () => {
    for (const f of ["src/pages/Cookies.tsx", "src/components/legal/CookieConsentBanner.tsx"]) {
      expect(readFileSync(f, "utf8")).not.toMatch(/[\u2013\u2014]/);
    }
    expect(readFileSync("src/pages/admin/AdminLegal.tsx", "utf8")).not.toMatch(/pas de bandeau requis/);
  });
});
