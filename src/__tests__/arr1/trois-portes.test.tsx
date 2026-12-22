/** Lot ARR1 (22/12/2026) : quatre cases à l'inscription, trois portes au premier pas. */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import "@/i18n";
import { MemoryRouter } from "react-router-dom";
import { HELP_IDEAS, OUTING_IDEAS, helpIdeaUrl, initialDoor, isStartedRequest, loadWishes, outingIdeaUrl, parseWishes, storeWishes } from "@/lib/arrivalDoors";
import { readFormPrefill } from "@/lib/formPrefill";
import { inferMissionCategory } from "@/lib/missionCategories";
import { hasMoneyMention, selfOfferSitterSignals } from "@/lib/missionContentGuards";
import { shouldAskSitMode } from "@/lib/missionSitMode";
import { OUTING_CATEGORIES } from "@/lib/outings";
import { NEED_DESC_MIN } from "@/lib/depEntraide";
import { entraideRecapKey, wishesFromRedirect } from "@/lib/signupIntent";

const nav = vi.hoisted(() => vi.fn());
const tracked = vi.hoisted(() => ({ list: [] as { type: string; meta: any }[] }));
const st = vi.hoisted(() => ({ outings: true, meta: undefined as unknown, saved: [] as unknown[], saveOk: true }));
vi.mock("react-router-dom", async (o) => ({ ...(await o<any>()), useNavigate: () => nav }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: "both", firstName: "Claire" } }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: (type: string, o?: any) => { tracked.list.push({ type, meta: o?.metadata }); } }));
vi.mock("@/hooks/useOutingsEnabled", () => ({ useOutingsEnabled: () => ({ enabled: st.outings, loading: false, preview: false }) }));
vi.mock("@/lib/arrivalFirstStep", () => ({ helpersCounter: () => Promise.resolve({ city: "Annecy", count: async (r: number) => (r >= 20 ? 21 : 0), initials: () => [] }) }));
vi.mock("@/lib/myProfile", async (o) => ({ ...(await o<any>()), fetchMyProfile: () => Promise.resolve({ data: { first_name: "Claire", city: "Annecy", latitude: 45.9, longitude: 6.1 } }) }));
vi.mock("@/lib/nearbyMembers", async (o) => ({ ...(await o<any>()), fetchNearbyMembersCount: () => Promise.resolve(48) }));
vi.mock("@/lib/outingsData", () => ({
  fetchMyOutingAlertPreference: () => Promise.resolve({ enabled: false, radius: "5" }),
  saveMyOutingAlertPreference: (p: unknown) => { st.saved.push(p); return Promise.resolve(st.saveOk); },
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: () => Promise.resolve({ data: 34 }), auth: { getSession: () => Promise.resolve({ data: { session: { user: { user_metadata: { arrival_wishes: st.meta } } } } }) } },
}));

const min = { title: 10, description: NEED_DESC_MIN };
beforeEach(() => { cleanup(); nav.mockReset(); tracked.list.length = 0; localStorage.clear(); st.outings = true; st.meta = undefined; st.saved = []; st.saveOk = true; });
const depart = async () => { const { default: P } = await import("@/pages/arrival/ArriveeDepart"); return render(<MemoryRouter><P /></MemoryRouter>); };
const entraide = async () => { const { default: P } = await import("@/pages/arrival/ArriveeEntraide"); return render(<MemoryRouter><P /></MemoryRouter>); };

describe("demandes déjà écrites", () => {
  it("chaque idée passe les minimums et les garde-fous du formulaire", () => {
    for (const i of HELP_IDEAS.filter((x) => x.key !== "autre")) {
      const q = new URLSearchParams(helpIdeaUrl(i.key).split("?")[1]);
      const p = readFormPrefill(q, { titleMax: 120, descriptionMax: 2000 });
      expect(p.title, i.key).toBe(i.title);
      expect(p.description, i.key).toBe(i.description);
      expect(isStartedRequest(q, p.title, p.description, min), i.key).toBe(true);
      expect(hasMoneyMention(p.title, p.description, null), i.key).toBe(false);
      expect(selfOfferSitterSignals(p.title, p.description), i.key).toBeNull();
    }
  });
  it("les animaux ouvrent la question du déroulement, déjà répondue", () => {
    for (const key of ["chat", "chien"]) {
      const i = HELP_IDEAS.find((x) => x.key === key)!;
      expect(shouldAskSitMode({ missionType: "besoin", multiDay: false, titleCategory: inferMissionCategory(i.title), sitLike: false }), key).toBe(true);
      expect(helpIdeaUrl(key)).toContain("deroulement=visits");
    }
  });
  it("« Autre chose » ouvre le formulaire vide, un lien trop court ne saute aucune étape", () => {
    expect(helpIdeaUrl("autre")).toBe("/petites-missions/creer");
    expect(isStartedRequest(new URLSearchParams("commencee=1"), "Nourrir mon chat un soir", "Nourrir mon chat un soir", min)).toBe(false);
    expect(isStartedRequest(new URLSearchParams(), "Passer nourrir mon chat", "x".repeat(60), min)).toBe(false);
  });
  it("les idées de sortie portent une catégorie connue", () => {
    const known = OUTING_CATEGORIES.map((c) => c.value);
    for (const o of OUTING_IDEAS) expect(known).toContain(o.category);
    expect(outingIdeaUrl("jeux")).toBe("/sorties/proposer?categorie=jeux");
    expect(outingIdeaUrl("autre")).toBe("/sorties/proposer");
  });
});

