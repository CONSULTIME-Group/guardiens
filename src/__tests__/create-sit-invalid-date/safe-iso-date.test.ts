import { describe, it, expect } from "vitest";
import {
  safeIsoDate, isValidIsoDate, sitDateError, formatIsoDateFr,
  INVALID_DATE_MESSAGE, END_BEFORE_START_MESSAGE,
} from "@/lib/safeIsoDate";

const today = "2026-12-06";

describe("dates du formulaire de création d'annonce", () => {
  it("chaîne vide : champ vide, aucune erreur levée", () => {
    expect(isValidIsoDate("")).toBe(false);
    expect(safeIsoDate("")).toBe("");
    expect(sitDateError("", "", today)).toBeNull();
    expect(formatIsoDateFr("", { day: "2-digit" })).toBeNull();
  });

  it("2026-13-45 : message de champ, aucun plantage", () => {
    expect(isValidIsoDate("2026-13-45")).toBe(false);
    expect(() => formatIsoDateFr("2026-13-45", { day: "2-digit", month: "long" })).not.toThrow();
    expect(formatIsoDateFr("2026-13-45", { day: "2-digit" })).toBeNull();
    expect(sitDateError("2026-13-45", "2026-12-20", today)).toBe(INVALID_DATE_MESSAGE);
    expect(sitDateError("2026-12-20", "2026-02-30", today)).toBe(INVALID_DATE_MESSAGE);
  });

  it("fin avant début : refusée", () => {
    expect(sitDateError("2026-12-20", "2026-12-10", today)).toBe(END_BEFORE_START_MESSAGE);
  });

  it("brouillon avec date invalide : restauré comme vide", () => {
    const draft = { startDate: "2026-13-45", endDate: "abc", other: undefined };
    expect(safeIsoDate(draft.startDate)).toBe("");
    expect(safeIsoDate(draft.endDate)).toBe("");
    expect(safeIsoDate(draft.other)).toBe("");
    expect(safeIsoDate(null)).toBe("");
  });

  it("dates valides : comportement inchangé", () => {
    expect(safeIsoDate("2026-12-20")).toBe("2026-12-20");
    expect(sitDateError("2026-12-20", "2026-12-27", today)).toBeNull();
    expect(formatIsoDateFr("2026-12-20", { day: "2-digit", month: "long", year: "numeric" })).toBe("20 décembre 2026");
  });
});
