import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

// Lot REG1 (30/12/2026) : chaque réglage dit ce que les envois font vraiment.
const db = vi.hoisted(() => ({
  tables: {} as Record<string, any[]>,
  fail: new Set<string>(),
  rpcs: [] as Array<{ name: string; args: any }>,
  rpcData: {} as Record<string, any>,
  upserts: [] as Array<{ table: string; row: any }>,
  identities: [] as Array<{ provider: string }>,
  resets: [] as string[],
}));

vi.mock("@/integrations/supabase/client", () => {
  const query = (table: string) => {
    const filters: Array<(r: any) => boolean> = [];
    let range: [number, number] | null = null;
    const result = () => {
      if (db.fail.has(table)) return { data: null, count: null, error: { message: "refus" } };
      let rows = (db.tables[table] ?? []).filter((r) => filters.every((f) => f(r)));
      if (range) rows = rows.slice(range[0], range[1] + 1);
      return { data: rows, count: rows.length, error: null };
    };
    const q: any = {
      select: () => q, order: () => q, or: () => q, limit: () => q, not: () => q, gte: () => q,
      eq: (c: string, v: any) => { filters.push((r) => r[c] === v); return q; },
      in: (c: string, v: any[]) => { filters.push((r) => v.includes(r[c])); return q; },
      range: (a: number, b: number) => { range = [a, b]; return q; },
      maybeSingle: async () => { const r = result(); return { ...r, data: r.data?.[0] ?? null }; },
      single: async () => { const r = result(); return { ...r, data: r.data?.[0] ?? null }; },
      upsert: async (row: any) => { db.upserts.push({ table, row }); return { error: null }; },
      then: (ok: any, ko: any) => Promise.resolve(result()).then(ok, ko),
    };
    return q;
  };
  return {
    supabase: {
      from: query,
      rpc: async (name: string, args: any) => { db.rpcs.push({ name, args }); return { data: db.rpcData[name] ?? null, error: null }; },
      functions: { invoke: vi.fn() },
      auth: {
        getUser: async () => ({ data: { user: { identities: db.identities } } }),
        resetPasswordForEmail: async (email: string) => { db.resets.push(email); return { error: null }; },
      },
    },
  };
});
const auth = vi.hoisted(() => ({ role: "both" }));
vi.mock("@/contexts/AuthContext", () => {
  const cache: Record<string, any> = {};
  return {
    useAuth: () => {
      cache[auth.role] ??= { user: { id: "moi", email: "moi@exemple.fr", role: auth.role }, activeRole: "owner", switchRole: vi.fn(), refreshProfile: vi.fn() };
      return cache[auth.role];
    },
  };
});
vi.mock("@/components/settings/PushNotificationsSection", () => ({ default: () => null }));
vi.mock("@/components/settings/AdminTeamAlertsSection", () => ({ default: () => null }));
vi.mock("@/components/dashboard/sitter/EmailDigestCard", () => ({ default: () => null }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: false }) }));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => false }));

import Settings from "@/pages/Settings";
import EmailPreferences from "@/pages/EmailPreferences";
import AlertsSection from "@/components/settings/AlertsSection";
import { EXPORT_SOURCES, buildAccountExport } from "@/lib/accountExport";
import { applicationStillCommits } from "../../../supabase/functions/_shared/active-commitments";
import { countActiveCommitments } from "../../../supabase/functions/_shared/account-erasure";

const open = (section: string) => render(<MemoryRouter initialEntries={[`/settings?section=${section}`]}><Settings /></MemoryRouter>);
const user = { id: "moi" };

beforeEach(() => {
  db.tables = {}; db.fail.clear(); db.rpcs = []; db.rpcData = {}; db.upserts = []; db.identities = []; db.resets = [];
  auth.role = "both";
});

