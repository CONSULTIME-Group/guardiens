import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  nextDatesError, NEXT_DATES_ERROR_TEXT, canProposeFirst, nextDatesMessage,
  nextDatesPublishHref, nextDatesDraftPayload, NEXT_DATES_COPIED_COLUMNS,
} from "@/lib/nextDates";

const read = (p: string) => readFileSync(p, "utf8");

describe("FIN1 : dates des prochaines dates", () => {
  const today = "2026-12-16";
  it("demande des dates à venir, départ le jour de l'arrivée ou après", () => {
    expect(nextDatesError("", "", today)).toBe("start_missing");
    expect(nextDatesError("2026-12-10", "2026-12-20", today)).toBe("start_past");
    expect(nextDatesError("2027-07-12", "", today)).toBe("end_missing");
    expect(nextDatesError("2027-07-12", "2027-07-10", today)).toBe("end_before");
    expect(nextDatesError("2027-07-12", "2027-07-12", today)).toBeNull();
    expect(nextDatesError(today, "2027-01-02", today)).toBeNull();
  });
  it("messages d'erreur sans négation ni tiret", () => {
    for (const t of Object.values(NEXT_DATES_ERROR_TEXT)) expect(t).not.toMatch(/\bne\b|\bpas\b|[—–]/);
  });
});

describe("FIN1 : d'abord au gardien recommandé", () => {
  it("seulement quand l'avis recommande", () => {
    expect(canProposeFirst({ would_recommend: true })).toBe(true);
    expect(canProposeFirst({ would_recommend: false })).toBe(false);
    expect(canProposeFirst(null)).toBe(false);
  });
  it("mot prêt au prénom et aux dates", () => {
    const m = nextDatesMessage("Maria Elisa", "2027-07-12", "2027-07-26");
    expect(m).toMatch(/^Bonjour Maria Elisa,/);
    expect(m).toMatch(/12 juillet au 26 juillet/);
    expect(m).not.toMatch(/[—–]/);
  });
  it("brouillon : colonnes reprises, nouvelles dates, privé", () => {
    const src: Record<string, unknown> = { title: "Garde de 2 chats", property_id: "p1", open_to: null, country: null, flexible_dates: true, status: "archived", start_date: "2026-04-14" };
    const p = nextDatesDraftPayload(src, "u1", "2027-07-12", "2027-07-26");
    expect(p).toMatchObject({ user_id: "u1", property_id: "p1", title: "Garde de 2 chats", start_date: "2027-07-12", end_date: "2027-07-26", status: "draft", open_to: [], country: "FR", flexible_dates: false, is_urgent: false });
    expect(NEXT_DATES_COPIED_COLUMNS).not.toContain("start_date");
    expect(NEXT_DATES_COPIED_COLUMNS).not.toContain("status");
  });
  it("le formulaire de publication reçoit l'annonce et les dates", () => {
    expect(nextDatesPublishHref("abc", "2027-07-12", "2027-07-26")).toBe("/sits/create?from=abc&mode=copy&debut=2027-07-12&fin=2027-07-26");
    const cs = read("src/pages/CreateSit.tsx");
    expect(cs).toMatch(/fromSitId && republishMode === "copy" && !draftIdParam/);
  });
});

describe("FIN1 : branchements", () => {
  it("la page d'avis ouvre la feuille des prochaines dates", () => {
    const page = read("src/pages/LeaveReview.tsx");
    expect(page).toMatch(/<NextDatesSheet/);
    expect(page).toMatch(/Choisir mes prochaines dates/);
    expect(page).toMatch(/would_recommend/);
  });
  it("la feuille passe par la proposition privée I2 et le contrôle de modération", () => {
    const sheet = read("src/components/review/NextDatesSheet.tsx");
    expect(sheet).toMatch(/createSitProposal\(/);
    expect(sheet).toMatch(/fetchProposalBlockers\(/);
    expect(sheet).toMatch(/moderateContent\(/);
    expect(sheet).toMatch(/D'abord à \$\{sitterName\}/);
    expect(sheet).not.toMatch(/[—–]/);
  });
  it("la carte du gardien dit « Garde terminée » après la garde", () => {
    expect(read("src/components/sits/ApplicationsList.tsx")).toMatch(/"completed" \|\| sitStatus === "archived" \? "Garde terminée"/);
  });
});

describe("FIN1b : bouton fixé au bas de la feuille", () => {
  it("le bouton vit dans un pied collant", () => {
    const sheet = read("src/components/review/NextDatesSheet.tsx");
    expect(sheet).toMatch(/sticky bottom-0[^"]*" data-testid="next-dates-footer"/);
  });
});
