/** Lot VIT5 : sur l'accueil, un coup de main qui dure montre sa période, comme sur sa fiche. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { homeNeedWhen } from "@/components/landing/LiveListingsStrip";
import { needWhenLabel } from "@/lib/needVisual";

describe("date d'un coup de main sur l'accueil (lot VIT5)", () => {
  it("une période s'écrit comme sur la fiche publique", () => {
    expect(homeNeedWhen("2026-12-26", "2027-01-22")).toBe("Du 26 déc. au 22 janv.");
    expect(homeNeedWhen("2026-12-26", "2027-01-22")).toBe(needWhenLabel("2026-12-26", "2027-01-22"));
    expect(homeNeedWhen(null, "2027-01-22")).toBe("Jusqu'au 22 janv.");
  });
  it("un seul jour garde sa date, sans date rien ne s'affiche", () => {
    expect(homeNeedWhen("2027-01-15", null)).toBe("15 janv.");
    expect(homeNeedWhen("2027-01-15", "2027-01-15")).toBe("15 janv.");
    expect(homeNeedWhen(null, null)).toBeNull();
  });
  it("la vitrine lit la date de fin en base", () => {
    const src = readFileSync("src/components/landing/LiveListingsStrip.tsx", "utf8");
    expect(src).toMatch(/date_needed, end_date, photos/);
    expect(src).toContain("endDate: mission.end_date");
  });
});
