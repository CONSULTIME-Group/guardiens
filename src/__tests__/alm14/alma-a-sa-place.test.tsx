/** Lot ALM14 : Alma toujours au même endroit, plus de pastille, plus de « Masquer ». */
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const h = vi.hoisted(() => ({ profile: {} as Record<string, unknown>, frequency: "balanced", set: vi.fn(), first: false, seen: vi.fn() }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" }, isAuthenticated: true, activeRole: "owner" }) }));
vi.mock("@/lib/myProfile", () => ({ useMyProfile: () => ({ data: h.profile, isLoading: false }), fetchMyProfile: vi.fn(async () => ({ data: h.profile })), patchMyProfileCache: vi.fn() }));
vi.mock("@/hooks/useAlmaFrequency", () => ({ useAlmaFrequency: () => ({ frequency: h.frequency, loading: false, setFrequency: h.set }) }));
vi.mock("@/hooks/useAlmaFirstMeeting", () => ({ useAlmaFirstMeeting: () => ({ shouldShow: h.first, recordSeen: h.seen, markSeen: vi.fn() }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import AlmaHomeLine, { almaHomeWords, type AlmaHomeMoment } from "@/components/home2/AlmaHomeLine";
import AlmaEntry from "@/components/ai/alma/AlmaEntry";
import AlmaSpeakChoice from "@/components/ai/alma/AlmaSpeakChoice";
import { ALMA_OPEN_DOCK_EVENT, setAlmaDockListening, takePendingAlmaOpen } from "@/lib/alma/dock-events";
import { TOPIC_PAGES } from "../../../supabase/functions/_shared/alma-next-action";
import { foldText } from "../../../supabase/functions/_shared/alma-site-knowledge";
import { almaGreeting, almaOpeningIdeas } from "@/lib/alma/openingIdeas";

const read = (p: string) => readFileSync(p, "utf8");
beforeEach(() => { h.profile = {}; h.frequency = "balanced"; h.first = false; h.set.mockReset(); h.seen.mockReset(); takePendingAlmaOpen(); setAlmaDockListening(false); });
afterEach(cleanup);

describe("la porte d'entrée", () => {
  it("le portrait ouvre Alma, même avant le chargement de la conversation", () => {
    const heard = vi.fn();
    window.addEventListener(ALMA_OPEN_DOCK_EVENT, heard);
    render(<AlmaEntry origin="header" />);
    fireEvent.click(screen.getByRole("button", { name: "Demander à Alma" }));
    expect(heard).toHaveBeenCalledTimes(1);
    expect(takePendingAlmaOpen()?.origin).toBe("header");
    window.removeEventListener(ALMA_OPEN_DOCK_EVENT, heard);
  });
  it("en-tête du téléphone, menu, pages publiques et conversation la portent", () => {
    for (const f of ["layout/AppTopBar", "layout/MemberSidebar", "layout/PublicHeader", "messages/ConversationHeader"]) expect(read(`src/components/${f}.tsx`), f).toContain("<AlmaEntry");
  });
  it("plus de pastille ni de « Masquer Alma » dans la conversation et les réglages", () => {
    for (const f of ["src/components/ai/alma/AlmaDock.tsx", "src/components/ai/alma/AlmaConversation.tsx", "src/pages/Settings.tsx"]) {
      expect(read(f), f).not.toContain("Masquer Alma");
      expect(read(f), f).not.toContain("alma_hidden");
    }
    expect(read("src/components/ai/alma/AlmaDock.tsx")).not.toContain("alma-ask-pill");
  });
});

describe("quand elle parle", () => {
  it("deux choix, enregistrés au toucher", () => {
    render(<AlmaSpeakChoice source="reglages" />);
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    fireEvent.click(screen.getByRole("radio", { name: /Quand je viens vous voir/ }));
    expect(h.set).toHaveBeenCalledWith("silent");
  });
  it("un ancien masquage vaut « Quand je viens vous voir »", () => {
    expect(read("src/hooks/useAlmaFrequency.ts")).toContain('alma_hidden === true ? "silent"');
    expect(read("src/contexts/AlmaContext.tsx")).toContain('alma_hidden === true ? "silent"');
  });
});

describe("l'accueil", () => {
  it("la ligne s'affiche, et se tait pour qui préfère venir la voir", () => {
    const { rerender } = render(<AlmaHomeLine moment="start" today="2026-12-30" space="owner" />);
    expect(screen.getByTestId("alma-home-line")).toHaveTextContent("Je prépare l'annonce, vous la relisez.");
    h.profile = { alma_hidden: true };
    rerender(<AlmaHomeLine moment="start" today="2026-12-30" space="owner" />);
    expect(screen.queryByTestId("alma-home-line")).toBeNull();
  });
  it("à la première visite, elle dit son nom et la rencontre est retenue", () => {
    h.first = true;
    render(<AlmaHomeLine moment="search" today="2026-12-30" space="sitter" />);
    expect(screen.getByTestId("alma-home-line")).toHaveTextContent("Bonjour, moi c'est Alma.");
    expect(h.seen).toHaveBeenCalled();
  });
  it("textes : dates à venir, aucun tiret long", () => {
    expect(almaHomeWords("start", "2026-12-30").example).toBe("Je pars du 13 au 20 février");
    const words = (["start", "draft", "candidates", "online", "guard", "search", "profile"] as AlmaHomeMoment[]).flatMap((m) => Object.values(almaHomeWords(m, "2026-12-30")));
    for (const t of [...words, almaGreeting("Claire"), ...almaOpeningIdeas("owner").map((i) => i.begin)]) expect(t).not.toMatch(/[\u2013\u2014]/);
  });
  it("chaque espace a sa première demande", () => {
    expect(almaOpeningIdeas("owner")[0].key).toBe("garde");
    expect(almaOpeningIdeas("sitter")[0].key).toBe("chercher");
    expect(almaGreeting(null)).toBe("Bonjour. Je cherche, je prépare, vous décidez.");
  });
  it("ALM14b : prénom avec sa majuscule, bouton long sur deux lignes", () => {
    expect(almaGreeting("jeremie")).toContain("Bonjour Jeremie.");
    expect(read("src/components/ai/alma/AlmaConversation.tsx")).toContain("!whitespace-normal py-2");
  });
  it.each([
    "Comment faire pour que tu ne me parles plus toute seule ?", "tu parles trop", "arrête de me parler", "tais-toi", "je voudrais te faire taire", "ne me dérange plus",
  ])("ALM14b, demande de discrétion : %s", (q) => {
    expect(TOPIC_PAGES.find((t) => t.re.test(foldText(q)))?.action.reason).toBe("page_alma");
  });
  it.each(["le gardien ne me parle plus", "mon voisin a arrêté de me parler", "ma chienne parle moins"])("ALM14b, on parle de quelqu'un d'autre : %s", (q) => {
    expect(TOPIC_PAGES.find((t) => t.re.test(foldText(q)))?.action.reason ?? null).toBeNull();
  });
});
