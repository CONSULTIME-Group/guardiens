/** Lot N0 (29/12/2026) : titres d'alerte justes, aucun conseil le jour d'une alerte. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { alertedOn, holdForAlert, parisDayOf } from "../../../supabase/functions/_shared/alert-same-day";
import { isNearForRecipient } from "../../../supabase/functions/_shared/far-listing";

const TPL = readFileSync("supabase/functions/_shared/transactional-email-templates/nearby-sit-alert.tsx", "utf8");
const ENGINE = readFileSync("supabase/functions/evaluate-journeys/index.ts", "utf8");
const H = 3600_000;

describe("N0, « près de chez vous »", () => {
  it("jusqu'à 50 km, distance connue seulement", () => {
    expect(isNearForRecipient(0.4)).toBe(true);
    expect(isNearForRecipient(50)).toBe(true);
    expect(isNearForRecipient(50.1)).toBe(false);
    expect(isNearForRecipient(150)).toBe(false);
    expect(isNearForRecipient(null)).toBe(false);
    expect(isNearForRecipient(undefined)).toBe(false);
  });
  it("le gabarit passe par un seul titre, sans promesse sur le secteur", () => {
    expect(TPL.match(/près de chez vous'/g)).toHaveLength(1);
    expect(TPL).toContain("`Une annonce à ${km} km de chez vous`");
    expect(TPL).not.toMatch(/peu de gardiens|dans votre secteur/);
  });
});

describe("N0, conseil et alerte", () => {
  const now = Date.parse("2026-12-29T09:16:00Z");
  it("compte le jour civil à Paris", () => {
    expect(parisDayOf("2026-12-28T23:30:00Z")).toBe("2026-12-29");
    const set = alertedOn([
      { recipient_email: "Camille@Exemple.fr", created_at: "2026-12-28T23:30:00Z" },
      { recipient_email: "hier@exemple.fr", created_at: "2026-12-28T20:00:00Z" },
      { recipient_email: null, created_at: "2026-12-29T07:00:00Z" },
    ], now);
    expect([...set]).toEqual(["camille@exemple.fr"]);
  });
  it("retient le conseil, 72 heures au plus, jamais la bienvenue", () => {
    const base = { template: "reactivation-d30", alertedToday: true, nowMs: now };
    expect(holdForAlert({ ...base, dueAtMs: now - H })).toBe(true);
    expect(holdForAlert({ ...base, dueAtMs: now - 72 * H })).toBe(false);
    expect(holdForAlert({ ...base, alertedToday: false, dueAtMs: now })).toBe(false);
    expect(holdForAlert({ ...base, template: "onboarding-j1", dueAtMs: now })).toBe(false);
  });
  it("le moteur consulte la règle avant de choisir les annonces", () => {
    expect(ENGINE.indexOf("if (holdForAlert({")).toBeGreaterThan(ENGINE.indexOf("reason: 'frequency_capped'"));
    expect(ENGINE.indexOf("if (holdForAlert({")).toBeLessThan(ENGINE.indexOf("if (NEARBY_CONDITIONED_TEMPLATES.has("));
  });
});
