/** Lot OUT5 : réglages confirmés et tracés, vitesse, affinité, messagerie, journal. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const { rpc, flags } = vi.hoisted(() => ({ rpc: vi.fn(), flags: { rows: [] as unknown[] } }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: (...a: unknown[]) => rpc(...a), from: () => ({ select: () => Promise.resolve({ data: flags.rows, error: null }) }), auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin" } } }) } },
}));
vi.mock("@/lib/admin/readError", async (orig) => ({ ...(await orig<object>()), reportAdminReadError: vi.fn() }));

import AdminAffinity from "@/pages/admin/AdminAffinity";
import AdminAudit from "@/pages/admin/AdminAudit";
import AdminDiagnostics from "@/pages/admin/AdminDiagnostics";
import AdminMessages from "@/pages/admin/AdminMessages";
import AdminSettings from "@/pages/admin/AdminSettings";
import { dayTitle, journalDays, legalVersionText, normalizeAffinity, normalizeSpeed, seconds, SETTING_GROUPS, settingsHeadline, speedHeadline, thresholdEffect } from "@/lib/admin/technique";
import { toolLinks } from "@/lib/admin/toolsCatalog";

const read = (p: string) => readFileSync(p, "utf8");
const ALL = SETTING_GROUPS.flatMap((g) => g.settings);
const AFF = { shown: 6935, reasons: { no_hard_criterion: 2060, disqualified: 972, sitter_children_not_accepted: 29, sitter_pets_not_accepted: 25, too_few_criteria: 658, below_threshold: 32 }, scores: { 30: 10, 34: 22, 35: 20, 39: 9, 41: 50 }, min_criteria: 2, min_score: 35 };
const SPEED = { days: [{ day: "2026-12-19", ms: 376 }, { day: "2026-12-21", ms: 1503 }], metrics: { TTFB: { now: 1233, before: 430 }, LCP: { now: 3156, before: 2698 }, INP: { now: 280, before: 200 } }, pages: [{ path: "/", now: 1427, before: 448 }, { path: "/nouveau", now: 900, before: null }] };
const MSG = {
  started: 109, answered: 68, started_before: 83, answered_before: 54, median_hours: 21, team: { started: 66, answered: 18 }, kinds: { candidature: { started: 89, answered: 58 }, contact: { started: 15, answered: 6 } },
  candidates: [{ sit_id: "s1", title: "Maison et chat", owner_id: "o1", owner: "Owen", n: 2, since: new Date(Date.now() - 5 * 86_400_000).toISOString() }],
  contacts: [{ from_id: "o1", from: "Owen", to_id: "g1", to: "Sara", since: new Date(Date.now() - 4 * 86_400_000).toISOString() }],
};
const row = (id: string, action: string, over = {}) => ({ id, action, target_type: "contact_message", target_id: null, note: null, admin: "Jérémie", name: null, old_value: null, new_value: null, created_at: "2026-12-22T20:30:00Z", ...over });
const show = (node: React.ReactNode, at = "/admin") => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[at]}>{node}</MemoryRouter></QueryClientProvider>);

beforeEach(() => {
  rpc.mockReset();
  flags.rows = ALL.map((s) => ({ key: s.key, enabled: !["species_filter_blocking", "admin_signal_city_seo_tension"].includes(s.key), applies_since: s.key === "mandatory_affinity_onboarding" ? "2026-07-09T10:00:00Z" : null }));
  const DATA: Record<string, unknown> = { admin_affinity_overview: AFF, admin_speed_overview: SPEED, admin_messaging_overview: MSG, admin_journal: { last_90_days: 49, total: 2, rows: [row("1", "contact_message_replied"), row("2", "contact_message_replied")] } };
  rpc.mockImplementation((fn: string) => Promise.resolve({ data: DATA[fn] ?? null, error: null }));
  vi.stubGlobal("fetch", () => Promise.resolve({ text: () => Promise.resolve("") }));
});

describe("réglages", () => {
  it("tous les réglages qui agissent sont là, une fois, avec ce que leur arrêt change", () => {
    expect(new Set(ALL.map((s) => s.key)).size).toBe(ALL.length);
    expect(ALL).toHaveLength(16);
    expect(settingsHeadline(flags.rows as never)).toBe("Tout ce qui doit tourner est allumé.");
    expect(settingsHeadline([{ key: "sorties", enabled: false, applies_since: null }])).toBe("1 réglage est éteint : La rubrique Sorties.");
  });
  it("éteindre demande confirmation, dit l'effet, garde la raison", async () => {
    show(<AdminSettings />);
    fireEvent.click(await screen.findByRole("switch", { name: "Rappels aux membres" }));
    const box = await screen.findByRole("alertdialog");
    expect(rpc).not.toHaveBeenCalled();
    expect(within(box).getByText(/ne sont plus relancés/)).toBeTruthy();
    fireEvent.change(within(box).getByLabelText("Pourquoi, pour s'en souvenir"), { target: { value: "Vacances" } });
    fireEvent.click(within(box).getByRole("button", { name: "Éteindre" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("admin_set_setting", { p_key: "member_reminders_active", p_enabled: false, p_note: "Vacances" }));
  });
  it("aucune page n'écrit plus un réglage en direct, et les rappels ont leur interrupteur", () => {
    for (const f of ["AdminSettings", "AdminAffinity"]) expect(read(`src/pages/admin/${f}.tsx`)).not.toContain(".update(");
    for (const f of ["owner-pending-application", "affinity-onboarding", "owner-unconfirmed-sit", "sitter-dormant"]) expect(read(`supabase/functions/nudge-${f}/index.ts`)).not.toContain("admin_signals_active");
    for (const f of ["owner-no-applications", "verification-stale", "stale-draft"]) expect(read(`supabase/functions/nudge-${f}/index.ts`)).toContain("admin_signals_active");
  });
});

describe("vitesse", () => {
  it("la phrase du haut suit la mesure", () => {
    const h = (now: number | null, before: number | null) => speedHeadline(normalizeSpeed({ metrics: { TTFB: { now, before } } })).lead;
    expect(h(1233, 430)).toBe("Le site répond moins vite que la semaine d'avant.");
    expect(h(900, 1300)).toBe("Le site va plus vite, il se fait encore attendre.");
    expect(h(400, 1300)).toBe("Le site répond vite.");
    expect(h(null, null)).toBe("Pas encore assez de visites pour mesurer.");
    expect([seconds(1233), seconds(200), seconds(null)]).toEqual(["1,2 s", "0,20 s", "·"]);
  });
  it("page", async () => {
    show(<AdminDiagnostics />);
    expect((await screen.findByRole("img")).getAttribute("aria-label")).toContain("le 21, 1,5 s");
    expect(screen.queryByText(/auth\.uid|RLS/)).toBeNull();
  });
});

describe("affinité", () => {
  it("raisons regroupées et effet d'un autre seuil", () => {
    const a = normalizeAffinity(AFF);
    expect(a.reasons.map((r) => r.n)).toEqual([2060, 1026, 658, 32]);
    expect(a.hidden).toBe(3776);
    expect(thresholdEffect(a, 40)).toBe("À 40 %, 29 scores de plus seraient masqués en 30 jours.");
    expect(thresholdEffect(a, 30)).toBe("À 30 %, 32 scores de plus s'afficheraient en 30 jours.");
    expect(thresholdEffect(a, 90)).toBe("Un nombre de 20 à 60.");
  });
  it("un seuil changé passe par la fonction tracée", async () => {
    show(<AdminAffinity />);
    expect(await screen.findByText("Le score s'affiche dans 65 % des cas.")).toBeTruthy();
    const save = screen.getByRole("button", { name: "Enregistrer" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/Et d'au moins/), { target: { value: "40" } });
    fireEvent.click(save);
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("admin_set_setting", { p_key: "affinity_min_score_percent", p_value: 40 }));
    expect(rpc).not.toHaveBeenCalledWith("admin_set_setting", expect.objectContaining({ p_key: "affinity_min_common_criteria" }));
  });
});

describe("messagerie et journal", () => {
  it("qui attend, et la part sans l'équipe", async () => {
    show(<AdminMessages />);
    expect(await screen.findByText("62 % des premiers messages entre membres reçoivent une réponse.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voir l'annonce" }));
    expect(screen.getByRole("link", { name: "Maison et chat" }).getAttribute("href")).toBe("/annonces/s1");
    expect(screen.getByText("depuis 5 jours")).toBeTruthy();
    expect(rpc).not.toHaveBeenCalledWith("admin_list_conversations", expect.anything());
  });
  it("huit réponses font une ligne, un réglage se lit en clair", async () => {
    const days = journalDays([row("1", "contact_message_replied"), row("2", "contact_message_replied"),
      row("3", "feature_flag_update", { name: "sorties_emails", target_type: "feature_flag", old_value: true, new_value: false, note: "Travaux" }),
      row("4", "member_set_aside", { name: "Guillaume", target_type: "profile", target_id: "u1", created_at: "2026-12-21T23:30:00Z" }),
      row("5", "geste_inconnu", { created_at: "2026-12-20T10:00:00Z" })] as never);
    expect(days.map((d) => d.day)).toEqual(["2026-12-22", "2026-12-20"]);
    expect(days[0].lines.map((l) => l.text)).toEqual(["2 réponses à des messages de contact", "« Emails des sorties » éteint", "Mis de côté 60 jours : Guillaume"]);
    expect(days[0].lines[1].detail).toBe("Travaux");
    expect(days[0].lines[2].to).toBe("/admin/users?id=u1");
    expect(days[1].lines[0].text).not.toContain("_");
    expect(dayTitle("2026-12-22", new Date("2026-12-24T08:00:00Z"))).toBe("Mardi 22 décembre");
    show(<AdminAudit />);
    expect(await screen.findByText("49 gestes en 90 jours.")).toBeTruthy();
  });
});

describe("outils et pages légales", () => {
  it("les pages retirées mènent ailleurs et quittent la recherche", () => {
    const paths = toolLinks().map((t) => t.to);
    for (const [r, to] of [["prerender", "diagnostics"], ["build-info", "diagnostics"], ["hero-weights", "settings"]]) {
      expect(paths).not.toContain(`/admin/${r}`);
      expect(read(`src/routes/_admin/admin/${r}/index.tsx`)).toContain(`<Navigate to="/admin/${to}" replace />`);
    }
  });
  it("version en vigueur et version à venir", () => {
    const rows = [{ document: "cgu", version: "9", effective_on: "2026-11-16" }, { document: "cgu", version: "10", effective_on: "2026-12-14" }, { document: "cgu", version: "11", effective_on: "2027-02-01" }];
    expect(legalVersionText("cgu", rows, "2026-12-24")).toBe("Version 10, en vigueur depuis le 14 décembre 2026. Version 11 à partir du 1 février 2027.");
    expect(legalVersionText(null, rows)).toBe("Page sans version numérotée.");
  });
});
