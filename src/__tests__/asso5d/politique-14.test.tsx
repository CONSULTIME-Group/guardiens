/** Lot ASSO-5d : le texte 3.14 et la case disent aussi les associations qui cherchent partout en France. */
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));

import Privacy from "@/pages/Privacy";
import { VOLUNTEER_NOTIFY_LABEL, VOLUNTEER_NOTIFY_TEXT_VERSION } from "@/lib/volunteerAvailability";

const show = (day: string, qs = "") => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${day}T12:00:00Z`));
  return render(<MemoryRouter initialEntries={[`/confidentialite${qs}`]}><Privacy /></MemoryRouter>).container.textContent ?? "";
};
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("ASSO-5d", () => {
  it("la politique, la case et l'email annoncent la même portée que l'envoi", () => {
    expect(show("2027-01-02")).toContain("quand une association cherche de l'aide dans vos départements, ou partout en France.");
    expect(VOLUNTEER_NOTIFY_LABEL).toContain("dans mes départements, ou partout en France");
    expect(VOLUNTEER_NOTIFY_TEXT_VERSION).toBe("asso5b-2");
    expect(readFileSync("supabase/functions/_shared/transactional-email-templates/association-call.tsx", "utf8")).toContain("dans vos départements, ou partout en France");
    expect(readFileSync("scripts/db/a-appliquer/asso5c.sql", "utf8")).toContain("a.nationwide OR");
  });
  it("une version suivante se relit par son adresse, sans attendre une nouvelle condition", () => {
    expect(show("2027-02-01", "?version=14")).toContain("Version 14, publiée le 2 janvier 2027");
    cleanup();
    expect(show("2027-02-01", "?version=13")).not.toContain("3.14 Aider une association");
    cleanup();
    expect(show("2026-12-30", "?version=14")).toContain("Version 11,");
  });
});
