/** Lot ENQ1c (22/12/2026) : l'enquête s'ouvre sur toutes les pages d'un membre connecté. */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const { rpc, track } = vi.hoisted(() => ({ rpc: vi.fn(), track: vi.fn() }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "m1", firstName: "Anne" } }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: track }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc,
    auth: { getSession: async () => ({ data: { session: { user: { id: "m1", created_at: "2026-06-01T10:00:00Z", last_sign_in_at: "2026-12-22T09:00:00Z" } } } }) },
  },
}));

import MemberSurvey from "@/components/survey/MemberSurvey";
import { SURVEY_DONE_KEY, SURVEY_LATER_KEY, surveyHoldsGoogle } from "@/lib/surveyRules";

const context = (over = {}) => ({ data: { open: true, role: "sitter", rank: 3, total: 2102, answers: {}, completed_at: null, ...over }, error: null });
const show = (path: string, onActiveChange = vi.fn()) => {
  render(<MemoryRouter initialEntries={[path]}><MemberSurvey onActiveChange={onActiveChange} /></MemoryRouter>);
  return onActiveChange;
};
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-23T10:00:00Z"));
  window.sessionStorage.clear();
  rpc.mockReset().mockResolvedValue(context());
  track.mockReset();
});
afterEach(() => { cleanup(); document.body.innerHTML = ""; vi.useRealTimers(); });

describe("ENQ1c, ouverture", () => {
  it.each(["/", "/search", "/mes-candidatures", "/annonces/garde-854c5b"])("s'ouvre sur %s", async (path) => {
    show(path);
    await wait(1600);
    expect(screen.getByTestId("survey-welcome")).toBeInTheDocument();
    expect(track).toHaveBeenCalledWith("member_survey_shown", { metadata: { resumed: false, path } });
  });

  it("reste fermée en messagerie, sans lecture en base", async () => {
    const active = show("/messages/1");
    await wait(5000);
    expect(rpc).not.toHaveBeenCalled();
    expect(active).toHaveBeenLastCalledWith(false);
  });

  it("attend que le membre ait fini d'écrire", async () => {
    const input = document.body.appendChild(document.createElement("input"));
    input.focus();
    show("/search");
    await wait(5000);
    expect(rpc).not.toHaveBeenCalled();
    input.blur();
    await wait(3100);
    expect(screen.getByTestId("survey-welcome")).toBeInTheDocument();
  });

  it("attend la fermeture d'une autre fenêtre", async () => {
    const other = document.body.appendChild(document.createElement("div"));
    other.setAttribute("role", "dialog");
    other.setAttribute("data-state", "open");
    show("/annonces/x");
    await wait(5000);
    expect(rpc).not.toHaveBeenCalled();
    other.remove();
    await wait(3100);
    expect(screen.getByTestId("survey-welcome")).toBeInTheDocument();
  });

  it("se range avec « Plus tard » et retient l'invitation Google", async () => {
    show("/search");
    await wait(1600);
    fireEvent.click(screen.getByTestId("survey-later"));
    expect(window.sessionStorage.getItem(SURVEY_LATER_KEY)).toBe("1");
    expect(surveyHoldsGoogle("/search")).toBe(true);
    cleanup();
    rpc.mockClear();
    show("/dashboard");
    await wait(5000);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("ne revient plus une fois terminée et libère l'invitation Google", async () => {
    rpc.mockResolvedValue(context({ completed_at: "2026-12-22T09:22:04Z" }));
    const active = show("/search");
    await wait(1600);
    expect(screen.queryByTestId("survey-welcome")).toBeNull();
    expect(window.sessionStorage.getItem(SURVEY_DONE_KEY)).toBe("1");
    expect(active).toHaveBeenLastCalledWith(false);
    expect(surveyHoldsGoogle("/search")).toBe(false);
  });
});
