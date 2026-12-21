/** Lot ADM24 (21/12/2026) : une candidature sans réponse depuis 14 jours remonte dans « Aujourd'hui ». */
import { describe, it, expect } from "vitest";
import { unansweredDays, UNANSWERED_APPLICATION_DAYS } from "@/lib/admin/gestures";

const NOW = Date.parse("2026-12-21T09:00:00Z");
const sig = (hours: number, detected: string) =>
  ({ id: "s", signal_type: "pending_application", severity: "critical", entity_type: "application", entity_id: "a", detected_at: detected, metadata: { hours_since_created: hours } }) as never;

describe("ADM24, seuil de 14 jours", () => {
  it("le seuil est de 14 jours", () => expect(UNANSWERED_APPLICATION_DAYS).toBe(14));
  it("compte l'âge relevé à la détection plus le temps écoulé depuis", () => {
    expect(unansweredDays([sig(24 * 10, "2026-12-17T09:00:00Z")], NOW)).toBe(14);
  });
  it("une candidature récente reste sous le seuil", () => {
    expect(unansweredDays([sig(30, "2026-12-21T07:00:00Z")], NOW)).toBe(1);
  });
  it("garde la plus ancienne et ignore les autres types", () => {
    const other = { ...(sig(9999, "2026-12-01T00:00:00Z") as object), signal_type: "stale_draft" } as never;
    expect(unansweredDays([sig(48, "2026-12-21T08:00:00Z"), sig(24 * 20, "2026-12-21T08:00:00Z"), other], NOW)).toBe(20);
  });
});
