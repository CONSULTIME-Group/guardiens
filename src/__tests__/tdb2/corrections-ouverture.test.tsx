/** Lot TDB2h : corrections avant ouverture du nouvel accueil. */
import { beforeEach, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
const t = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));
vi.mock("sonner", () => ({ toast: t }));
vi.mock("@/hooks/useKeysGrades", () => ({ useKeysEnabled: () => ({ enabled: false }), useKeysActions: () => [], useMyGrade: () => ({ grade: null }), useMyQuests: () => ({ quests: null }) }));
vi.mock("@/hooks/useHomeV2Data", () => ({ useSitSignals: () => ({}), useNearOuting: () => ({ open: true, near: null }) }));
vi.mock("@/hooks/useLocalUsefulActions", () => ({ useLocalUsefulActions: () => ({ data: undefined }) }));
vi.mock("@/hooks/useViewerOwnerForAffinity", () => ({ useViewerOwnerForAffinity: () => ({ owner: null, loading: false }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: "owner" }, activeRole: "owner" }) }));
vi.mock("@/hooks/usePerronIdea", () => ({ usePerronIdea: () => ({ idea: null, shown: false, pending: false, waitsForMe: false }) }));
vi.mock("@/hooks/useMembersAround", () => ({ useMembersAround: () => null }));
vi.mock("@/hooks/useAlmaIdea", () => ({ useAlmaIdea: () => null }));
vi.mock("@/lib/myProfile", () => ({ useMyProfile: () => ({ data: null }), fetchMyProfile: async () => ({ data: null }), patchMyProfileCache: () => undefined }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/lib/moderation", () => ({ moderateContent: async () => ({ status: "ok" }), describeRetainedText: () => "" }));
vi.mock("@/lib/conversation", () => ({ startConversation: async () => ({ conversationId: "c1" }) }));
vi.mock("@/lib/keysThanks", () => ({ thankForPoints: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ insert: async () => ({ error: null }) }) } }));
import OwnerHomeV2, { buildCandidates } from "@/components/home2/OwnerHomeV2";
import SitterHomeV2 from "@/components/home2/SitterHomeV2";
import TimeSheet from "@/components/home2/TimeSheet";
import { firstKey } from "@/lib/firstKey";
const base: any = { userId: "u1", desktop: false, today: "2026-12-26", city: "Annecy", me: null, photo: null, photoCount: 0, petNames: [], petSpecies: [], candidates: [], activeSit: null, draftId: null, republish: null, nearby: [], onPick: () => {} };
const show = (p: any) => render(<MemoryRouter initialEntries={["/dashboard"]}><Routes><Route path="/dashboard" element={<OwnerHomeV2 {...base} {...p} />} /><Route path="/sits/create" element={<p>brouillon ouvert</p>} /></Routes></MemoryRouter>);
const app: any = { id: "a", status: "viewed", sitter_id: "a", sit_id: "s1", created_at: "2026-12-18T08:00:00Z", sitter: null, sit: { title: "", start_date: "2027-01-09", end_date: "2027-01-20" } };
beforeEach(() => vi.clearAllMocks());
it("annonce en pause", () => {
  show({ candidates: buildCandidates([app], {}, {}, null), pausedSitIds: ["s1"] });
  expect(screen.getByTestId("home2-relaunch").getAttribute("href")).toBe("/sits/s1");
  expect(screen.queryByTestId("home2-found")).toBeNull();
});
it("brouillon ouvert sans attendre le serveur", () => {
  show({ onPick: () => new Promise(() => {}) });
  fireEvent.click(screen.getAllByText("Je pars à cette saison")[0]);
  expect(screen.getByText("brouillon ouvert")).toBeTruthy();
});
it("plus tard : échec dit, succès dit", async () => {
  const onPick = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  show({ onPick });
  await act(async () => { fireEvent.click(screen.getByText("Je verrai plus tard")); });
  expect(t.error).toHaveBeenCalled(); expect(screen.queryByRole("status")).toBeNull();
  await act(async () => { fireEvent.click(screen.getByText("Je verrai plus tard")); });
  expect(screen.getByRole("status").textContent).toContain("C'est noté");
});
it("texte retouché : la date suit, les mots restent ; libellé après envoi", async () => {
  render(<TimeSheet open onOpenChange={() => {}} userId="u1" today="2026-12-26" targets={[{ sitId: "s", sitterId: "x", name: "Nadia" }]} />);
  const area = screen.getByLabelText("Votre message") as HTMLTextAreaElement;
  fireEvent.change(area, { target: { value: area.value + " Merci Nadia." } });
  fireEvent.click(screen.getByText("Demain"));
  expect(area.value).toContain("avant demain soir. Belle journée à vous. Merci Nadia.");
  await act(async () => { fireEvent.click(screen.getByText("Envoyer à Nadia")); });
  await waitFor(() => expect(screen.getByText("Envoyé")).toBeTruthy());
});
it("clé : les deux avis, élision", () => {
  const g: any = { level: 1, points: 60, facts: 0 };
  expect(firstKey(g, { profile_completion: 80, identity_verified: true }, "owner", { name: "Anne", sitId: "s", leads: true })!.text).toBe("Votre avis et celui d'Anne inscrivent votre nom sur la clé.");
});
it("accueil gardien : la place des gardes est gardée pendant la lecture", () => {
  const p: any = { desktop: false, today: "2026-12-26", loading: true, sits: [], appliedSitIds: [], openCount: 0, pending: { sitId: "m", ownerFirstName: "Claire", created_at: "2026-12-21", viewed_at: null, city: "Mirepoix", start_date: "2027-01-17", end_date: "2027-02-01", photo: null }, gaps: [] };
  const { rerender } = render(<MemoryRouter><SitterHomeV2 {...p} /></MemoryRouter>);
  expect(screen.getByTestId("home2-weeks").getAttribute("aria-busy")).toBe("true");
  rerender(<MemoryRouter><SitterHomeV2 {...p} loading={false} /></MemoryRouter>);
  expect(screen.queryByTestId("home2-weeks")).toBeNull();
});
