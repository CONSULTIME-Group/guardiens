/** Lot IMP1 : « Impact de mes envois », ses phrases, ses deux vues et l'objectif d'un envoi à tous. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const { rpc, invoke } = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a), functions: { invoke: (...a: unknown[]) => invoke(...a) } } }));
vi.mock("@/components/seo/Head", () => ({ default: () => null }));

import AdminEmailImpact from "@/pages/admin/AdminEmailImpact";
import { currentMonth, detailSentence, GOALS, headline, impactLines, inMonth, monthFrom, monthTitle, normalizeEmail, normalizeImpact, PERSONAL, personalLines, presetGoal, resultText, shiftMonth, usefulWeeks, volumeText, weekLabel, weekRunning } from "@/lib/admin/emailImpact";

const read = (p: string) => readFileSync(p, "utf8");
const E = (name: string, x: Record<string, number>) => ({ name, ...x });
const RAW = {
  month: "2026-12-01", first_month: "2026-05-01",
  current: { sent: 9369, delivered: 9137, opened: 4252, clicked: 765, applications: 71, applications_after: 35, sits: 21, sits_after: 2, emails: [
    E("lancement-les-cles", { sent: 1782, delivered: 1757, opened: 703, clicked: 48, visit: 48 }),
    E("enquete-premiers-membres", { sent: 1484, delivered: 1473, opened: 494, clicked: 46, survey: 32 }),
    E("nearby-sit-alert", { sent: 1322, delivered: 1315, opened: 598, clicked: 145, apply: 13, apply_people: 10 }),
    E("sitter-daily-digest", { sent: 1419, delivered: 1412, opened: 711, clicked: 143, apply: 15, apply_people: 11 }),
    E("signup", { sent: 157, delivered: 0 }), E("owner-no-sit-j21", { sent: 52, delivered: 52, opened: 18 }),
    E("mass:7", { sent: 12, delivered: 12, opened: 6, clicked: 1, visit: 1 }),
  ] },
  previous: { sent: 8792, delivered: 8508, opened: 4240, clicked: 869, applications: 73, applications_after: 42, sits: 25, sits_after: 4 },
  groups: [{ name: "lancement-les-cles", subject: "Vos gestes", segment: "tous", goal: null }, { name: "enquete-premiers-membres", subject: "Sept questions", segment: "tous", goal: null }, { name: "mass:7", subject: "Un mot aux Lyonnais", segment: "gardiens", goal: "visit" }],
};
const show = (at: string) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[at]}><AdminEmailImpact /></MemoryRouter></QueryClientProvider>);
const plain = (t: string | null | undefined) => (t ?? "").replace(/\s/g, " ");
beforeEach(() => { rpc.mockReset(); invoke.mockReset(); });

describe("règles", () => {
  const d = normalizeImpact(RAW);
  it("le titre se dit en mots quand la part tombe juste, en nombres sinon", () => {
    expect(headline(d.current)).toBe("Une candidature sur deux a suivi un clic dans un email");
    expect(headline({ ...d.current, applications: 70, applications_after: 29 })).toBe("29 candidatures sur 70 ont suivi un clic dans un email");
    expect(headline({ ...d.current, applications: 2, applications_after: 1 })).toBe("1 candidature sur 2 a suivi un clic dans un email");
    expect(headline({ ...d.current, applications_after: 0 })).toBe("Aucune candidature n'a suivi un clic dans un email");
    expect(headline({ ...d.current, sent: 0, applications: 0 })).toBe("Aucun email parti ce mois-ci");
    expect(plain(volumeText(d.current, d.previous, d.month))).toBe("9 369 emails envoyés en décembre, 47 % ouverts, 8 % cliqués. En novembre : 8 792 envoyés, 50 % ouverts, 10 % cliqués.");
  });
  it("les emails suivis d'abord, puis les envois à tous ; le compte et le reste se replient", () => {
    const { main, others } = impactLines(d);
    expect(main.map((l) => l.label)).toEqual(["Gardes du jour près de chez vous", "Nouvelle garde près de chez vous", "Propriétaire sans annonce, 21 jours", "Lancement des clés, à tous", "Enquête « Sept questions », à tous", "Un mot aux Lyonnais"]);
    expect(main.map((l) => l.goal)).toEqual(["apply", "apply", "publish", null, "survey", "visit"]);
    expect(others.map((l) => [l.label, l.goal])).toEqual([["Confirmer son adresse", "inform"]]);
  });
  it("chaque objectif a son mot, y compris à zéro", () => {
    for (const g of GOALS) {
      for (const n of [0, 1, 2]) {
        const e = normalizeEmail("x", { sent: 9, delivered: 9, opened: n, apply: n, apply_people: n, publish: n, publish_people: n, reply: n, help: n, visit: n, survey: n });
        expect(resultText(e, g.key), g.key).toBeTruthy();
        expect(detailSentence(e, g.key, "2026-12-01"), g.key).toMatch(/^En décembre, .+\.$/);
      }
    }
    expect(presetGoal("owner-noel-v3")).toBe("publish");
    expect(presetGoal(undefined)).toBeNull();
  });
  it("les mois et les semaines suivent Paris, jamais un mois à venir", () => {
    expect(currentMonth(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
    expect(shiftMonth("2026-12-01", 1)).toBe("2027-01-01");
    expect(shiftMonth("2027-01-01", -1)).toBe("2026-12-01");
    const now = new Date("2026-12-30T12:00:00Z");
    expect([monthFrom("2026-11", now), monthFrom("2027-02", now), monthFrom("2026-13", now), monthFrom(null, now)]).toEqual(["2026-11-01", "2026-12-01", "2026-12-01", "2026-12-01"]);
    expect([monthTitle("2026-08-01"), inMonth("2026-08-01"), inMonth("2026-12-01")]).toEqual(["Août 2026", "d'août", "de décembre"]);
    expect([weekRunning("2026-12-28", now), weekRunning("2026-12-21", now), weekLabel("2026-06-01")]).toEqual([true, false, "1er juin"]);
  });
  it("avant août 2026, rien n'était mesuré : ces mois ne s'ouvrent pas et ne se comparent pas", () => {
    const now = new Date("2026-12-30T12:00:00Z");
    expect([monthFrom("2026-07", now), monthFrom("2026-05", now), monthFrom("2026-08", now)]).toEqual(["2026-12-01", "2026-12-01", "2026-08-01"]);
    expect(volumeText(d.current, d.previous, "2026-08-01")).not.toContain("juillet");
    expect(volumeText(d.current, d.previous, "2026-09-01")).toContain("En août");
  });
  it("chaque email du site a un nom écrit pour lui, jamais sa clé technique", () => {
    const keys = [...read("supabase/functions/_shared/transactional-email-templates/registry.ts").matchAll(/^\s+'([a-z0-9-]+)':/gm)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(100);
    const source = read("src/lib/admin/emailImpact.ts");
    expect(keys.filter((k) => !source.includes(`"${k}": [`))).toEqual([]);
  });
  it("un email de compte sans relevé se dit non mesuré", () => {
    expect(resultText(normalizeEmail("signup", { sent: 159 }), "inform")).toBe("Non mesuré");
  });
  it("un envoi à tous ne montre que ses semaines utiles", () => {
    const w = [0, 5].map((sent, i) => ({ week: `2026-12-${14 + i * 7}`, email: normalizeEmail("x", { sent }) }));
    expect(usefulWeeks(w, true)).toHaveLength(1);
    expect(usefulWeeks(w, false)).toHaveLength(2);
  });
  it("les messages à une seule personne tiennent en une ligne, un appel de proximité reste à part", () => {
    const one = (id: number, x = {}) => E(`mass:${id}`, { sent: 1, delivered: 1, opened: 1, ...x });
    const raw = { ...RAW, current: { ...RAW.current, emails: [one(1), one(2, { opened: 0 }), one(3, { clicked: 1, publish: 1, publish_people: 1 }), one(4), one(5), E("mass:7", { sent: 12, delivered: 12 })] },
      groups: [...[1, 2, 3].map((n) => ({ name: `mass:${n}`, subject: `Sujet ${n}`, segment: "proprios", goal: null })), { name: "mass:4", subject: "Carole", segment: "proximity", goal: null }, { name: "mass:5", subject: "Reste d'un envoi", segment: "tous", goal: null }, RAW.groups[2]] };
    const x = normalizeImpact(raw);
    const { main, others } = impactLines(x);
    expect(main.map((l) => l.email.name)).toEqual(["mass:7", "mass:4", "mass:5"]);
    expect(others.map((l) => [l.label, l.email.name, l.email.sent, l.email.opened, resultText(l.email, l.goal)])).toEqual([["Messages à une seule personne", PERSONAL, 3, 2, "1 annonce publiée"]]);
    expect(personalLines(x).map((l) => resultText(l.email, l.goal))).toEqual(["1 ouverture", "0 ouverture", "1 annonce publiée"]);
  });
  it("une réponse illisible n'est jamais lue comme zéro", () => expect(() => normalizeImpact(null)).toThrow());
});

describe("page", () => {
  it("le mois, les deux suites de points, l'objectif posé après coup", async () => {
    rpc.mockImplementation((fn: string) => Promise.resolve({ data: fn === "admin_set_email_goal" ? 1 : RAW, error: null }));
    show("/admin/emails/impact?mois=2026-12");
    expect((await screen.findByTestId("impact-headline")).textContent).toBe("Une candidature sur deux a suivi un clic dans un email");
    expect(rpc).toHaveBeenCalledWith("admin_email_impact", { p_month: "2026-12-01" });
    expect(screen.getByRole("img", { name: "Candidatures : 35 sur 71 après un clic" }).children).toHaveLength(71);
    expect(screen.getByText("En novembre, 4 sur 25.")).toBeTruthy();
    expect(screen.getAllByTestId("impact-line")).toHaveLength(6);
    expect(screen.queryByText("Confirmer son adresse")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Voir tous les emails de décembre" }));
    expect(screen.getAllByText("Confirmer son adresse").length).toBeGreaterThan(0);
    fireEvent.change(screen.getAllByRole("combobox", { name: "Objectif de Lancement des clés, à tous" })[0], { target: { value: "visit" } });
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("admin_set_email_goal", { p_name: "lancement-les-cles", p_goal: "visit" }));
  });
  it("août 2026 : premier mois, sans mois d'avant", async () => {
    rpc.mockResolvedValue({ data: { ...RAW, month: "2026-08-01" }, error: null });
    show("/admin/emails/impact?mois=2026-08");
    expect(await screen.findAllByText("Premier mois mesuré en entier.")).toHaveLength(2);
    expect((screen.getByRole("button", { name: "Mois précédent" }) as HTMLButtonElement).disabled).toBe(true);
  });
  it("un email, semaine par semaine, puis retour", async () => {
    rpc.mockImplementation((fn: string) => Promise.resolve({ data: fn === "admin_email_impact_weeks" ? [{ week: "2026-12-07", email: E("sitter-daily-digest", { sent: 127, opened: 69, clicked: 14, apply: 3 }) }, { week: "2026-11-30", email: null }] : RAW, error: null }));
    show("/admin/emails/impact?mois=2026-12&email=sitter-daily-digest");
    expect((await screen.findByTestId("impact-detail")).textContent).toBe("En décembre, 11 membres ont envoyé 15 candidatures dans les sept jours après un clic.");
    const table = await screen.findByRole("table");
    expect(within(table).getAllByRole("row").map((r) => plain(r.textContent))).toEqual(["Semaine duEnvoyésOuvertsCliquésCandidatures", "7 décembre12769143", "30 novembre0000"]);
    expect(screen.getByText(/Les semaines sont entières/)).toBeTruthy();
    invoke.mockResolvedValue({ data: { html: "<p>ok</p>" }, error: null });
    fireEvent.click(screen.getByRole("button", { name: "Voir l'email" }));
    expect(await screen.findByTitle("Email : Gardes du jour près de chez vous")).toBeTruthy();
  });
  it("la ligne des messages à une seule personne s'ouvre sur leur liste", async () => {
    rpc.mockResolvedValue({ data: { ...RAW, current: { ...RAW.current, emails: [E("mass:9", { sent: 1, delivered: 1, opened: 1 })] }, groups: [{ name: "mass:9", subject: "Votre annonce pour Gex", segment: "proprios", goal: null }] }, error: null });
    show("/admin/emails/impact?mois=2026-12");
    fireEvent.click(await screen.findByRole("button", { name: "Voir tous les emails de décembre" }));
    expect(screen.queryByText("Votre annonce pour Gex")).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: "Messages à une seule personne" })[0]);
    expect(await screen.findByRole("heading", { name: "Messages à une seule personne" })).toBeTruthy();
    expect(screen.getAllByText("Votre annonce pour Gex").length).toBeGreaterThan(0);
    expect(screen.queryByRole("combobox")).toBeNull();
  });
  it("une panne se dit, sans aucun zéro", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "x", code: "57014" } });
    show("/admin/emails/impact");
    expect(await screen.findByRole("button", { name: /Relancer la lecture/ })).toBeTruthy();
    expect(screen.queryByTestId("impact-headline")).toBeNull();
  });
});

describe("sources", () => {
  it("les mêmes objectifs dans la page, la fonction et la base", () => {
    const keys = GOALS.map((g) => g.key).sort();
    const inList = (t: string) => [...t.matchAll(/["'](\w+)["']/g)].map((m) => m[1]).sort();
    expect(inList(read("supabase/functions/send-mass-email/index.ts").match(/MASS_EMAIL_GOALS = new Set\(\[(.+?)\]\)/)![1])).toEqual(keys);
    expect(inList(read("drizzle/migrations/0301_imp1_impact_envois.sql").match(/CHECK \(goal IN \((.+?)\)\)/)![1])).toEqual(keys);
  });
  it("aucun tiret long", () => { for (const f of ["src/lib/admin/emailImpact.ts", "src/pages/admin/AdminEmailImpact.tsx", "src/components/admin/EmailGoalSelect.tsx"]) expect(read(f), f).not.toMatch(/[\u2013\u2014]/); });
});