describe("envies", () => {
  it("liste fermée, appareil d'abord, sinon le compte", async () => {
    expect(parseWishes("sortie,xx,aide")).toEqual(["aide", "sortie"]);
    expect(await loadWishes(async () => "sortie")).toEqual(["sortie"]);
    storeWishes(["aide"]);
    expect(await loadWishes(async () => "sortie")).toEqual(["aide"]);
    storeWishes([]);
    expect(await loadWishes(async () => { throw new Error("x"); })).toEqual([]);
  });
  it("porte ouverte à l'arrivée", () => {
    expect(initialDoor("owner", ["sortie"])).toBe("garde");
    expect(initialDoor("entraide", ["sortie"])).toBe("sortie");
    expect(initialDoor("entraide", ["aide", "sortie"])).toBeNull();
    expect(initialDoor("entraide", [])).toBeNull();
  });
  it("rappel de l'inscription", () => {
    expect(entraideRecapKey({ aide: true, sortie: false })).toBe("arrival.c1.aide_title");
    expect(entraideRecapKey({ aide: true, sortie: true })).toBe("arrival.c2.entraide_recap");
    expect(wishesFromRedirect("/petites-missions/creer")).toEqual({ aide: true, sortie: false });
    expect(wishesFromRedirect(null)).toEqual({ aide: false, sortie: false });
  });
});

describe("écran du propriétaire", () => {
  it("la garde s'ouvre d'elle-même, une seule porte ouverte à la fois", async () => {
    await depart();
    expect((await screen.findByTestId("arrival-nearby")).textContent).toBe("34 gardiens à moins de 20 km d'Annecy.");
    expect(screen.getByTestId("arrival-door-garde").getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByTestId("arrival-door-aide"));
    expect(screen.getByTestId("arrival-door-garde").getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Quand partez-vous ?")).toBeNull();
    await waitFor(() => expect(screen.getByTestId("arrival-nearby").textContent).toBe("21 personnes prêtes à aider à moins de 20 km d'Annecy."));
    fireEvent.click(screen.getByRole("radio", { name: "Une visite au chat" }));
    fireEvent.click(screen.getByRole("button", { name: "Écrire ma demande" }));
    expect(nav).toHaveBeenCalledWith(helpIdeaUrl("chat"));
    expect(tracked.list.filter((e) => e.type === "arrival_door_completed").map((e) => e.meta)).toEqual([{ door: "aide", choice: "chat", flow: "owner" }]);
  });
  it("la date reste facultative", async () => {
    await depart();
    fireEvent.click(await screen.findByRole("radio", { name: "Date à préciser" }));
    fireEvent.click(screen.getByRole("button", { name: "Préparer mon annonce" }));
    expect(nav.mock.calls[0][0]).toContain("periode=plus_tard");
  });
  it("sorties éteintes : deux portes", async () => {
    st.outings = false;
    await depart();
    expect(screen.queryByTestId("arrival-door-sortie")).toBeNull();
  });
});

describe("écran coup de main et sortie", () => {
  it("l'envie du compte s'ouvre d'elle-même, la sortie se propose avec sa catégorie", async () => {
    st.meta = "sortie";
    await entraide();
    await waitFor(() => expect(screen.getByTestId("arrival-door-sortie").getAttribute("aria-expanded")).toBe("true"));
    expect((await screen.findByTestId("arrival-nearby")).textContent).toBe("48 membres à moins de 30 km d'Annecy, et vos proches grâce au lien à partager.");
    fireEvent.click(screen.getByRole("radio", { name: "Une balade" }));
    fireEvent.click(screen.getByRole("button", { name: "Proposer ma sortie" }));
    expect(nav).toHaveBeenCalledWith("/sorties/proposer?categorie=balades");
  });
  it("« Me prévenir » rallume l'alerte sans toucher au rayon, et dit un échec", async () => {
    st.meta = "sortie"; st.saveOk = false;
    await entraide();
    const b = await screen.findByRole("button", { name: "Me prévenir des prochaines sorties" });
    fireEvent.click(b);
    expect(await screen.findByRole("alert")).toBeTruthy();
    st.saveOk = true;
    fireEvent.click(screen.getByRole("button", { name: "Me prévenir des prochaines sorties" }));
    expect((await screen.findByRole("status")).textContent).toContain("C'est noté");
    expect(st.saved.at(-1)).toEqual({ enabled: true, radius: "5" });
  });
  it("la garde passe par le logement", async () => {
    await entraide();
    fireEvent.click(await screen.findByTestId("arrival-door-garde"));
    fireEvent.click(screen.getByRole("button", { name: "Préparer mon annonce" }));
    expect(nav).toHaveBeenCalledWith("/arrivee/vous");
  });
});

describe("envies après la garde", () => {
  it("proposées à la fin des deux parcours, rien sans envie", async () => {
    const { ArrivalWishLinks } = await import("@/components/arrival/ArrivalDoors");
    const r = render(<MemoryRouter><ArrivalWishLinks /></MemoryRouter>);
    await Promise.resolve();
    expect(r.container.textContent).toBe("");
    cleanup(); st.meta = "aide,sortie";
    render(<MemoryRouter><ArrivalWishLinks /></MemoryRouter>);
    expect((await screen.findAllByRole("link")).map((a) => a.getAttribute("href"))).toEqual(["/petites-missions/creer", "/sorties/proposer"]);
    for (const f of ["ArriveeAussi", "ArriveePremierPas"]) expect(readFileSync(`src/pages/arrival/${f}.tsx`, "utf8")).toContain("<ArrivalWishLinks />");
  });
  it("les envies partent avec le compte ; le mot « voisins » a quitté l'aperçu", () => {
    expect(readFileSync("src/contexts/AuthContext.tsx", "utf8")).toContain("...(arrivalWishes ? { arrival_wishes: arrivalWishes } : {})");
    expect(readFileSync("src/pages/CreateSmallMission.tsx", "utf8")).not.toContain("vos voisins");
  });
});
