/** Lot POST2 : la fenêtre « le gardien écrit », de l'ouverture à l'envoi. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const h = vi.hoisted(() => ({ rec: null as any, on: true, events: [] as { name: string; meta: any }[], invoke: vi.fn(), sent: [] as any[] }));

vi.mock("@/integrations/supabase/client", async () => {
  const m = await import("../p1b/supabaseRecorder");
  h.rec = m.createRecorder();
  const supabase: any = m.createSupabaseMock(h.rec, "00000000-0000-4000-8000-000000000001");
  supabase.functions = { invoke: h.invoke };
  const from = supabase.from.bind(supabase);
  supabase.from = (table: string) => {
    const q = from(table);
    return { select: q.select, update: q.update, delete: q.delete, upsert: q.upsert, insert: (row: any) => { h.sent.push({ table, row }); return q.insert(row); } };
  };
  return { supabase };
});
vi.mock("@/contexts/AuthContext", () => {
  const user = { id: "00000000-0000-4000-8000-000000000001", role: "sitter", firstName: "Léa", profileCompletion: 45 };
  return { useAuth: () => ({ user, activeRole: "sitter", isAuthenticated: true, loading: false, refreshProfile: async () => {} }) };
});
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: h.on, appliesSince: null, loading: false }) }));
vi.mock("@/hooks/useAccessLevel", () => ({ useAccessLevel: () => ({ identityRecommended: false, level: 2, canApplyGuards: true }) }));
vi.mock("@/lib/moderation", () => ({ moderateContent: async () => ({ status: "ok" }), describeRetainedText: () => "", RETENTION_TITLE: { application: "" } }));
vi.mock("@/lib/analytics", () => ({
  trackEvent: async (name: string, o?: any) => { h.events.push({ name, meta: o?.metadata }); },
  trackFirstAction: async () => {},
}));

import { fixtures } from "../p1b/supabaseRecorder";
import ApplicationModal from "@/components/sits/ApplicationModal";
import { sitAsks } from "@/lib/fiche1";

const askOptions = sitAsks({ petSpecies: ["cat", "cat"], hasRoutine: false, hasHouseDescription: true });
const settle = async () => { for (let i = 0; i < 12; i++) await act(async () => { await new Promise((r) => setTimeout(r, 5)); }); };
async function mount(extra: Record<string, unknown> = {}) {
  render(
    <MemoryRouter>
      <ApplicationModal open onOpenChange={() => {}} sitId="s1" ownerId="o1" ownerFirstName="claire" petNames={["Moka", "Nougat"]}
        petSpecies={["cat", "cat"]} askOptions={askOptions} city="Annecy" startDate="13 février 2090" endDate="20 février 2090" onSuccess={() => {}} {...extra} />
    </MemoryRouter>,
  );
  await settle();
}
const box = () => screen.getByLabelText("Votre mot") as HTMLTextAreaElement;
const tap = async (name: string | RegExp) => { await act(async () => { fireEvent.click(screen.getByRole("button", { name })); }); await settle(); };
const write = (t: string) => fireEvent.change(box(), { target: { value: t } });
const application = () => h.sent.find((s) => s.table === "applications")?.row.message;
const MOT = "J'ai garder les chats de ma sœur 10 ans et ils me manque.";
const RELU = "J'ai gardé les chats de ma sœur pendant dix ans, et ils me manquent.";

describe("POST2, la fenêtre", () => {
  beforeEach(() => {
    h.on = true; h.events.length = 0; h.sent.length = 0; h.invoke.mockReset(); sessionStorage.clear();
    for (const k of Object.keys(fixtures)) delete fixtures[k];
    Object.assign(fixtures, { sits: [{ status: "published", accepting_applications: true, max_applications: 10 }], applications: [{ id: "a1" }], profiles: [{ first_name: "Léa", city: "Chambéry", avatar_url: "x" }] });
  });
  afterEach(cleanup);

  it("s'ouvre vide, sans réponse cochée ni aide d'Alma", async () => {
    await mount();
    expect(box().value).toBe("");
    expect(box().placeholder).toBe("Qui êtes-vous ? Avez-vous l'habitude des chats ? Qu'est-ce qui vous donne envie de garder Moka et Nougat ?");
    expect(document.querySelectorAll('[aria-pressed="true"]')).toHaveLength(0);
    expect(screen.queryByTestId("letter-alma")).toBeNull();
    expect(h.events.filter((e) => e.name === "application_letter_opened")).toHaveLength(1);
  });

  it("sans animaux, ne parle pas d'animaux", async () => {
    await mount({ petNames: [], petSpecies: [], askOptions: [] });
    expect(box().placeholder).toBe("Qui êtes-vous ? Qu'est-ce qui vous donne envie de faire cette garde ?");
    expect(screen.queryByText("Vos questions à Claire")).toBeNull();
  });

  it("envoie le mot et les réponses en un seul texte", async () => {
    await mount();
    write("J'aime les chats.");
    await tap("Oui, toutes"); await tap("Deux personnes"); await tap("En voiture"); await tap("Le quotidien des chats");
    await tap("Envoyer ma candidature");
    expect(application()).toBe("Bonjour Claire,\n\nJ'aime les chats.\n\nJe suis libre du 13 au 20 février 2090. Nous venons à deux, en voiture, depuis Chambéry. J'aimerais en savoir plus sur le quotidien de vos chats (repas, soins, habitudes).");
    expect(h.events.find((e) => e.name === "application_letter_sent")?.meta).toMatchObject({ note_length: 17, answers: 4, alma: false });
    expect(sessionStorage.getItem("guardiens_application_note:s1")).toBeNull();
  });

  it("sans un mot : une invitation, puis le second appui envoie", async () => {
    await mount();
    await tap("Envoyer ma candidature");
    expect(screen.getByTestId("letter-nudge").textContent).toContain("Une phrase suffit");
    expect(application()).toBeUndefined();
    await tap("Envoyer ma candidature");
    expect(application()).toBe("Bonjour Claire,\n\nJe vous propose ma candidature pour cette garde.");
  });

  it("Alma relit le mot écrit ; le gardien prend sa version, puis peut revenir à la sienne", async () => {
    h.invoke.mockResolvedValue({ data: { version: RELU, question: "Serez-vous là en soirée ?" }, error: null });
    await mount();
    write(MOT);
    await tap("Demander à Alma de relire mon mot");
    expect(h.invoke).toHaveBeenCalledWith("rework-application-note", { body: { sit_id: "s1", text: MOT } });
    expect(box().value).toBe(MOT);
    expect(screen.getByTestId("letter-version").textContent).toBe(RELU);
    expect(screen.getByTestId("letter-question").textContent).toBe("Alma vous demande : Serez-vous là en soirée\u00a0?");
    await tap("Prendre cette version");
    expect(box().value).toBe(RELU);
    await tap("Revenir à la mienne");
    expect(box().value).toBe(MOT);
  });

  it("garder son mot, ou une fonction absente : le mot ne bouge pas", async () => {
    h.invoke.mockResolvedValueOnce({ data: { version: RELU }, error: null }).mockResolvedValueOnce({ data: null, error: new Error("404") });
    await mount();
    write(MOT);
    await tap("Demander à Alma de relire mon mot");
    await tap("Garder mon mot");
    expect(h.events.find((e) => e.name === "application_note_choice")?.meta.choice).toBe("mine");
    await tap("Demander à Alma de relire mon mot");
    expect(screen.getByTestId("letter-review").textContent).toContain("Votre mot est prêt à partir.");
    expect(box().value).toBe(MOT);
  });

  it("reprend le mot et les réponses après un départ", async () => {
    await mount();
    write("Un mot commencé"); await tap("En famille");
    cleanup();
    await mount();
    expect(box().value).toBe("Un mot commencé");
    expect(screen.getByRole("button", { name: "En famille" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("interrupteur éteint, ou texte commencé avant : l'ancienne fenêtre", async () => {
    h.on = false;
    await mount();
    expect(screen.queryByTestId("written-letter")).toBeNull();
    cleanup();
    h.on = true;
    sessionStorage.setItem("guardiens_application_draft:s1", "Mon ancien texte");
    await mount();
    expect(screen.queryByTestId("written-letter")).toBeNull();
    expect(screen.getByDisplayValue("Mon ancien texte")).toBeTruthy();
  });
});
