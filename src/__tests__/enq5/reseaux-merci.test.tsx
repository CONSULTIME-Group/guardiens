/** Lot ENQ5 (25/12/2026) : les réseaux sur l'écran de merci des deux enquêtes. */
import { readFileSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const { rpc, track, auth } = vi.hoisted(() => ({ rpc: vi.fn(), track: vi.fn(), auth: { value: {} as Record<string, unknown> } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth.value }));
vi.mock("@/lib/analytics", () => ({ trackEvent: track }));
vi.mock("@/hooks/useCommunityPulse", () => ({ useCommunityPulse: () => ({ data: { totalInscrits: 2100 } }) }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc,
    auth: { getSession: async () => ({ data: { session: { user: { id: "m1", created_at: "2026-06-01T10:00:00Z", last_sign_in_at: "2026-12-22T09:00:00Z" } } } }) },
  },
}));

import MemberSurvey from "@/components/survey/MemberSurvey";
import PublicSurveyPage from "@/pages/PublicSurveyPage";
import { surveyQuestions } from "@/lib/memberSurvey";
import { PUBLIC_DONE_KEY } from "@/lib/publicSurvey";

const LINKS = {
  instagram: "https://www.instagram.com/guardiens_fr/",
  tiktok: "https://www.tiktok.com/@guardiens_fr",
  youtube: "https://www.youtube.com/@guardiens_fr",
  linkedin: "https://www.linkedin.com/company/guardiens/",
};
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const expectLinks = () => {
  for (const [name, url] of Object.entries(LINKS)) {
    const link = screen.getByTestId(`survey-social-${name}`);
    expect(link).toHaveAttribute("href", url);
    expect(link).toHaveAttribute("target", "_blank");
  }
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-26T10:00:00Z"));
  window.sessionStorage.clear();
  window.localStorage.clear();
  window.scrollTo = vi.fn() as never;
  track.mockReset();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("ENQ5, membres", () => {
  it("rien à l'accueil, les quatre réseaux après la dernière réponse, clic mesuré", async () => {
    auth.value = { user: { id: "m1", firstName: "Anne" } };
    const list = surveyQuestions("sitter", {});
    const answers = Object.fromEntries(list.slice(0, -1).map((q) => [q.code, { choice: q.choices[0].code, other: null }]));
    rpc.mockReset().mockResolvedValue({ data: { open: true, role: "sitter", rank: 3, total: 2102, answers, completed_at: null }, error: null });
    render(<MemoryRouter initialEntries={["/search"]}><MemberSurvey /></MemoryRouter>);
    await wait(1600);
    expect(screen.queryByTestId("survey-socials")).toBeNull();
    fireEvent.click(screen.getByTestId("survey-start"));
    expect(screen.queryByTestId("survey-socials")).toBeNull();
    for (let guard = 0; guard < 8 && !screen.queryByTestId("survey-thanks"); guard += 1) {
      fireEvent.click(screen.getByTestId("survey-question").querySelector('[data-testid^="survey-choice-"]') as HTMLElement);
      await wait(500);
    }
    expect(screen.getByTestId("survey-thanks")).toBeInTheDocument();
    expectLinks();
    fireEvent.click(screen.getByTestId("survey-social-instagram"));
    expect(track).toHaveBeenCalledWith("survey_social_clicked", { metadata: { network: "Instagram", source: "membre" } });
  });
});

describe("ENQ5, formulaire public", () => {
  it("les quatre réseaux sur l'écran de merci", async () => {
    auth.value = { user: null, hasSession: false };
    window.localStorage.setItem(PUBLIC_DONE_KEY, "1");
    render(<MemoryRouter initialEntries={["/enquete"]}><PublicSurveyPage /></MemoryRouter>);
    await wait(10);
    expect(screen.getByTestId("public-survey-thanks")).toBeInTheDocument();
    expectLinks();
  });
});

it("les adresses viennent de la source unique des réseaux", () => {
  const src = readFileSync("src/components/survey/SurveySocials.tsx", "utf8");
  expect(src).toContain("SOCIAL_LINKS");
  expect(src).not.toMatch(/https?:\/\//);
});
