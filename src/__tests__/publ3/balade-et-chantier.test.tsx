/** Lot PUBL3 (31/12/2026) : la balade en trois moments, le chantier en affiche. */
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { composeWalkBody, momentsReady, readWalkMoments, WALK_MOMENTS } from "@/lib/walkStory";
import { composeWorksite, needsBed, WORKSITE_DURATIONS, WORKSITE_KINDS } from "@/lib/worksiteStory";
import { MEMBER_WALK_BODY_MIN, WALK_BODY_MAX } from "@/lib/walks";
import { PROJET_NATURE_VALUES, savoirFaireLabel } from "@/lib/projets";
import { hasMoneyMention } from "@/lib/missionContentGuards";

const h = vi.hoisted(() => ({ insert: vi.fn(), toast: vi.fn() }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/lib/myProfile", () => ({ useMyProfile: () => ({ data: PROFILE }) }));
vi.mock("@/lib/nearbyMembers", async (o) => ({ ...(await o<object>()), useNearbyMembersCount: () => null }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: h.toast }), toast: h.toast }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/lib/geocode", () => ({ geocodeCity: () => Promise.resolve({ lat: 45, lng: 4 }) }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/missions/MissionPhotoUpload", () => ({ default: () => null }));
const PROFILE = vi.hoisted(() => ({ city: "Lyon", postal_code: "69005", country: "FR" }));
vi.mock("@/integrations/supabase/client", () => {
  const ok = Promise.resolve({ data: null, error: null });
  const q: any = new Proxy({}, { get: (_t, k) => (k === "then" ? ok.then.bind(ok) : k === "insert" ? (row: unknown) => { h.insert(row); return q; } : () => q) });
  return { supabase: { from: () => q, rpc: () => ok } };
});
import CreateProjet from "@/pages/CreateProjet";

const press = (name: string | RegExp) => fireEvent.click(screen.getAllByRole("button", { name })[0]);
const step = () => screen.getByTestId("publish-shell").dataset.step;
beforeEach(() => h.insert.mockClear());

describe("la balade", () => {
  it("trois moments font un seul texte, et se retrouvent à la reprise", () => {
    const m = { leave: "On longe l'eau", pause: "Au dernier banc.", back: "Par la fontaine !" };
    const body = composeWalkBody(m);
    expect(body).toBe("On part : On longe l'eau. On s'arrête : Au dernier banc. On rentre : Par la fontaine !");
    expect(readWalkMoments(body)).toEqual({ ...m, leave: "On longe l'eau." });
    expect(composeWalkBody(readWalkMoments(body))).toBe(body);
  });
  it("un texte d'avant revient en entier", () => {
    const old = readWalkMoments("Un joli chemin entre deux villages.");
    expect(old).toEqual({ leave: "Un joli chemin entre deux villages.", pause: "", back: "" });
    expect(momentsReady(old, true)).toBe(true);
    expect(momentsReady(old, false)).toBe(false);
  });
  it("les exemples suffisent à la relecture, et trois moments pleins tiennent en base", () => {
    expect(composeWalkBody(Object.fromEntries(WALK_MOMENTS.map((m) => [m.key, m.example])) as never).length).toBeGreaterThanOrEqual(MEMBER_WALK_BODY_MIN);
    const full = "x".repeat(180);
    expect(composeWalkBody({ leave: full, pause: full, back: full }).length).toBeLessThanOrEqual(WALK_BODY_MAX);
  });
});

describe("le chantier", () => {
  it("chaque genre de la base a son dessin, son exemple et ses savoir-faire", () => {
    for (const v of PROJET_NATURE_VALUES) {
      const k = WORKSITE_KINDS[v];
      expect(k, v).toBeTruthy();
      const text = composeWorksite({ ...k.example, words: "", day: "", plan: false, meal: false });
      expect(text.length, v).toBeGreaterThanOrEqual(40);
      expect(hasMoneyMention(k.example.title, text, null), v).toBe(false);
      for (const s of k.skills) expect(savoirFaireLabel(s), s).toBeTruthy();
    }
  });
  it("le couchage se demande à partir de deux jours", () => {
    expect(WORKSITE_DURATIONS.filter((d) => !needsBed(d.value)).map((d) => d.value)).toEqual(["1-2h", "day"]);
  });
  it("quatre écrans, rien d'écrit d'office, puis l'affiche part telle qu'elle se lit", async () => {
    render(<MemoryRouter initialEntries={["/projets/publier"]}><CreateProjet /></MemoryRouter>);
    expect(document.querySelectorAll("main#main-content")).toHaveLength(1);
    press("Jardin et potager");
    expect((screen.getByLabelText("Le nom du chantier") as HTMLInputElement).value).toBe("");
    press(/^Partir de/);
    press("Continuer");
    expect(step()).toBe("1");
    expect(screen.getByTestId("projet-missing").textContent).toContain("la durée");
    press("Une journée");
    press("Continuer");
    expect(step()).toBe("2");
    fireEvent.click(document.querySelector("#projet-field-months button")!);
    press("Continuer");
    expect(step()).toBe("3");
    expect(screen.queryByText("Pour dormir")).toBeNull();
    press("Plantation de haie");
    press("Le repas");
    press(/^9 h, café/);
    press("Continuer");
    expect(step()).toBe("4");
    press("Publier mon chantier");
    expect(h.insert).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("checkbox"));
    press("Publier mon chantier");
    await waitFor(() => expect(h.insert).toHaveBeenCalledTimes(1));
    expect(h.insert.mock.calls[0][0]).toMatchObject({
      title: "Planter une haie au jardin", category: "projet", nature_projet: "jardin", city: "Lyon", duration_estimate: "day", hebergement: "aucun", repas: true,
      savoir_faire_attendus: [], savoir_faire_transmis: ["haie"], max_participants: 6,
      description: "Le matin : un bout de terrain nu. Le soir : une haie, et des oiseaux qui se renseignent. 9 h, café. 10 h, on s'y met. 13 h, grande tablée. 17 h, on admire.",
    });
  });
});

it("aucun tiret long, aucun « voisin »", () => {
  for (const f of ["src/lib/walkStory.ts", "src/lib/worksiteStory.ts", "src/components/publier/WalkPage.tsx", "src/components/publier/WorksitePoster.tsx", "src/pages/CreateProjet.tsx"]) {
    expect(readFileSync(f, "utf8"), f).not.toMatch(/[\u2013\u2014]|voisin/i);
  }
});
