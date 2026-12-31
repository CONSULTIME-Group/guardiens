/** Lot PUBL1 (prototype validé le 31/12/2026) : choix de départ, sortie question par question, enfants avec un parent. */
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@/i18n";
import { OUTING_CATEGORIES, activitiesForCategory, OUTING_COPY, OUTING_TITLE_MAX } from "@/lib/outings";
import { composeOutingText, draftFromIdea, EMPTY_EXTRAS, guessCategory, KIDS_WELCOME, weekendDays } from "@/lib/outingStory";
import { OUTING_IDEAS, outingIdeas, readNeed, seasonOf } from "@/lib/publishIdeas";
import { publishVoice } from "@/lib/publishChoices";

(globalThis as any).ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
window.HTMLElement.prototype.scrollIntoView = vi.fn();
window.scrollTo = vi.fn() as never;
const h = vi.hoisted(() => ({ user: { id: "u1", role: "both", firstName: "Claire" }, track: vi.fn(), create: vi.fn(), yes: vi.fn(), groups: true }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: h.user, isAuthenticated: true, loading: false, refreshProfile: vi.fn() }) }));
vi.mock("@/hooks/useOutingsEnabled", () => ({ useOutingsEnabled: () => ({ enabled: true, loading: false, preview: false }) }));
vi.mock("@/hooks/usePerronsEnabled", () => ({ usePerronsEnabled: () => ({ enabled: h.groups, loading: false }) }));
vi.mock("@/lib/analytics", async (o) => ({ ...(await o<object>()), trackEvent: h.track }));
vi.mock("@/lib/perronsData", async (o) => ({ ...(await o<object>()), sayYes: h.yes }));
vi.mock("@/lib/outingsData", async (o) => ({ ...(await o<object>()), createOuting: h.create }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/integrations/supabase/client", () => {
  const ok = Promise.resolve({ data: null, error: null, count: 0 });
  const q: any = new Proxy({}, { get: (_t, k) => (k === "then" ? ok.then.bind(ok) : () => q) });
  return { supabase: { from: () => q, rpc: () => ok, functions: { invoke: () => ok }, auth: { getSession: () => Promise.resolve({ data: { session: null } }), getUser: () => Promise.resolve({ data: { user: null } }) } } };
});

import SortieCreate from "@/pages/SortieCreate";
import PublierV2 from "@/components/home2/PublierV2";

const open = (path: string) => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[path]}><SortieCreate /></MemoryRouter></QueryClientProvider>);
const step = () => screen.getByTestId("publish-shell").dataset.step;
const press = (name: string | RegExp) => fireEvent.click(screen.getAllByRole("button", { name })[0]);
beforeEach(() => { sessionStorage.clear(); h.track.mockClear(); h.create.mockReset(); h.yes.mockReset(); h.groups = true; });

describe("idées", () => {
  it("chaque idée remplit une sortie valable, activité de sa rubrique, sans tiret long", () => {
    expect(new Set(OUTING_IDEAS.map((i) => i.key)).size).toBe(OUTING_IDEAS.length);
    for (const i of OUTING_IDEAS) {
      const d = draftFromIdea(i);
      expect(OUTING_CATEGORIES.some((c) => c.value === d.category), i.key).toBe(true);
      expect(activitiesForCategory(i.category), i.key).toContain(i.activity);
      if (i.activity === "autre") expect((d.activityNote ?? "").length, i.key).toBeGreaterThan(1);
      expect(i.title.length, i.key).toBeLessThanOrEqual(OUTING_TITLE_MAX);
      expect(`${i.title}${i.promise}${i.bring}`, i.key).not.toMatch(/[—–]|voisin/i);
    }
  });
  it("il y a au moins quatre idées en toute saison, même sans connaître la commune", () => {
    for (const s of ["hiver", "printemps", "ete", "automne"] as const) expect(outingIdeas({ season: s, terrains: [], tastes: [], mood: null }).ideas.length, s).toBeGreaterThanOrEqual(4);
    expect(seasonOf("2027-01-05", "97400")).toBe("ete");
  });
  it("la phrase libre mène au bon parcours", () => {
    expect(readNeed("Faire garder mon chien chez quelqu'un")?.kind).not.toBe("sortie");
    expect(readNeed("J'ai besoin d'une ponceuse")?.to).toContain("/petites-missions/creer");
    expect(readNeed("Jouer à la belote")?.to).toContain("/sorties/proposer");
    expect(guessCategory("Une belote chez moi")).toBe("jeux");
  });
});

