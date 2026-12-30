import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

// Lot REG2 (30/12/2026) : six rubriques, une seule page d'emails, les anciennes adresses gardées.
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
      update: (row: any) => { db.upserts.push({ table, row }); return q; },
      upsert: async (row: any) => { db.upserts.push({ table, row }); return { error: null }; },
      then: (ok: any, ko: any) => Promise.resolve(result()).then(ok, ko),
    };
    return q;
  };
  return {
    supabase: {
      from: query,
      rpc: async (name: string, args: any) => { db.rpcs.push({ name, args }); return { data: db.rpcData[name] ?? null, error: db.fail.has(name) ? { message: "refus" } : null }; },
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
      cache[auth.role] ??= { user: { id: "moi", email: "moi@exemple.fr", role: auth.role }, activeRole: "owner", switchRole: vi.fn(), logout: vi.fn(), refreshProfile: vi.fn() };
      return cache[auth.role];
    },
  };
});
vi.mock("@/components/settings/PushNotificationsSection", () => ({ default: () => null }));
vi.mock("@/components/settings/AdminTeamAlertsSection", () => ({ default: () => null }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: true }) }));
vi.mock("@/hooks/useKeysGrades", () => ({ useKeysEnabled: () => ({ enabled: false }), useGradeSetting: () => ({}) }));
vi.mock("@/contexts/ThemeContext", () => ({ useTheme: () => ({ theme: "light", setTheme: vi.fn() }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
const outing = vi.hoisted(() => ({ pref: { enabled: true, radius: "5" } as any, saved: [] as any[] }));
vi.mock("@/lib/outingsData", () => ({ fetchMyOutingAlertPreference: async () => outing.pref, saveMyOutingAlertPreference: async (p: any) => { outing.saved.push(p); return true; } }));
const screenSize = vi.hoisted(() => ({ phone: false }));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => screenSize.phone }));

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Settings from "@/pages/Settings";
import EmailPreferences from "@/pages/EmailPreferences";
import { FORMER_SECTIONS, resolveSection } from "@/components/settings/rubrics";
import { emailSettingsArgs, readEmailSettings } from "@/components/settings/emailSettings";
import { Routes, Route } from "react-router-dom";

const open = (query: string) => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[`/settings${query}`]}><Settings /></MemoryRouter></QueryClientProvider>);
const ALL_ON = { user_id: "moi", product_emails: true, alert_emails: true, digest_emails: true, new_mission_digest: true, sit_alert_frequency: "immediate", mutual_aid_frequency: "weekly", nearby_daily_digest: true, nearby_daily_radius_km: 100 };
const zone = { id: "z", user_id: "moi", label: "Maison", zone_type: "rayon", city: "Annecy", radius_km: 30, alert_types: ["gardes"], heure_envoi: "18:00", frequence: "hebdo", active: true };
const upserts = () => db.rpcs.filter((r) => r.name === "upsert_my_email_preferences").map((r) => r.args);

beforeEach(() => {
  db.tables = { email_preferences: [ALL_ON] }; db.fail.clear(); db.rpcs = []; db.rpcData = {}; db.upserts = []; db.identities = []; db.resets = [];
  auth.role = "both"; screenSize.phone = false; outing.pref = { enabled: true, radius: "5" }; outing.saved = [];
});

