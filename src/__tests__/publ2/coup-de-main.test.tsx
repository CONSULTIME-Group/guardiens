/** Lot PUBL2 : le coup de main, une question à la fois. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@/i18n";
import { composeNeedText, detailLines, guessNeedKind, NEED_DETAILS, NEED_IDEAS, NEED_KINDS, needIdeas, needRemark, sitModeOfDetail, whenLines, type NeedKind } from "@/lib/needStory";
import { hasMoneyMention } from "@/lib/missionContentGuards";
import { isChildCareRequest } from "@/lib/missionChildCare";
import { detectContactDetails } from "@/lib/contactDetails";

window.scrollTo = vi.fn() as never;
window.HTMLElement.prototype.scrollIntoView = vi.fn();
const h = vi.hoisted(() => ({ insert: vi.fn(), toast: vi.fn(), track: vi.fn(), user: { id: "u1", firstName: "Claire", role: "both" } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: h.user, switchRole: vi.fn() }) }));
vi.mock("@/hooks/useAccessLevel", () => ({ useAccessLevel: () => ({ profileCompletion: 100, identityRecommended: false, loading: false }), MIN_COMPLETION_TO_APPLY: 30 }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: h.toast }) }));
vi.mock("@/lib/analytics", async (o) => ({ ...(await o<object>()), trackEvent: h.track, trackFirstAction: vi.fn() }));
vi.mock("@/lib/myProfile", async (o) => ({ ...(await o<object>()), useMyProfile: () => ({ data: PROFILE }) }));
vi.mock("@/lib/missionPlace", async (o) => ({ ...(await o<object>()), resolveMissionCoords: () => Promise.resolve({ lat: 45, lng: 4 }) }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
const PROFILE = vi.hoisted(() => ({ city: "Lyon", postal_code: "69005", country: "FR" }));
vi.mock("@/integrations/supabase/client", () => {
  const ok = Promise.resolve({ data: null, error: null, count: 0 });
  const q: any = new Proxy({}, { get: (_t, k) => (k === "then" ? ok.then.bind(ok) : k === "insert" ? (row: unknown) => { h.insert(row); return q; } : () => q) });
  return { supabase: { from: () => q, rpc: () => ok, functions: { invoke: () => ok }, storage: { from: () => q }, auth: { getSession: () => Promise.resolve({ data: { session: null } }) } } };
});
import CreateSmallMission from "@/pages/CreateSmallMission";

const open = (path = "/petites-missions/creer") => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[path]}><CreateSmallMission /></MemoryRouter></QueryClientProvider>);
const step = () => screen.getByTestId("publish-shell").dataset.step;
const press = (name: string | RegExp) => fireEvent.click(screen.getAllByRole("button", { name })[0]);
const write = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
beforeEach(() => { h.insert.mockClear(); h.toast.mockClear(); });

describe("idées et réponses", () => {
  it("les idées passent les règles de l'entraide et retrouvent leur sujet", () => {
    for (const i of NEED_IDEAS) {
      expect(i.text.length, i.text).toBeGreaterThanOrEqual(10);
      expect(i.text.length, i.text).toBeLessThanOrEqual(100);
      expect(guessNeedKind(i.text), i.text).toBe(i.kind);
      expect(hasMoneyMention(i.text, null, null), i.text).toBe(false);
      expect(isChildCareRequest(i.text, ""), i.text).toBe(false);
      expect(i.text).not.toMatch(/[—–]|voisin/i);
      for (const [k, v] of Object.entries(i.details ?? {})) expect(NEED_DETAILS[i.kind].find((f) => f.key === k)?.options, `${i.text} ${k}`).toContain(v);
    }
    for (const s of ["hiver", "printemps", "ete", "automne"] as const) expect(needIdeas(s, ["campagne"], null).length, s).toBeGreaterThanOrEqual(6);
  });
  it("aucune réponse touchée ne déclenche un refus : argent, coordonnées, garde d'enfants", () => {
    for (const kind of Object.keys(NEED_KINDS) as NeedKind[]) for (const f of NEED_DETAILS[kind]) for (const o of f.options ?? []) {
      const text = composeNeedText("", detailLines(kind, { ani: f.key === "soin" ? "Donner un soin" : "", [f.key]: o }));
      expect(text, `${kind} ${o}`).toMatch(/\.$/);
      expect(hasMoneyMention("", text, null) || isChildCareRequest("", text) || detectContactDetails(text).length > 0, text).toBe(false);
    }
  });
  it("sujet lu dans la phrase, moment, déroulement", () => {
    expect(guessNeedKind("Tondre ma pelouse samedi")).toBe("jardin");
    expect(guessNeedKind("J'ai besoin d'une ponceuse")).toBe("outil");
    expect(guessNeedKind("Un petit service entre nous")).toBe("autre");
    expect(whenLines("quinze", "Le soir")).toEqual(["Dans les deux semaines, plutôt le soir"]);
    expect(sitModeOfDetail("animal", "Rester à la maison avec lui")).toBe("at_home");
    expect(sitModeOfDetail("jardin", "x")).toBeNull();
    expect(needRemark("animal", { ani: "Donner un soin" })).toBe("");
  });
});

describe("parcours", () => {
  it("quatre écrans, puis le mot part avec ses détails", async () => {
    open();
    expect(document.querySelectorAll("main#main-content")).toHaveLength(1);
    press("Continuer");
    expect(step()).toBe("1");
    write("Votre besoin en une phrase", "Monter une étagère un peu têtue");
    press("Continuer");
    expect(step()).toBe("2");
    press("Continuer");
    expect(step()).toBe("2");
    press("Qu'on me montre");
    press("Continuer");
    expect(step()).toBe("3");
    press("Quand on peut");
    press("Continuer");
    expect(step()).toBe("4");
    press("Un café");
    press("Afficher mon mot");
    await waitFor(() => expect(h.insert).toHaveBeenCalledTimes(1));
    expect(h.insert.mock.calls[0][0]).toMatchObject({ title: "Monter une étagère un peu têtue", description: "J'aimerais qu'on me montre. Le jour qui vous arrange.", category: "house", exchange_offer: "Un café", city: "Lyon", date_needed: null, sit_mode: null });
  });
  it("un animal : la réponse donne le déroulement, et rester à la maison mène à la garde", async () => {
    open();
    write("Votre besoin en une phrase", "Nourrir mon chat ce week-end");
    press("Continuer");
    press("Rester à la maison avec lui");
    expect(screen.getByTestId("need-home-stay")).toBeTruthy();
    press("Passer le nourrir");
    expect(screen.queryByTestId("need-home-stay")).toBeNull();
    press("Continuer");
    press("Continuer");
    press("Afficher mon mot");
    await waitFor(() => expect(h.insert).toHaveBeenCalledTimes(1));
    expect(h.insert.mock.calls[0][0]).toMatchObject({ category: "animals", sit_mode: "visits" });
  });
  it("« un jour précis » sans jour ne passe pas ; une demande déjà écrite s'ouvre aux détails", () => {
    const { unmount } = open("/petites-missions/creer?titre=Promener%20mon%20chien&description=Une%20promenade%20pr%C3%A8s%20de%20chez%20moi%2C%20quand%20vous%20voulez.&commencee=1&deroulement=visits");
    expect(step()).toBe("2");
    press("Continuer");
    expect(step()).toBe("3");
    press("Un jour précis");
    press("Continuer");
    expect(step()).toBe("3");
    unmount();
  });
});
