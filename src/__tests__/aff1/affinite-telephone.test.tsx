/** Lot AFF1 : au téléphone, quatre critères visibles, les huit une fois dépliés, aucun perdu. */
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ isAuthenticated: false }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
import { AFFINITY_MATCH_ROWS, AffinityMatchSection } from "@/components/landing/AffinityMatchSection";

describe("AFF1", () => {
  it("replie quatre critères sur huit", () => {
    render(<MemoryRouter><AffinityMatchSection /></MemoryRouter>);
    const card = screen.getByTestId("affinity-phone");
    expect(card.className).toContain("md:hidden");
    expect(card.querySelectorAll("li")).toHaveLength(AFFINITY_MATCH_ROWS.length);
    expect(card.querySelectorAll("details li")).toHaveLength(4);
    for (const row of AFFINITY_MATCH_ROWS) expect(within(card).getByText(row.owner)).toBeInTheDocument();
  });
});
