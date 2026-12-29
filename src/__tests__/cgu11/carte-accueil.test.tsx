/** CGU 11 : la carte courte de l'accueil membre, vue une fois, pendant le préavis seulement. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";

const db = vi.hoisted(() => ({ seen: null as string | null, error: null as unknown, upsert: vi.fn(async (_row: unknown, _o: unknown) => ({ error: null })), reads: 0 }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({
    select: () => ({ eq: () => ({ maybeSingle: async () => { db.reads++; return { data: db.error ? null : { legal_notice_seen: db.seen }, error: db.error }; } }) }),
    upsert: db.upsert,
  }) },
}));
// La version 11 a pris effet le jour même : un préavis fictif garde la carte sous contrôle pour la prochaine version.
vi.mock("@/lib/legalPageVersion", () => ({
  selectLegalPageVersion: () => {
    const today = new Date().toISOString().slice(0, 10);
    return { upcoming: today >= "2026-12-29" && today < "2027-01-28" ? { version: "11", effectiveOn: "2027-01-28" } : null };
  },
}));
import { forgetNoticePrefs } from "@/lib/noticePrefs";
import LegalUpdateCard from "@/components/dashboard/shared/LegalUpdateCard";

const le = (d: string) => vi.setSystemTime(new Date(`${d}T10:00:00Z`));
const show = () => { forgetNoticePrefs(); return render(<MemoryRouter><LegalUpdateCard /></MemoryRouter>); };
const NOM = "Nos conditions évoluent";
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); le("2027-01-05"); db.seen = null; db.error = null; db.reads = 0; db.upsert.mockClear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("carte des nouvelles conditions", () => {
  it("s'affiche, tient en 40 mots, mène aux deux textes", async () => {
    show();
    const carte = await screen.findByRole("region", { name: NOM });
    expect(carte.querySelector("p")!.textContent!.trim().split(/\s+/).length).toBeLessThanOrEqual(40);
    expect(carte.textContent).toContain("28 janvier 2027");
    expect(screen.getByRole("link", { name: "Lire les conditions" }).getAttribute("href")).toBe("/cgu?version=11");
    expect(screen.getByRole("link", { name: "politique de confidentialité" }).getAttribute("href")).toBe("/confidentialite?version=10");
  });
  it("« C'est noté » la ferme et garde la version vue", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "C'est noté" }));
    expect(screen.queryByRole("region", { name: NOM })).toBeNull();
    await waitFor(() => expect(db.upsert).toHaveBeenCalledWith(expect.objectContaining({ user_id: "u1", legal_notice_seen: "11" }), { onConflict: "user_id" }));
  });
  it("reste absente si elle est déjà vue, si la lecture échoue, et hors du préavis", async () => {
    db.seen = "11"; show(); await waitFor(() => expect(db.reads).toBe(1)); expect(screen.queryByRole("region")).toBeNull(); cleanup();
    db.seen = null; db.error = { message: "panne" }; show(); await waitFor(() => expect(db.reads).toBe(2)); expect(screen.queryByRole("region")).toBeNull(); cleanup();
    db.error = null;
    for (const d of ["2026-12-28", "2027-01-28"]) { le(d); show(); cleanup(); }
    expect(db.reads).toBe(2);
  });
  it("est montée sur l'accueil membre", () => {
    expect(readFileSync("src/pages/Dashboard.tsx", "utf8")).toContain("<LegalUpdateCard />");
  });
});