describe("REG1, suppression de compte", () => {
  it("une garde finie n'engage plus, une garde ou une candidature vivante engage", () => {
    for (const closed of ["completed", "archived", "cancelled", "expired"]) {
      expect(applicationStillCommits("accepted", closed)).toBe(false);
      expect(applicationStillCommits("pending", closed)).toBe(false);
    }
    for (const live of ["published", "confirmed", "in_progress", "draft"]) expect(applicationStillCommits("accepted", live)).toBe(true);
    expect(applicationStillCommits("rejected", "published")).toBe(false);
  });

  it("l'écran laisse partir un gardien dont les gardes sont finies", async () => {
    db.rpcData.get_my_applications = [{ status: "accepted", sit_status: "archived" }];
    open("danger");
    await waitFor(() => expect(db.rpcs.some((r) => r.name === "get_my_applications")).toBe(true));
    expect((await screen.findAllByRole("button", { name: "Supprimer mon compte" })).at(-1)).toBeEnabled();
    expect(screen.queryByText(/engagement/)).toBeNull();
  });

  it("l'écran retient un gardien attendu pour une garde", async () => {
    db.rpcData.get_my_applications = [{ status: "accepted", sit_status: "confirmed" }];
    open("danger");
    expect(await screen.findByText("1 engagement actif")).toBeInTheDocument();
  });

  it("serveur : une lecture en échec arrête l'effacement", async () => {
    const chain = (r: any) => { const q: any = { select: () => q, eq: () => q, in: () => q, not: () => q, then: (ok: any) => Promise.resolve(r).then(ok) }; return q; };
    const client = (apps: any) => ({ from: (t: string) => chain(t === "sits" ? { count: 1, error: null } : apps) });
    await expect(countActiveCommitments(client({ count: null, error: { message: "x" } }) as any, "a")).rejects.toThrow("Engagements illisibles");
    await expect(countActiveCommitments(client({ count: 2, error: null }) as any, "a")).resolves.toEqual({ sits: 1, applications: 2, total: 3 });
  });
});

describe("REG1, compte Google", () => {
  it("sans mot de passe, un lien est proposé et part à l'adresse du compte", async () => {
    db.identities = [{ provider: "google" }];
    open("account");
    fireEvent.click(await screen.findByRole("button", { name: "Recevoir le lien par email" }));
    expect(await screen.findByText(/Un lien est parti à moi@exemple.fr/)).toBeInTheDocument();
    expect(db.resets).toEqual(["moi@exemple.fr"]);
  });

  it("avec un compte par email, l'écran reste comme avant", async () => {
    db.identities = [{ provider: "email" }, { provider: "google" }];
    open("account");
    await screen.findByLabelText("Modifier l'email");
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByTestId("google-password-notice")).toBeNull();
  });
});