describe("REG2, rubriques", () => {
  it("toute ancienne adresse mène à une rubrique, et son groupe existe à l'écran", async () => {
    for (const [param, target] of Object.entries(FORMER_SECTIONS)) {
      const { unmount, container } = open(`?section=${param}`);
      await waitFor(() => expect(container.querySelector(`#reglages-${target.group}`), param).not.toBeNull());
      await waitFor(() => expect(document.activeElement?.id, param).toBe(`reglages-${target.group}`));
      unmount();
    }
    for (const known of ["account", "security", "spaces", "notifications", "privacy", "installation", "help", "danger"]) expect(resolveSection(known).rubric).toBe(known);
    expect(resolveSection("constructor").rubric).toBeNull();
  });

  it("téléphone : la liste d'abord, puis la rubrique et son retour", async () => {
    screenSize.phone = true;
    open("");
    const list = await screen.findByTestId("settings-section-list");
    expect(list.querySelectorAll("nav button")).toHaveLength(6);
    fireEvent.click(screen.getAllByRole("button", { name: /^Mes espaces/ }).at(-1)!);
    expect(await screen.findByRole("heading", { level: 1, name: "Mes espaces" })).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("settings-back-to-list"));
    expect(await screen.findByTestId("settings-section-list")).toBeInTheDocument();
  });

  it("une invitation à vérifier son identité ouvre la page Identité", async () => {
    open("?section=security&src=alma");
    expect(await screen.findByRole("heading", { level: 1, name: "Votre identité" })).toBeInTheDocument();
  });

  it("chaque espace voit ses réglages", async () => {
    auth.role = "sitter";
    const { unmount } = open("?section=spaces");
    expect(await screen.findByText("Gardien d'urgence", { selector: "h2" })).toBeInTheDocument();
    expect(screen.queryByText("Quand vous faites garder")).toBeNull();
    unmount();
    auth.role = "owner";
    open("?section=spaces");
    await screen.findByRole("switch", { name: "Je fais garder" });
    expect(screen.queryByText("Gardien d'urgence", { selector: "h2" })).toBeNull();
  });

  it("l'adresse des anciens emails ouvre Emails et alertes", async () => {
    render(<MemoryRouter initialEntries={["/email-preferences"]}><Routes><Route path="/email-preferences" element={<EmailPreferences />} /><Route path="/settings" element={<Settings />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading", { level: 1, name: "Emails et alertes" })).toBeInTheDocument();
  });
});

describe("REG2, emails", () => {
  const radio = (group: string, name: string | RegExp) => {
    const g = screen.getByRole("radiogroup", { name: group });
    return [...g.querySelectorAll("label")].find((l) => (typeof name === "string" ? l.textContent === name : name.test(l.textContent ?? "")))!.querySelector("input")!;
  };

  it("une famille coupée depuis un email se lit « Jamais »", async () => {
    db.tables.email_preferences = [{ ...ALL_ON, product_emails: false, alert_emails: false, digest_emails: false }];
    open("?section=notifications");
    await screen.findByRole("radiogroup", { name: "Gardes" });
    for (const g of ["Gardes", "Coups de main", "Conseils et rappels d'avis"]) expect(radio(g, "Jamais"), g).toBeChecked();
    expect(radio("Messages", "Un par demi-heure")).toBeChecked();
  });

  it("couper les conseils laisse les gardes et les coups de main, et garde la distance", async () => {
    db.tables.email_preferences = [{ ...ALL_ON, nearby_daily_digest: false, nearby_daily_radius_km: 50 }];
    open("?section=notifications");
    await screen.findByRole("radiogroup", { name: "Gardes" });
    fireEvent.click(radio("Conseils et rappels d'avis", "Jamais"));
    await waitFor(() => expect(upserts()).toHaveLength(1));
    expect(upserts()[0]).toEqual({ p_product: false, p_alert: true, p_digest: true, p_new_mission_digest: true, p_nearby_daily_digest: false, p_nearby_daily_radius_km: 50, p_sit_alert_frequency: "immediate", p_mutual_aid_frequency: "weekly" });
  });

  it("aucun argument ne part vide : la fonction le remplacerait par sa valeur de départ", () => {
    for (const row of [null, ALL_ON, { ...ALL_ON, alert_emails: false }, { ...ALL_ON, sit_alert_frequency: "weekly" }]) {
      for (const [k, v] of Object.entries(emailSettingsArgs(readEmailSettings(row)))) expect(v, k).not.toBeNull();
    }
  });

  it("un réglage de messages ne touche jamais aux emails d'annonces", async () => {
    db.tables.email_preferences = [{ ...ALL_ON, product_emails: false }];
    open("?section=notifications");
    await screen.findByRole("radiogroup", { name: "Gardes" });
    fireEvent.click(radio("Messages", "Jamais"));
    await waitFor(() => expect(db.upserts).toHaveLength(1));
    expect(db.upserts[0].row).toMatchObject({ email_messages: false, message_email_delay: "30min" });
    expect(db.upserts[0].row).not.toHaveProperty("product_emails");
    expect(upserts()).toHaveLength(0);
  });

  it("« Garder seulement mes échanges » coupe le reste, sorties comprises, sans toucher aux échanges", async () => {
    open("?section=notifications");
    await screen.findByRole("radiogroup", { name: "Sorties" });
    fireEvent.click(screen.getByRole("button", { name: "Garder seulement mes échanges" }));
    await waitFor(() => expect(outing.saved).toEqual([{ enabled: false, radius: "5" }]));
    expect(upserts()[0]).toMatchObject({ p_product: false, p_alert: false, p_digest: false });
    expect(db.rpcs.map((r) => r.name)).not.toContain("lift_my_unsubscribe");
    expect(db.upserts).toHaveLength(0);
  });

  it("dire quels emails on ouvre : relu en base, enregistré au toucher, sans toucher au reste (EML5)", async () => {
    db.tables.email_preferences = [{ ...ALL_ON, open_tracking: true }];
    open("?section=notifications");
    const control = await screen.findByRole("switch", { name: "Nous dire quels emails vous ouvrez" });
    expect(control).toBeChecked();
    fireEvent.click(control);
    await waitFor(() => expect(db.upserts).toEqual([{ table: "email_preferences", row: { open_tracking: false } }]));
    await waitFor(() => expect(control).not.toBeChecked());
    expect(upserts()).toHaveLength(0);
  });

  it("un enregistrement refusé remet l'état réel", async () => {
    db.fail.add("upsert_my_email_preferences");
    open("?section=notifications");
    await screen.findByRole("radiogroup", { name: "Coups de main" });
    fireEvent.click(radio("Coups de main", "Jamais"));
    await waitFor(() => expect(upserts()).toHaveLength(1));
    await waitFor(() => expect(radio("Coups de main", "Le mardi")).toBeChecked());
  });

  it("une panne de lecture n'ouvre aucun réglage d'annonces", async () => {
    db.fail.add("email_preferences");
    open("?section=notifications");
    expect(await screen.findByText(/n'ont pas pu s'afficher/)).toBeInTheDocument();
    expect(screen.queryByRole("radiogroup", { name: "Gardes" })).toBeNull();
  });

  it("téléphone : toucher une ligne montre les choix sans rien enregistrer", async () => {
    screenSize.phone = true;
    open("?section=notifications");
    fireEvent.click(await screen.findByRole("button", { name: /^Gardes/ }));
    expect(screen.getByRole("radio", { name: "Dès qu'une annonce paraît" })).toBeChecked();
    expect(upserts()).toHaveLength(0);
    fireEvent.click(screen.getByRole("radio", { name: "Un seul email, le mercredi" }));
    await waitFor(() => expect(upserts()[0]).toMatchObject({ p_sit_alert_frequency: "weekly", p_alert: true, p_nearby_daily_digest: false }));
  });
});

describe("REG2, lieux", () => {
  it("changer la distance d'un lieu garde sa ville, son horaire et son rythme", async () => {
    db.tables.alert_preferences = [zone];
    open("?section=alerts");
    fireEvent.click(await screen.findByRole("button", { name: "Modifier Annecy · 30 km" }));
    fireEvent.click(screen.getByRole("button", { name: "50 km" }));
    await waitFor(() => expect(db.upserts).toEqual([{ table: "alert_preferences", row: { radius_km: 50 } }]));
  });

  it("« Gardes » sur Jamais : les lieux se disent en pause", async () => {
    db.tables.alert_preferences = [zone];
    db.tables.email_preferences = [{ ...ALL_ON, alert_emails: false }];
    open("?section=alerts");
    expect(await screen.findByTestId("zones-paused")).toBeInTheDocument();
  });
});

describe("REG2, départ", () => {
  it("une garde prévue est nommée avec ses dates, et passe avant une candidature", async () => {
    db.rpcData.get_my_applications = [
      { status: "pending", sit_status: "published", sit_id: "b", sit_start_date: "2027-01-01", sit_end_date: "2027-01-02", sit_city: "Lyon" },
      { status: "accepted", sit_status: "confirmed", sit_id: "a", sit_start_date: "2027-02-12", sit_end_date: "2027-02-19", sit_city: "Annecy" },
    ];
    open("?section=danger");
    expect(await screen.findByText(/Du 12 au 19 février 2027, à Annecy/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir cette garde" })).toHaveAttribute("href", "/sits/a");
    expect(screen.queryByRole("button", { name: "Supprimer mon compte" })).toBeNull();
  });
});