describe("texte de la sortie", () => {
  it("ce qui rassure s'écrit à la suite ; la pluie seulement dehors", () => {
    const x = { ...EMPTY_EXTRAS, duration: "Deux heures", rain: "On reporte", follow: [KIDS_WELCOME] };
    expect(composeOutingText("on marche", x, true)).toBe("On marche\nComptez deux heures.\nS'il pleut, on reporte.\nEnfants bienvenus, avec un parent.");
    expect(composeOutingText("on joue", x, false)).not.toContain("pleut");
  });
  it("enfants bienvenus avec un parent ; la garde d'enfants reste exclue, nulle part « entre adultes » pour une sortie", () => {
    expect(OUTING_COPY.rules).toMatch(/enfant est bienvenu avec un parent/);
    expect(OUTING_COPY.rules).toMatch(/garde d'enfants/);
    for (const f of ["src/lib/outings.ts", "src/pages/SortieCreate.tsx", "src/components/publier/OutingFlow.tsx"]) expect(readFileSync(f, "utf8"), f).not.toMatch(/entre adultes|réunit des adultes/);
  });
  it("les deux prochains week-ends, à partir de demain", () => {
    expect(weekendDays(new Date(2026, 11, 31)).map((d) => d.value)).toEqual(["2027-01-02", "2027-01-03", "2027-01-09", "2027-01-10"]);
  });
});

describe("parcours", () => {
  it("sans groupes, on commence par l'idée ; rien n'avance sans idée", () => {
    h.groups = false;
    open("/sorties/proposer");
    expect(step()).toBe("quoi");
    press("Continuer");
    expect(step()).toBe("quoi");
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
  });

  it("un jour, une idée, un lieu, des chaises : l'invitation part avec ses précisions", async () => {
    h.create.mockResolvedValue({ slug: "belote", error: null, hint: null });
    open("/sorties/proposer");
    expect(step()).toBe("depart");
    press(/Oui, et j'invite/);
    fireEvent.click(screen.getByTestId("outing-ideas").querySelectorAll("button")[0]);
    const title = screen.getByTestId("invitation").querySelector("h2")!.textContent!;
    expect(OUTING_IDEAS.some((i) => i.title === title)).toBe(true);
    expect(screen.getByTestId("invitation").textContent).not.toContain("Le jour et l'heure,");
    press("Continuer");
    expect(step()).toBe("rdv");
    press("Continuer");
    expect(step()).toBe("rdv");
    press(/^Samedi/);
    press("Chez moi");
    fireEvent.change(document.getElementById("outing-placeLabel")!, { target: { value: "Saint-Just" } });
    fireEvent.change(document.getElementById("outing-city")!, { target: { value: "Lyon" } });
    press("Deux heures");
    press("Continuer");
    expect(step()).toBe("qui");
    press(KIDS_WELCOME);
    press("Continuer");
    expect(step()).toBe("relire");
    expect(h.create).not.toHaveBeenCalled();
    press("Inviter");
    await waitFor(() => expect(h.create).toHaveBeenCalledTimes(1));
    const row = h.create.mock.calls[0][0];
    expect(row.title).toBe(title);
    expect(row.description).toContain("Enfants bienvenus, avec un parent.");
    expect(row.description).toContain("Comptez deux heures.");
    expect(sessionStorage.getItem("guardiens_sortie_en_cours:u1")).toBeNull();
  });

  it("juste envie : la réponse part au groupe, aucune sortie n'est créée, et ce n'est pas un abandon", async () => {
    h.yes.mockResolvedValue({ ok: true, state: "waiting", slug: "belote-lyon" });
    const { unmount } = open("/sorties/proposer");
    press(/Pas encore, j'ai juste envie/);
    expect(step()).toBe("envie");
    fireEvent.click(screen.getByTestId("outing-ideas").querySelectorAll("button")[0]);
    press("J'en ai envie");
    await waitFor(() => expect(step()).toBe("note"));
    expect(screen.getByRole("link", { name: "Voir mon envie" }).getAttribute("href")).toBe("/perron/belote-lyon");
    expect(h.create).not.toHaveBeenCalled();
    unmount();
    expect(h.track.mock.calls.some(([e]) => e === "outing_form_abandoned")).toBe(false);
  });
});

describe("choix de départ", () => {
  it("les animaux par leur prénom, et la phrase libre", () => {
    expect(publishVoice("garde", { pets: ["Moka"], sitterOnly: false })).toContain("Moka préfère rester");
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><PublierV2 userId="u1" space="owner" outingsOpen sitterOnly={false} /></MemoryRouter></QueryClientProvider>);
    press("Jouer à la belote");
    expect(screen.getByTestId("publish-answer").querySelector("a")!.getAttribute("href")).toContain("/sorties/proposer");
  });
});