describe("REG1, emails", () => {
  const conseils = () => screen.findByRole("switch", { name: /Conseils et rappels d'avis/ });

  it("un membre désinscrit, sans réglage enregistré, voit l'interrupteur éteint", async () => {
    db.tables.email_preferences = [{ user_id: "moi", product_emails: false }];
    open("notifications");
    expect(await conseils()).not.toBeChecked();
  });

  it("un autre réglage ne touche jamais à la désinscription", async () => {
    db.tables.email_preferences = [{ user_id: "moi", product_emails: false }];
    open("notifications");
    fireEvent.click(await screen.findByRole("switch", { name: /^Rappels de garde/ }));
    await waitFor(() => expect(db.upserts).toHaveLength(1));
    expect(db.upserts[0].row).toMatchObject({ user_id: "moi", email_reminders: false });
    expect(db.upserts[0].row).not.toHaveProperty("product_emails");
    expect(db.rpcs.map((r) => r.name)).not.toContain("patch_my_email_preferences");
  });

  it("rallumer les conseils écrit la table lue par les envois et lève la désinscription", async () => {
    db.tables.email_preferences = [{ user_id: "moi", product_emails: false }];
    open("notifications");
    fireEvent.click(await conseils());
    await waitFor(() => expect(db.rpcs.map((r) => r.name)).toContain("lift_my_unsubscribe"));
    expect(db.rpcs).toContainEqual({ name: "patch_my_email_preferences", args: { p_product_emails: true } });
    expect(db.upserts).toHaveLength(0);
  });

  it("une panne de lecture ne s'affiche pas comme des réglages", async () => {
    db.fail.add("email_preferences");
    open("notifications");
    expect(await screen.findByText(/Vos réglages n'ont pas pu s'afficher/)).toBeInTheDocument();
  });
});

describe("REG1, page des emails", () => {
  const page = () => render(<MemoryRouter><EmailPreferences /></MemoryRouter>);

  it("une panne de lecture n'ouvre pas un formulaire qui rallumerait tout", async () => {
    db.fail.add("email_preferences");
    page();
    expect(await screen.findByText(/n'ont pas pu s'afficher/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Enregistrer/ })).toBeNull();
  });

  it("une famille coupée depuis un email s'affiche sur « Jamais »", async () => {
    db.tables.email_preferences = [{ user_id: "moi", product_emails: true, alert_emails: false, digest_emails: false, sit_alert_frequency: "immediate", mutual_aid_frequency: "weekly", nearby_daily_radius_km: 30 }];
    page();
    for (const jamais of await screen.findAllByRole("radio", { name: /^Jamais/ })) expect(jamais).toHaveAttribute("aria-checked", "true");
  });
});

describe("REG1, alertes", () => {
  const zone = { id: "z", user_id: "moi", label: "Annecy", zone_type: "rayon", city: "Annecy", radius_km: 30, alert_types: ["gardes"], heure_envoi: "08:00", frequence: "quotidien", active: true };
  const show = () => render(<MemoryRouter><AlertsSection user={user} /></MemoryRouter>);

  it("des zones arrêtées par une désinscription se disent en pause, et reprennent", async () => {
    db.tables.alert_preferences = [zone];
    db.tables.email_preferences = [{ user_id: "moi", product_emails: false, alert_emails: false, digest_emails: false, nearby_daily_digest: true, sit_alert_frequency: "immediate", nearby_daily_radius_km: 30 }];
    show();
    expect(await screen.findByTestId("zones-paused")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Résumé quotidien des annonces" })).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Rallumer ces emails" }));
    await waitFor(() => expect(screen.queryByTestId("zones-paused")).toBeNull());
    expect(db.rpcs[0]).toEqual({ name: "patch_my_email_preferences", args: { p_product_emails: true, p_alert_emails: true } });
  });

  it("emails ouverts : pas de pause, le résumé quotidien montre son état réel", async () => {
    db.tables.alert_preferences = [zone];
    db.tables.email_preferences = [{ user_id: "moi", product_emails: true, alert_emails: true, digest_emails: true, nearby_daily_digest: true, sit_alert_frequency: "immediate", nearby_daily_radius_km: 15 }];
    show();
    await waitFor(() => expect(screen.getByRole("switch", { name: "Résumé quotidien des annonces" })).toBeChecked());
    expect(screen.getByText(/à moins de 15 km/)).toBeInTheDocument();
    expect(screen.queryByTestId("zones-paused")).toBeNull();
  });
});

describe("REG1, rubriques et export", () => {
  it("un gardien seul ne voit pas la rubrique des propriétaires, et l'inverse", async () => {
    auth.role = "sitter";
    const { unmount } = open("account");
    expect(await screen.findByRole("button", { name: "Gardien d'urgence" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Propositions de garde" })).toBeNull();
    unmount();
    auth.role = "owner";
    open("account");
    expect(await screen.findByRole("button", { name: "Propositions de garde" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Gardien d'urgence" })).toBeNull();
  });

  it("l'export contient l'entraide et les sorties, et seulement les lignes du membre", async () => {
    db.tables.small_missions = [{ id: "1", user_id: "moi" }, { id: "2", user_id: "autre" }];
    db.tables.outings = Array.from({ length: 1001 }, (_, i) => ({ id: String(i), organizer_id: "moi" }));
    const out = await buildAccountExport("moi");
    expect(out.help_requests).toEqual([{ id: "1", user_id: "moi" }]);
    expect(out.outings).toHaveLength(1001);
    for (const [key] of EXPORT_SOURCES) expect(out).toHaveProperty(key);
  });

  it("une lecture refusée arrête l'export", async () => {
    db.fail.add("walks");
    await expect(buildAccountExport("moi")).rejects.toThrow("export walks");
  });
});
