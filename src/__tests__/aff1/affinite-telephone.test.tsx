/** Lot AFF1 : quatre critères visibles, les huit une fois dépliés, aucun perdu. Repris par HomeChoose depuis HOME15. */
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
import { AFFINITY_MORE_ROWS, AFFINITY_ROWS, HomeChoose } from "@/components/landing/HomeChoose";

describe("AFF1", () => {
  it("replie quatre critères sur huit", () => {
    const { container } = render(<HomeChoose />);
    expect(AFFINITY_ROWS).toHaveLength(4);
    expect(container.querySelectorAll("details li")).toHaveLength(4);
    expect(screen.getByText("Voir les huit critères")).toBeInTheDocument();
    for (const row of [...AFFINITY_ROWS, ...AFFINITY_MORE_ROWS]) expect(screen.getByText(row.owner)).toBeInTheDocument();
  });
});
