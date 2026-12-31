/** Lot OUT1 : la page Outils, l'état réel de chaque ligne, la recherche, la file des compétences proposées. */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const { rpcSpy } = vi.hoisted(() => ({ rpcSpy: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (...a: unknown[]) => rpcSpy(...a), from: vi.fn() } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "a" }, logout: vi.fn() }) }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: true, loading: false }) }));
vi.mock("@/components/seo/Head", () => ({ default: () => null }));

import AdminTools from "@/pages/admin/AdminTools";
import { navItemActive } from "@/components/admin/AdminSidebar";
import { resolveAdminTitle } from "@/components/admin/AdminLayout";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { lineWaiting, normalizeToolsSummary, searchTools, sinceMonth, TOOL_GROUPS, toolsHeadline } from "@/lib/admin/toolsCatalog";

const RAW = {
  waiting: { reports: 0, skills: 2, guideRequests: 1 }, reports_done: 3, verified: 161, reviews: 11, experiences: 26, skills: 40, deletions_done: 46,
  paused_campaigns: 6, paused_since: "2026-07-12T16:32:53Z", journeys: 407, blocked_emails: 135, emails: { sent: 2836, failed: 1 },
  guides: 146, articles: 104, cities: 172, departments: 103, breeds: 85, associations: 33, faq: 30, talks: { started: 202, answered: 93 },
};
const show = (node: React.ReactNode, at = "/admin/outils") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[at]}>{node}</MemoryRouter></QueryClientProvider>,
);
beforeEach(() => { rpcSpy.mockReset(); });

describe("état des outils", () => {
  const x = normalizeToolsSummary(RAW);
  const line = (label: string) => TOOL_GROUPS.flatMap((g) => g.lines).find((l) => l.links[0].label === label)!;

  it("dit ce qui attend, puis le reste", () => {
    expect(toolsHeadline(x)).toEqual({ lead: "3 choses attendent :", detail: "2 compétences proposées et 1 guide demandé. Le reste tourne seul, et ce qui devient urgent arrive dans la Vue d'ensemble." });
    expect(toolsHeadline(normalizeToolsSummary({ waiting: { reports: 1 } })).lead).toBe("1 chose attend :");
    expect(toolsHeadline(normalizeToolsSummary(null)).lead).toBe("Rien n'attend ici.");
    expect(lineWaiting(line("Contrôles des membres"), x)).toBe("2 compétences proposées");
    expect(lineWaiting(line("Contrôles des membres"), normalizeToolsSummary({ waiting: { reviewsModeration: 1, reviewDisputes: 2 } }))).toBe("1 avis à relire, 2 contestations à trancher");
  });

  it("accords, mois et parts", () => {
    // Horloge fixée : l'année ne s'écrit que si elle diffère de l'année en cours.
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-23T10:00:00Z") });
    try {
      expect(line("Préparer un envoi").state(x)).toBe("6 campagnes en pause depuis juillet");
    } finally {
      vi.useRealTimers();
    }
    expect(sinceMonth("2025-07-12T10:00:00Z", new Date("2026-12-23T10:00:00Z"))).toBe("depuis juillet 2025");
    expect(line("Messagerie").state(x)).toBe("46 % avec réponse, sur 30 jours");
    expect(TOOL_GROUPS[1].intro!(x)).toMatch(/^2\s836 envoyés en 7 jours, 1 échec$/);
    expect(line("Contrôles des membres").state(normalizeToolsSummary(null))).toBe("tout est à jour");
  });

  it("recherche sans accents, au pluriel, et pages rares", () => {
    const names = (q: string) => searchTools(q).groups.flatMap((g) => g.lines).map((l) => l.links[0].label);
    expect(names("campagne")).toEqual(["Emails", "Préparer un envoi"]);
    expect(names("departement")).toEqual(["Contenus"]);
    expect(searchTools("departement").rare.map((r) => r.to)).toEqual(["/admin/departments"]);
    expect(names("identité")).toEqual(["Contrôles des membres"]);
    expect(searchTools("identité").rare.map((r) => r.to)).toEqual(["/admin/verifications"]);
    expect(searchTools("légales").rare.map((r) => r.to)).toEqual(["/admin/legal"]);
    expect(names("zzz")).toEqual([]);
  });
});

describe("page", () => {
  it("quatre groupes, états lus, recherche", async () => {
    rpcSpy.mockResolvedValue({ data: RAW, error: null });
    show(<AdminTools />);
    expect(await screen.findByText("3 choses attendent :")).toBeTruthy();
    expect(rpcSpy).toHaveBeenCalledWith("admin_tools_summary");
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(expect.arrayContaining(TOOL_GROUPS.map((g) => g.title)));
    const content = screen.getByRole("region", { name: "Contenu du site" });
    expect(within(content).getByText("1 guide demandé")).toBeTruthy();
    expect(within(content).getByRole("link", { name: "Contenus" }).getAttribute("href")).toBe("/admin/contenus");
    fireEvent.change(screen.getByLabelText("Chercher un outil"), { target: { value: "cgu" } });
    expect(screen.queryAllByTestId("tool-line")).toHaveLength(0);
    expect(screen.getByRole("link", { name: "Pages légales" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Chercher un outil"), { target: { value: "zzz" } });
    expect(screen.getByRole("status").textContent).toContain("Aucun outil pour « zzz »");
  });

  it("lecture en échec : les liens restent, aucun chiffre inventé", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    rpcSpy.mockResolvedValue({ data: null, error: { message: "boom" } });
    show(<AdminTools />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Contrôles des membres" })).toBeTruthy();
    expect(screen.queryByText(/tout est à jour/)).toBeNull();
    quiet.mockRestore();
  });
});

describe("retour vers les outils", () => {
  it("menu allumé, titre d'onglet et fil d'Ariane cliquable", () => {
    const tools = { to: "/admin/outils", label: "Outils", icon: () => null };
    expect(navItemActive(tools, false, "/admin/envois-groupes/stats")).toBe(true);
    expect(navItemActive(tools, false, "/admin/listings")).toBe(false);
    expect(resolveAdminTitle("/admin/verifications")).toBe("Pièces d'identité");
    show(<AdminPageHeader title="Signalements" />, "/admin/reports");
    expect(screen.getByRole("link", { name: "Outils" }).getAttribute("href")).toBe("/admin/outils");
    expect(screen.getByRole("link", { name: "Admin" }).getAttribute("href")).toBe("/admin");
  });
  it("migration : copie à appliquer identique, sans tiret long", () => {
    const sql = readFileSync("drizzle/migrations/0255_out1_outils.sql", "utf8");
    expect(readFileSync("scripts/db/a-appliquer/out1.sql", "utf8")).toBe(sql);
    expect(sql + readFileSync("src/lib/admin/toolsCatalog.ts", "utf8")).not.toMatch(/[\u2013\u2014]/);
  });
});
