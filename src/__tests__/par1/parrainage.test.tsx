/** Lot PAR1 (29/12/2026) : le lien d'invitation tient jusqu'au compte, la page dit les vrais points. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const { rpc, auth } = vi.hoisted(() => ({ rpc: vi.fn(), auth: { user: { id: "u1" } as { id: string } | null, loading: false } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/seo/PageBreadcrumb", () => ({ default: () => null }));
vi.mock("@/lib/router-compat", () => ({ Link: ({ to, children, ...p }: { to: string; children: React.ReactNode }) => <a href={to} {...p}>{children}</a> }));

import Parrainage from "@/pages/Parrainage";
import { linkPendingReferral, readReferralCode, REFERRAL_KEY } from "@/lib/referral";

const show = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Parrainage /></QueryClientProvider>);

beforeEach(() => { rpc.mockReset(); sessionStorage.clear(); auth.user = { id: "u1" }; });

describe("PAR1, le code jusqu'au compte", () => {
  it("retour de Google : rattaché puis oublié ; une panne garde le code", async () => {
    sessionStorage.setItem(REFERRAL_KEY, "ABCD1234");
    rpc.mockResolvedValueOnce({ data: null, error: { message: "réseau" } });
    await linkPendingReferral();
    expect(readReferralCode()).toBe("abcd1234");
    rpc.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await linkPendingReferral();
    expect(rpc).toHaveBeenLastCalledWith("link_referral", { p_code: "abcd1234" });
    expect(readReferralCode()).toBeNull();
    await linkPendingReferral();
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it("écarte un code illisible", () => {
    sessionStorage.setItem(REFERRAL_KEY, "<script>");
    expect(readReferralCode()).toBeNull();
  });
  it("l'inscription par email transmet le code, le retour de Google le relit", () => {
    const ctx = readFileSync("src/contexts/AuthContext.tsx", "utf8");
    expect(ctx).toContain("referral_code: referralCode");
    expect(ctx).toContain("void linkPendingReferral()");
    expect(readFileSync("src/pages/Register.tsx", "utf8")).not.toContain('"link_referral"');
  });
});

describe("PAR1, la page Parrainage", () => {
  it("montre le lien, les points et chaque filleul", async () => {
    rpc.mockResolvedValue({ data: { code: "abcd1234", referrals: [{ first_name: "claire", step: "profil", points: 10 }, { first_name: null, step: "inscrit", points: 0 }] }, error: null });
    show();
    expect(await screen.findByText("https://guardiens.fr/inscription?ref=abcd1234")).toBeTruthy();
    expect(screen.getByText("Claire")).toBeTruthy();
    expect(screen.getByText("Nouveau membre")).toBeTruthy();
    expect(screen.getAllByText("+10 points")).toHaveLength(2);
    expect(screen.getByText("+25 points")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Ambassadeur|palier|—|–/);
  });
  it("une panne se dit et se relance", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "x" } });
    show();
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Vos filleuls")).toBeNull();
  });
  it("un visiteur est invité à se connecter et revient ici", () => {
    auth.user = null;
    show();
    expect(screen.getByRole("link", { name: "Me connecter" }).getAttribute("href")).toBe("/login?redirect=/parrainage");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("les points affichés sont ceux de la migration", () => {
    const sql = readFileSync("drizzle/migrations/0283_par1_parrainage.sql", "utf8");
    expect(sql).toMatch(/'parrainage_profil', 'communaute', '[^']+', 10, NULL, NULL, 5, 'year'/);
  });
});
