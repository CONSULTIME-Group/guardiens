/**
 * Lot ENQ4 : la page /admin/enquete se monte, compte sans pourcentage sous
 * 30 réponses, et passe à l'analyse.
 */
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const rpc = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (...args: unknown[]) => rpc(...args) } }));
vi.mock("@/components/admin/AdminPageHeader", () => ({
  AdminPageHeader: ({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) => <div><h1>{title}</h1><p>{description}</p>{actions}</div>,
}));

import AdminSurvey from "@/pages/admin/AdminSurvey";

const a = (choice: string) => ({ choice, other: null });
const member = (i: number, team = false) => ({
  id: `m${i}`, role: "sitter", team, started_at: "2026-12-22T10:00:00Z", completed_at: "2026-12-22T10:02:00Z", word: i === 1 ? "Merci pour le site" : null,
  has_published: false, has_sat: false, answers: { motif: a("garder_animaux"), service_2027: a("echange") },
});

describe("ENQ4, page admin", () => {
  it("affiche les réponses réelles sans l'équipe, en nombre sous 30 réponses", async () => {
    rpc.mockResolvedValue({ data: { members: [member(1), member(2), member(3), member(9, true)], public: [], invited: 1437 }, error: null });
    render(<AdminSurvey />);
    await waitFor(() => expect(screen.getByTestId("survey-early")).toBeTruthy());
    expect(rpc).toHaveBeenCalledWith("admin_survey_rows", { p_survey: "premiers_membres_2026" });
    expect(screen.getByTestId("survey-early").textContent).toContain("Toutes viennent de gardiens pour l'instant.");
    expect(screen.getByTestId("survey-source-membres").textContent).toBe("Membres · 3");
    const motif = screen.getByTestId("survey-question-motif");
    expect(motif.textContent).toContain("3 réponses");
    expect(motif.textContent).not.toContain("%");
    expect(screen.getAllByTestId("survey-decision").every((d) => d.textContent?.includes("Lecture à 30 réponses"))).toBe(true);
    expect(screen.getByText("Merci pour le site")).toBeTruthy();

    fireEvent.click(screen.getByTestId("survey-without-team"));
    expect(screen.getByTestId("survey-source-membres").textContent).toBe("Membres · 4");

    fireEvent.click(screen.getByTestId("survey-view-analyse"));
    expect(screen.getByTestId("survey-analyse-early")).toBeTruthy();
    expect(screen.getAllByTestId("survey-offer")).toHaveLength(4);
    expect(screen.getByTestId("survey-compare").textContent).toContain("0 côté public");
  });

  it("dit l'erreur de lecture et propose de relancer", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "ADMIN_ONLY" } });
    render(<AdminSurvey />);
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    expect(screen.getByRole("alert").textContent).toContain("ADMIN_ONLY");
  });
});
