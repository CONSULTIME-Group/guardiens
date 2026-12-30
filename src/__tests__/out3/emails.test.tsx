/** Lot OUT3 : la page Emails, « Préparer un envoi », la coupure juste et la carte du membre. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const { rpc, invoke } = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const chain: any = new Proxy({}, { get: (_t, k) => (k === "then" ? (r: any) => r({ data: [], error: null, count: 0 }) : () => chain) });
  return { supabase: { rpc: (...a: unknown[]) => rpc(...a), functions: { invoke: (...a: unknown[]) => invoke(...a) }, from: () => chain } };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", email: "a@x.fr" } }) }));
vi.mock("@/components/seo/Head", () => ({ default: () => null }));

import AdminEmailsHome from "@/pages/admin/AdminEmailsHome";
import AdminMassEmails from "@/pages/admin/AdminMassEmails";
import EmailAddressCard from "@/components/dashboard/shared/EmailAddressCard";
import { bigLine, cutHeadline, cutText, familyLines, familyOf, familySentence, healthText, normalizeOverview, pausedText, toReview } from "@/lib/admin/emailsBoard";
import { audienceReady, missingBeforeSend, recentText } from "@/lib/admin/massEmailAudience";
import { withoutRecovered } from "@/lib/admin/nurturingOutcome";
import { isNear, nearBox } from "../../../supabase/functions/_shared/near-place";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { searchTools } from "@/lib/admin/toolsCatalog";

const read = (p: string) => readFileSync(p, "utf8");
const NOW = new Date("2026-12-24T09:00:00Z");
const T = (name: string, sent: number, clicked: number, people = sent, group = false) => ({ name, sent, clicked, people, group });
const RAW = {
  health: { late: 0, stuck: false, lost: 0, tries: 1, fail_rate: 1, waiting_seconds: null },
  cut: [{ id: "f", name: "Fabienne", since: "2026-10-12T10:00:00Z", seen: "2026-12-20T10:00:00Z", full: false, received: 12, missed: 0 }],
  templates: [T("new-message", 612, 206), T("nearby-sit-alert", 1632, 177), T("enquete-premiers-membres", 1484, 39, 1484, true), T("sit-draft-reminder", 29, 0, 17), T("owner-no-sit-j21", 42, 0), T("signup", 159, 0), T("mission-nudge-no-response", 5, 0)],
  draft_published: 0,
  paused: [{ id: "p1", subject: "Une garde à Lyon", at: "2026-07-12T10:00:00Z" }, { id: "p2", subject: "Une garde à Nice", at: "2026-07-31T10:00:00Z" }],
  big: [{ subject: "Sept questions", template: "enquete-premiers-membres", at: "2026-12-22T10:00:00Z", sent: 1448, clicked: 39 }],
  survey_done: 29, journeys: 6, blocked: { total: 134, deleted: 41 },
};
const show = (node: React.ReactNode, at = "/admin/emails") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[at]}>{node}</MemoryRouter></QueryClientProvider>,
);
beforeEach(() => { rpc.mockReset(); invoke.mockReset(); invoke.mockResolvedValue({ data: {}, error: null }); });

describe("règles de la page Emails", () => {
  const o = normalizeOverview(RAW);
  it("un seul échec isolé n'allume pas l'alerte, un retard oui", () => {
    expect(healthText(o.health)).toEqual({ ok: true, text: "Les envois partent normalement." });
    expect(healthText({ ...o.health, late: 3 })).toEqual({ ok: false, text: "3 emails en retard de plus de deux heures." });
    expect(healthText({ ...o.health, stuck: true }).ok).toBe(false);
    expect(healthText({ ...o.health, waiting_seconds: 1800 }).text).toContain("30 minutes");
  });
  it("membres coupés, en clair", () => {
    expect(cutHeadline(0)).toBe("Aucun membre actif n'est privé d'emails.");
    expect(cutHeadline(4)).toBe("4 membres viennent sur le site sans plus recevoir nos emails.");
    expect(cutText(o.cut[0], NOW)).toBe("Adresse en échec depuis le 12 octobre. 12 emails bien reçus avant. Vu sur le site le 20 décembre.");
    expect(cutText({ ...o.cut[0], full: true, since: "2026-12-09T10:00:00Z", received: 90, missed: 2 }, NOW)).toBe("Boîte pleine, emails coupés le 9 décembre. 90 emails bien reçus avant. 2 messages sont arrivés depuis. Vu sur le site le 20 décembre.");
    expect(cutText({ ...o.cut[0], received: 0 }, NOW)).toMatch(/^Aucun email n'a jamais abouti\./);
  });
  it("familles : emails de compte à part, phrase tenue par les nombres", () => {
    expect(familyOf({ name: "signup", group: false })).toBeNull();
    expect(familyOf({ name: "mutual-aid-weekly-digest", group: false })).toBe("entraide");
    expect(familyOf({ name: "sit-draft-reminder", group: false })).toBe("rappels");
    const l = familyLines(o.templates);
    expect(l.map((x) => x.key)).toEqual(["messages", "annonces", "groupes", "accueil", "rappels", "entraide"]);
    expect(familySentence(l)).toBe("Les membres cliquent quand une personne leur écrit, et peu quand c'est nous.");
    expect(familySentence(l.map((x) => (x.key === "groupes" ? { ...x, share: 0.3 } : x)))).toBe("Messages et gardes : c'est là que les membres cliquent le plus.");
  });
  it("à revoir : reçu par 15 personnes, aucun clic, jamais un email qui attend une réponse", () => {
    expect(toReview(o)).toEqual([{ name: "sit-draft-reminder", label: "Rappel de brouillon", text: "17 membres l'ont reçu en 30 jours : aucun clic, aucune annonce publiée dans la semaine." }]);
    expect(pausedText(o.paused, NOW)!.title).toBe("2 diffusions arrêtées en juillet");
    expect(pausedText([])).toBeNull();
    expect(bigLine(o.big[0], 29, NOW).detail).toMatch(/^1\s448 envoyés, 39 cliqués\. 29 enquêtes terminées à ce jour\.$/);
  });
});

describe("page Emails", () => {
  it("réessaie une adresse, montre un email, classe les diffusions après confirmation", async () => {
    rpc.mockImplementation((fn: string) => Promise.resolve({ data: fn === "admin_emails_overview" ? RAW : true, error: null }));
    show(<AdminEmailsHome />);
    expect(await screen.findByText("1 membre à retrouver")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Réessayer pour Fabienne" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("admin_retry_member_email", { p_user_id: "f" }));
    invoke.mockResolvedValueOnce({ data: { html: "<p>Bonjour</p>" }, error: null });
    fireEvent.click(screen.getByRole("button", { name: "Voir l'email" }));
    expect((await screen.findByTitle("Email : Rappel de brouillon")).getAttribute("sandbox")).toBe("");
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByTitle("Email : Rappel de brouillon")).toBeNull());
    invoke.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Classer les 2" }));
    const box = await screen.findByRole("alertdialog");
    expect(invoke).not.toHaveBeenCalled();
    fireEvent.click(within(box).getByRole("button", { name: "Classer" }));
    await waitFor(() => expect(invoke.mock.calls.map((c) => c[1].body.campaign_id)).toEqual(["p1", "p2"]));
  });
  it("lecture en échec : aucun chiffre inventé", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    rpc.mockResolvedValue({ data: null, error: { message: "boom" } });
    show(<AdminEmailsHome />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText(/partent normalement/)).toBeNull();
    quiet.mockRestore();
  });
  it("les anciennes pages restent, rattachées à Emails", () => {
    expect(searchTools("nurturing").rare.map((r) => r.to)).toEqual(["/admin/nurturing"]);
    show(<AdminPageHeader title="État des envois" />, "/admin/emails/etat");
    expect(screen.getByRole("link", { name: "Emails" }).getAttribute("href")).toBe("/admin/emails");
  });
});

describe("Préparer un envoi", () => {
  it("rien n'est choisi, rien n'est compté, l'envoi est fermé", async () => {
    show(<AdminMassEmails />, "/admin/envois-groupes");
    const radios = within(screen.getByRole("group", { name: "Destinataires" })).getAllByRole("radio");
    expect(radios).toHaveLength(4);
    expect(radios.some((r) => (r as HTMLInputElement).checked)).toBe(false);
    expect((screen.getByRole("button", { name: "Envoyer" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId("envoi-manque").textContent).toBe("Il manque les destinataires.");
    await new Promise((r) => setTimeout(r, 600));
    expect(invoke).not.toHaveBeenCalled();
    invoke.mockResolvedValue({ data: { count: 1801, recent: { some: 1700, three: 40 } }, error: null });
    fireEvent.click(radios[3]);
    await waitFor(() => expect(screen.getByTestId("envoi-resume").textContent).toMatch(/1\s801 personnes1\s700 ont déjà reçu un email de Guardiens cette semaine, dont 40 au moins trois\./), { timeout: 3000 });
    expect(screen.getByTestId("envoi-manque").textContent).toBe("Il manque l'objet.");
  });
  it("les campagnes préparées se cachent derrière « Reprendre un ancien envoi »", () => {
    show(<AdminMassEmails />, "/admin/envois-groupes");
    expect(screen.queryByTestId("archived-presets")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reprendre un ancien envoi" }));
    expect(screen.getByTestId("archived-presets")).toBeTruthy();
  });
  it("règles pures", () => {
    expect(audienceReady("place", "tous", {})).toBe(false);
    expect(audienceReady("place", "tous", { near: { label: "Lyon", lat: 45.7, lng: 4.8, km: 30 } })).toBe(true);
    expect(audienceReady("role", "tous", {})).toBe(false);
    expect(audienceReady("wake", "tous", {})).toBe(false);
    expect(recentText({ some: 0, three: 0 }, 5)).toBe("Aucune n'a reçu d'email de Guardiens cette semaine.");
    expect(recentText({ some: 5, three: 0 }, 5)).toBe("Toutes ont déjà reçu un email de Guardiens cette semaine.");
    expect(missingBeforeSend({ ready: true, subject: "a", body: "b".repeat(20), count: 3, counting: false, goal: "visit" })).toBe("");
    expect(missingBeforeSend({ ready: true, subject: "a", body: "b".repeat(20), count: 3, counting: false, goal: null })).toBe("Il manque ce que vous attendez de cet envoi.");
  });
  it("autour d'un lieu : distance exacte, lieu illisible refusé", () => {
    const lyon = { lat: 45.76, lng: 4.84, km: 30 };
    expect(isNear(lyon, 45.77, 4.9)).toBe(true);
    expect(isNear(lyon, 45.44, 4.39)).toBe(false);
    expect(isNear(lyon, null, null)).toBe(false);
    expect(nearBox(undefined)).toBeNull();
    expect(() => nearBox({ lat: NaN, lng: 4, km: 30 })).toThrow();
  });
});

describe("carte du membre", () => {
  const LATE = { timeout: 4000 };
  it("rien à dire : rien d'affiché", async () => {
    rpc.mockResolvedValue({ data: null, error: null });
    const { container } = show(<EmailAddressCard />);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("my_email_status"), LATE);
    expect(container.textContent).toBe("");
  });
  it("boîte pleine : réessayer, ou changer d'adresse", async () => {
    rpc.mockImplementation((fn: string) => Promise.resolve({ data: fn === "my_email_status" ? { email: "m@x.fr", full: true, can_retry: true } : true, error: null }));
    show(<EmailAddressCard />);
    expect(await screen.findByText(/votre boîte était pleine/, {}, LATE)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Changer d'adresse" }).getAttribute("href")).toBe("/settings?section=account");
    fireEvent.click(screen.getByRole("button", { name: "Elle est bonne, réessayer" }));
    expect((await screen.findByRole("status")).textContent).toBe("Merci. Nos emails repartent vers m@x.fr.");
  });
  it("déjà réessayé cette semaine : seul le changement d'adresse reste", async () => {
    rpc.mockResolvedValue({ data: { email: "m@x.fr", full: false, can_retry: false }, error: null });
    show(<EmailAddressCard />);
    expect(await screen.findByText(/reviennent encore/, {}, LATE)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("sources", () => {
  it("un retard repris n'est plus un échec", () => {
    const l = (journey_id: string, h: number, sent: boolean, reason: string | null) => ({ journey_id, created_at: `2026-12-21T${10 + h}:00:00Z`, sent, reason });
    const r = withoutRecovered([l("a", 0, false, "send_failed_500"), l("a", 1, true, null), l("b", 0, true, null), l("b", 2, false, "send_failed_500")]);
    expect(r.recovered).toBe(1);
    expect(r.rows).toHaveLength(3);
  });
  it("le webhook compte la série, la page ne propose plus l'envoi J+1, aucun tiret long", () => {
    const hook = read("supabase/functions/resend-webhook/index.ts");
    expect(hook).toContain('rpc("email_bounce_streak", { p_email: recipient })');
    expect(hook).not.toContain('.not("bounced_at", "is", null)');
    expect(read("src/pages/admin/AdminEmailHealth.tsx")).not.toContain("onboarding");
    expect(read("src/pages/admin/AdminMassEmailsStats.tsx")).not.toMatch(/Missions attribuées|Conversion/);
    const sql = read("drizzle/migrations/0260_out3_emails.sql");
    expect(read("scripts/db/a-appliquer/out3.sql")).toBe(sql);
    for (const f of ["src/lib/admin/emailsBoard.ts", "src/lib/admin/massEmailAudience.ts", "src/pages/admin/AdminEmailsHome.tsx", "src/components/admin/mass-email/NearPlaceField.tsx", "src/components/dashboard/shared/EmailAddressCard.tsx", "drizzle/migrations/0260_out3_emails.sql"]) expect(read(f), f).not.toMatch(/[\u2013\u2014]/);
  });
});
