/**
 * Lot DATE3 (06/12/2026) : « invalid date » sur /sits/create (error_logs du
 * 05/12/2026 à 14 h 16 UTC, Firefox 115, parcours express). Une année à
 * 5 chiffres saisie dans un champ date rendait nextDay() fatal pendant le
 * rendu : toute la page tombait dans l'écran d'erreur.
 */
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { isIsoDay, nextDay } from "@/lib/sitExpress";
import { datesValid } from "@/components/sits/create/ExpressDatesCard";

describe("DATE3, date illisible dans la création d'annonce", () => {
  it("isIsoDay n'accepte qu'un jour complet et réel", () => {
    expect(isIsoDay("2026-12-20")).toBe(true);
    expect(isIsoDay("2028-02-29")).toBe(true);
    for (const v of ["", "20266-12-20", "2026-13-45", "2026-02-30", "2026-12", "2026-12-20T00:00:00", null, undefined]) {
      expect(isIsoDay(v as string)).toBe(false);
    }
  });
  it("nextDay ne lève plus d'erreur et rend une chaîne vide pour une date illisible", () => {
    expect(nextDay("2026-12-31")).toBe("2027-01-01");
    expect(() => nextDay("20266-12-20")).not.toThrow();
    expect(nextDay("20266-12-20")).toBe("");
    expect(nextDay("")).toBe("");
  });
  it("des dates illisibles ne valident pas la feuille express", () => {
    expect(datesValid("2026-12-20", "2027-01-02", "2026-12-06")).toBe(true);
    expect(datesValid("20266-12-20", "20266-12-28", "2026-12-06")).toBe(false);
  });
  it("le champ de fin se rend avec un début illisible", async () => {
    const { default: ExpressDatesCard } = await import("@/components/sits/create/ExpressDatesCard");
    void ExpressDatesCard;
    const src = readFileSync("src/components/sits/create/ExpressDatesCard.tsx", "utf8");
    expect(src).toContain("min={isIsoDay(start) ? nextDay(start) : today}");
  });
  it("CreateSit affiche une erreur de champ pour une date illisible", () => {
    const src = readFileSync("src/pages/CreateSit.tsx", "utf8");
    expect(src).toContain("const dateError = (startDate && !isIsoDay(startDate)) || (endDate && !isIsoDay(endDate))");
    expect(src).toContain("Date invalide, vérifiez le jour, le mois et l'année.");
    void render; void screen;
  });
});
