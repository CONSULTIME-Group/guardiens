/**
 * Lot CLE16 (27/12/2026) : le centre de récompenses, joué en entier tel que la route le monte.
 * Quatre situations (gardien, propriétaire sans annonce, garde finie, Visage connu), un seul bouton
 * peint, les lignes à ouvrir et la visite d'Alma.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const G = { level: 1, sitter_level: 1, owner_level: 1, points: 50, facts: 0, families: 0, published: false, owner_sits: 0, returning_sitter: false, active_weeks: 1, commune: "Lyon", show_grade: true };
const CODES: Array<[string, string]> = [["poules_gardees", "Les poules gardées"], ["cle_confiee", "La clé confiée"], ["gamelle_a_son_nom", "La gamelle à son nom"], ["chien_garde", "Le chien gardé"], ["laisse_et_chemin", "La laisse et le chemin"], ["retour_maison", "Le retour à la maison"]];
const quest = (code: string, over = {}) => ({ id: code, code, rank: 1, status: "open", title: code, why: "Près de chez vous.", points: 15, cta_label: "Voir", cta_href: "/search", context: null, ...over });
const st = vi.hoisted(() => ({ role: "sitter", rpc: {} as Record<string, unknown>, tables: {} as Record<string, unknown>, fail: new Set<string>() }));

vi.mock("@/integrations/supabase/client", () => {
  const chain = (t: string): unknown => { const c: unknown = new Proxy(() => c, { get: (_t, k) => (k === "then" ? (r: (v: unknown) => void) => r(st.fail.has(t) ? { data: null, error: { message: "x" } } : { data: st.tables[t] ?? null, error: null }) : () => c) }); return c; };
  return { supabase: { rpc: async (fn: string) => ({ data: st.rpc[fn] ?? null, error: null }), from: (t: string) => chain(t) } };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", firstName: "camille" }, activeRole: st.role }) }));
vi.mock("@/hooks/useAdmin", () => ({ useAdmin: () => ({ isAdmin: false, loading: false }) }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: true, loading: false }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/lib/batchedReads", async (orig) => ({ ...(await orig<typeof import("@/lib/batchedReads")>()), publicProfilesLoader: { rows: async () => ({ data: [{ id: "u2", first_name: "paul" }], error: null }) } }));

import Recompenses from "@/pages/Recompenses";

const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

beforeEach(() => {
  document.documentElement.setAttribute("data-look", "pinceau");
  window.scrollTo = vi.fn() as never;
  window.localStorage.clear();
  st.role = "sitter";
  st.fail = new Set();
  st.rpc = {
    keys_my_grade: { ...G },
    keys_my_rewards: { cards: CODES.map(([code, titre]) => ({ code, famille: "garder", titre, condition: `Condition ${code}`, points: 10, earned: false, earned_at: null, new: false, shown: false })), stamps: [], show_stamps: true },
    keys_my_menagerie: { sitter: null, owner: null, show_menagerie: true },
    keys_my_quests: { week_start: "2026-12-21", next_week: "2026-12-28", series: 0, quests: [quest("fetes_postuler")] },
    keys_my_coin: { guide_slug: "lyon", city: "Lyon", region: "auvergne_rhone_alpes", season_start: "2026-12-01", season_target: 6, season_done: 0, season_reached: false, mine: 0, season_stamp: false },
  };
  st.tables = {
    profiles: { id: "u1", profile_completion: 80, identity_verified: true },
    keys_actions: [["candidature", 2], ["premiere_annonce", 40], ["avis_depose", 10], ["identite_verifiee", 30], ["profil_60", 20], ["invitations_3", 10], ["garde_realisee", 30]].map(([code, points]) => ({ code, points, cap_count: null, cap_period: null, active: true })),
    applications: [], sits: [], reviews: [],
  };
});
afterEach(() => { cleanup(); document.documentElement.removeAttribute("data-look"); window.location.hash = ""; });

async function open(path = "/recompenses") {
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[path]}><Recompenses /></MemoryRouter></QueryClientProvider>);
  const step = await screen.findByTestId("next-step");
  await screen.findByTestId("cards-section");
  return step;
}
const title = () => screen.getByTestId("grade-card-title").textContent;
const painted = () => [...document.querySelectorAll('[data-look-btn="pinceau"]')].map((b) => [b.textContent, b.getAttribute("href")]);

describe("CLE16 : un seul prochain pas, selon la situation", () => {
  it("gardien au grade 1 : postuler, avec les points du geste de la semaine", async () => {
    const step = await open();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Centre de récompenses");
    expect(title()).toBe("Plus qu'un geste et la clé est à votre nom");
    expect(step.textContent).toContain("Votre geste de la semaine, +17 points");
    expect(painted()).toEqual([["Voir les gardes", "/search"]]);
    expect(screen.getByTestId("next-step-second").getAttribute("href")).toBe("/balades/partager");
  });
  it("propriétaire sans annonce : publier ses dates", async () => {
    st.role = "owner";
    const step = await open();
    expect(step.textContent).toContain("Votre prochain pas, +40 points");
    expect(painted()).toEqual([["Publier mon annonce", "/sits/create"]]);
    expect(screen.getByText("Le retour à la maison")).toBeTruthy();
  });
  it("propriétaire dont l'annonce est en ligne : la proposer à trois gardiens", async () => {
    st.role = "owner";
    st.tables.sits = [{ id: "s9", status: "published", start_date: day(20), end_date: day(25), user_id: "u1", applications: [] }];
    await open();
    expect(painted()).toEqual([["Voir mon annonce", "/sits/s9"]]);
  });
  it("garde finie : l'avis passe en tête, seul", async () => {
    st.tables.applications = [{ id: "a", status: "accepted", sit: { id: "s1", status: "completed", start_date: day(-9), end_date: day(-3), user_id: "u2" } }];
    const step = await open();
    expect(title()).toBe("Vos deux avis, et la clé est à votre nom");
    expect(step.textContent).toContain("Racontez votre garde chez Paul");
    expect(painted()).toEqual([["Laisser mon avis", "/review/s1"]]);
    expect(screen.queryByTestId("next-step-second")).toBeNull();
  });
  it.each([["avis déjà laissé", [{ sit_id: "s1" }], false], ["avis illisibles", null, true]])("garde finie, %s : aucun rappel", async (_n, reviews, fail) => {
    st.tables.applications = [{ id: "a", status: "accepted", sit: { id: "s1", status: "completed", start_date: day(-9), end_date: day(-3), user_id: "u2" } }];
    st.tables.reviews = reviews;
    if (fail) st.fail.add("reviews");
    await open();
    expect(painted()).toEqual([["Voir les gardes", "/search"]]);
  });
  it("Visage connu : trois jauges vers la clé suivante, le profil public en lien", async () => {
    st.rpc.keys_my_grade = { ...G, level: 2, points: 95, facts: 1, active_weeks: 2 };
    await open();
    expect(title()).toBe("Visage connu");
    expect(within(screen.getByTestId("grade-criteria")).getAllByRole("progressbar").map((b) => `${b.getAttribute("aria-valuenow")}/${b.getAttribute("aria-valuemax")}`)).toEqual(["95/150", "1/3", "2/4"]);
    expect(screen.getByTestId("next-step-second").getAttribute("href")).toBe("/gardiens/u1");
  });
  it("sans identité vérifiée : la garde reste l'action, l'identité est le lien, le titre dit vrai", async () => {
    st.rpc.keys_my_grade = { ...G, points: 20 };
    st.tables.profiles = { id: "u1", profile_completion: 80, identity_verified: false };
    await open();
    expect(title()).toBe("Une garde notée et la clé est à votre nom");
    expect(painted()).toEqual([["Voir les gardes", "/search"]]);
    expect(screen.getByTestId("next-step-second").textContent).toBe("Vérifier mon identité, +30 points");
  });
  it("gardien au profil incomplet : le profil d'abord, il ouvre les candidatures", async () => {
    st.rpc.keys_my_grade = { ...G, points: 0 };
    st.tables.profiles = { id: "u1", profile_completion: 30, identity_verified: false };
    await open();
    expect(title()).toBe("Votre première clé vous attend");
    expect(painted()).toEqual([["Compléter mon profil", "/profile"]]);
  });
  it("un geste de la semaine sans suite (parrainage, question) reste hors de la page ; un geste fait se dit", async () => {
    (st.rpc.keys_my_quests as { quests: unknown[] }).quests = [quest("parrainage"), quest("profil_complet", { status: "done", rank: 2 })];
    const step = await open();
    expect(step.textContent).not.toContain("parrainage");
    expect(screen.getByTestId("week-done").textContent).toBe("Geste de la semaine fait. Le prochain arrive lundi 28 décembre.");
  });
  it("grade illisible : la page le dit et propose de réessayer", async () => {
    st.rpc.keys_my_grade = null;
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><Recompenses /></MemoryRouter></QueryClientProvider>);
    expect((await screen.findByRole("alert")).textContent).toContain("Votre clé n'a pas pu être lue.");
  });
});

describe("CLE16 : les six clés, les cartes, les lignes", () => {
  it("six clés visibles d'emblée, la sienne et la suivante signalées", async () => {
    await open();
    const rows = within(screen.getByTestId("six-cles-list")).getAllByRole("listitem");
    expect(rows).toHaveLength(6);
    expect(rows[0].textContent).toContain("Vous êtes ici");
    expect(rows[1].textContent).toContain("Votre prochaine clé");
    expect(rows[3].textContent).toContain("6 gestes confirmés, dont 2 gardes notées");
  });
  it("quatre cartes proches, puis toutes ; le choix pour le profil s'ouvre avec elles", async () => {
    const r = st.rpc.keys_my_rewards as { cards: Array<{ code: string; earned: boolean }> };
    r.cards[0].earned = true;
    await open();
    expect(document.querySelectorAll('[data-testid^="reward-card-"]')).toHaveLength(4);
    expect(screen.queryByTestId("reward-card-profile-poules_gardees")).toBeNull();
    fireEvent.click(screen.getByTestId("cards-toggle-all"));
    expect(screen.getByTestId("reward-card-profile-poules_gardees")).toBeTruthy();
    expect(screen.getByText("Condition retour_maison")).toBeTruthy();
  });
  it("le défi du coin attend son premier geste ; la ménagerie, son premier animal", async () => {
    await open();
    expect(screen.queryByTestId("rewards-row-coin")).toBeNull();
    expect(screen.queryByTestId("rewards-row-menagerie")).toBeNull();
    fireEvent.click(within(screen.getByTestId("rewards-row-guide-points")).getByRole("button"));
    expect(screen.getByText("Garde réalisée")).toBeTruthy();
  });
  it("l'adresse #guide-points ouvre sa ligne", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    window.location.hash = "#guide-points";
    await open();
    expect(screen.getByTestId("carnet-bareme")).toBeTruthy();
  });
  it("l'avis Trustpilot : une phrase pour les membres actifs, rangée après le clic", async () => {
    const tab = vi.spyOn(window, "open").mockReturnValue(null);
    await open();
    expect(screen.queryByTestId("trustpilot-line")).toBeNull();
    cleanup();
    st.tables.profiles = { ...(st.tables.profiles as object), sits: [{ id: "s" }] };
    await open();
    fireEvent.click(await screen.findByTestId("trustpilot-line-cta"));
    expect(tab).toHaveBeenCalledWith("https://fr.trustpilot.com/evaluate/guardiens.fr", "_blank", "noopener,noreferrer");
    expect(screen.queryByTestId("trustpilot-line")).toBeNull();
  });
  it("« De vraies récompenses arrivent » a quitté la page", async () => {
    await open();
    expect(document.body.textContent).not.toContain("De vraies récompenses");
  });
});

describe("CLE16 : visite d'Alma", () => {
  const STEPS = ["cle", "prochain-pas", "six-cles", "cartes", "coin", "collection"];
  const play = async (keys: string[]) => {
    for (const [i, key] of keys.entries()) {
      // Laisse passer le retrait de ?visite=1 et les recadrages de l'étape.
      await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
      const bubble = await screen.findByTestId("keys-tour-bubble");
      expect(bubble.getAttribute("data-step")).toBe(key);
      expect(bubble.textContent).toContain(`${i + 1} sur ${keys.length}`);
      fireEvent.click(screen.getByTestId("keys-tour-next"));
    }
    expect(screen.getByTestId("keys-tour-end-action").textContent).toBe("Voir mon prochain pas");
  };
  it("lancée par l'annonce ou l'email, le défi démarré : six étapes, jusqu'au bout", async () => {
    (st.rpc.keys_my_coin as { season_done: number }).season_done = 2;
    await open("/recompenses?visite=1");
    await screen.findByTestId("keys-tour-bubble", {}, { timeout: 3000 });
    await play(STEPS);
  });
  it("relancée depuis la page, sans défi : cinq étapes", async () => {
    await open();
    fireEvent.click(screen.getByTestId("rewards-relaunch-tour"));
    await play(STEPS.filter((k) => k !== "coin"));
  });
});
