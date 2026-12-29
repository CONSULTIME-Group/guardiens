/** Lot RGPD6 : opposition à la mesure, campagne email sous accord, politique version 10, envoi Matomo. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";

const insert = vi.hoisted(() => vi.fn(async (_row: unknown) => ({ error: null })));
const consent = vi.hoisted(() => ({ value: null as "granted" | "denied" | null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: null } }) }, from: () => ({ insert }) },
}));
vi.mock("@/lib/cookieConsent", async (orig) => ({ ...(await orig<object>()), getStoredConsent: () => consent.value }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));

import Cookies from "@/pages/Cookies";
import Privacy from "@/pages/Privacy";
import { __resetCampaignForTests, captureUtmFromUrl, getActiveCampaign } from "@/lib/campaignAttribution";
import { MATOMO_ENABLED, buildMatomoHit, isMatomoInForce, trackMatomoPageView } from "@/lib/matomo";
import { isMeasureBlocked, setMeasureOptOut } from "@/lib/measureOptOut";
import { versionInForce } from "@/config/legalVersions";

const KEY = "guardiens.email_campaign";
const EMAIL = "?utm_source=email&utm_campaign=noel";
const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => new Response(""));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-29T10:00:00Z"));
  localStorage.clear();
  consent.value = null;
  __resetCampaignForTests();
  insert.mockClear();
  fetchMock.mockClear();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("VITE_SUPABASE_URL", "https://x.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "k");
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

const page = (P: () => React.JSX.Element, url: string) => render(<MemoryRouter initialEntries={[url]}><P /></MemoryRouter>);

describe("opposition", () => {
  it("l'interrupteur de la page cookies bloque la mesure, puis la rouvre", async () => {
    page(Cookies, "/cookies");
    const bouton = screen.getByRole("switch", { name: "Compter mes visites sur Guardiens" });
    expect(bouton.getAttribute("aria-checked")).toBe("true");
    expect(isMeasureBlocked()).toBe(false);
    fireEvent.click(bouton);
    expect(screen.getByRole("status").textContent).toContain("ne sont plus comptées");
    expect(isMeasureBlocked()).toBe(true);
    await captureUtmFromUrl(EMAIL, "/");
    expect(insert).not.toHaveBeenCalled();
    fireEvent.click(bouton);
    expect(isMeasureBlocked()).toBe(false);
  });
  it("chaque écriture de la mesure passe par ce contrôle", () => {
    const src = readFileSync("src/lib/analytics.ts", "utf8");
    for (const f of ["trackEventBeacon", "trackEvent", "trackEventWithUserId"]) {
      const corps = src.split(new RegExp(`export (?:async )?function ${f}\\(`))[1].split("\nexport ")[0];
      const controle = corps.indexOf("if (isMeasureBlocked()) return");
      expect(controle, f).toBeGreaterThan(-1);
      expect(corps.search(/\.insert\(|void fetch\(/), f).toBeGreaterThan(controle);
    }
  });
});

describe("campagne email", () => {
  it("sans accord : le clic est compté, rien n'est gardé dans le navigateur, l'ancienne trace part", async () => {
    localStorage.setItem(KEY, JSON.stringify({ utm_campaign: "ancienne", capturedAt: Date.now() }));
    await captureUtmFromUrl("", "/");
    expect(localStorage.getItem(KEY)).toBeNull();
    await captureUtmFromUrl(EMAIL, "/");
    expect(insert).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(getActiveCampaign()?.utm_campaign).toBe("noel");
  });
  it("avec accord : gardée 7 jours", async () => {
    consent.value = "granted";
    await captureUtmFromUrl(EMAIL, "/");
    __resetCampaignForTests();
    expect(getActiveCampaign()?.utm_campaign).toBe("noel");
    vi.setSystemTime(new Date("2027-01-06T10:00:00Z"));
    expect(getActiveCampaign()).toBeNull();
    expect(localStorage.getItem(KEY)).toBeNull();
  });
});

describe("Matomo", () => {
  const APRES = new Date("2027-03-01T10:00:00Z");
  it("reste coupé tant que l'abonnement et les réglages ne sont pas confirmés", () => {
    vi.setSystemTime(APRES);
    expect(MATOMO_ENABLED).toBe(false);
    expect(trackMatomoPageView("/")).toBe(false);
  });
  it("même ouvert, attend l'entrée en vigueur de la version 10 et respecte l'opposition", () => {
    expect(isMatomoInForce()).toBe(false);
    expect(trackMatomoPageView("/", true)).toBe(false);
    vi.setSystemTime(APRES);
    expect(trackMatomoPageView("/annonces", true)).toBe(true);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer" });
    setMeasureOptOut(true);
    expect(trackMatomoPageView("/", true)).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("n'envoie ni paramètre, ni jeton, ni identifiant, ni adresse complète du site précédent", () => {
    const hit = new URL(buildMatomoHit({
      pathname: "/messages/10000000-0000-4000-8000-000000000001?token=secret", origin: "https://guardiens.fr",
      referrer: "https://mail.exemple.fr/lire?email=anne@x.fr", rand: "r",
    }));
    expect(hit.searchParams.get("url")).toBe("https://guardiens.fr/messages/id");
    expect(hit.searchParams.get("urlref")).toBe("https://mail.exemple.fr/");
    expect(hit.href).not.toMatch(/secret|anne|10000000/);
    expect(new URL(buildMatomoHit({ pathname: "/", origin: "https://guardiens.fr", referrer: "https://guardiens.fr/a?token=b", rand: "r" })).searchParams.has("urlref")).toBe(false);
  });
});

describe("politique de confidentialité", () => {
  const texte = () => document.body.textContent ?? "";
  const v10 = "Matomo reçoit le chemin de la page";
  it("avant la publication : version 9, la 10 reste hors ligne", () => {
    page(Privacy, "/confidentialite?version=10");
    expect(texte()).toContain("Version 9, dernière mise à jour");
    expect(texte()).not.toContain(v10);
  });
  it("pendant le préavis : version 9 avec l'annonce, version 10 lisible", () => {
    vi.setSystemTime(new Date("2027-01-10T10:00:00Z"));
    page(Privacy, "/confidentialite");
    expect(texte()).not.toContain(v10);
    expect(screen.getByRole("link", { name: "Lire la version 10" }).getAttribute("href")).toBe("/confidentialite?version=10");
    cleanup();
    page(Privacy, "/confidentialite?version=10");
    expect(texte()).toContain(v10);
    expect(texte()).toContain("en vigueur le 3 février 2027");
  });
  it("à la date d'effet : version 10, 30 jours après sa publication", () => {
    vi.setSystemTime(new Date("2027-02-03T10:00:00Z"));
    page(Privacy, "/confidentialite");
    expect(texte()).toContain(v10);
    expect(texte()).toContain("13 mois, puis suppression automatique");
    const v = versionInForce("privacy");
    expect((Date.parse(v.effectiveOn) - Date.parse(v.publishedOn)) / 864e5).toBeGreaterThanOrEqual(30);
    expect(readFileSync("scripts/db/a-appliquer/rgpd6.sql", "utf8")).toContain(`('privacy', '10', '${v.publishedOn}', '${v.effectiveOn}', false)`);
  });
});
