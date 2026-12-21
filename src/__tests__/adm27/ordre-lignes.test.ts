/** Lot ADM27 (21/12/2026, audit points 5, 6, 7) : brouillons datés, départs lointains sous « Plus tard ». */
import { describe, expect, it } from "vitest";
import { buildWorkList, type WorkListRaw } from "../../../supabase/functions/_shared/admin-work-list.ts";
import { buildGestures, gesturesSentence } from "@/lib/admin/gestures";

const NOW = new Date("2026-12-21T08:00:00Z").getTime();
const DAY = 86_400_000;
const iso = (days: number) => new Date(NOW + days * DAY).toISOString().slice(0, 10);

const draft = (id: string, sit: string, startIn: number) => ({
  id, signal_type: "stale_draft", severity: "critical", entity_type: "sit", entity_id: sit, detected_at: "2026-12-20T10:00:00Z",
  metadata: { sit_title: `Garde ${sit}`, city: `Ville ${sit}`, start_date: iso(startIn), owner_id: `o-${sit}`, owner_first_name: "Sami", days_since_created: 16 },
});
const noApp = (id: string, sit: string, startIn: number) => ({
  id, signal_type: "no_applications", severity: "warning", entity_type: "sit", entity_id: sit, detected_at: "2026-12-20T10:00:00Z",
  metadata: { sit_title: `Garde ${sit}`, sit_city: `Ville ${sit}`, days_published: 4, days_since_published: 4, eligible_sitters_count: 6, owner_id: `o-${sit}`, start_date: iso(startIn) },
});
const build = (signals: unknown[], sits: { id: string; start_date: string; title: string; city: string }[]) => {
  const raw = { sources: { signals: true, sits: true, queues: true, relances: true, health: true }, signals, sits, queues: [], relances_failed_7d: 0, health: [] } as unknown as WorkListRaw;
  return buildGestures(buildWorkList(raw, NOW), NOW);
};
const sit = (id: string, startIn: number) => ({ id, start_date: iso(startIn), title: `Garde ${id}`, city: `Ville ${id}` });

describe("ADM27, lignes du poste de pilotage", () => {
  it("un brouillon qui part sous 72 h dit son âge et sa date de départ", () => {
    const g = build([draft("1", "a", 2)], [sit("a", 2)]);
    expect(g).toHaveLength(1);
    expect(g[0].detail).toContain("Brouillon créé il y a 16 jours.");
    expect(g[0].detail).toMatch(/Départ le \d+/);
  });
  it("lot ADM35 : un brouillon qui part dans 5 jours reste à la relance automatique", () => {
    expect(build([draft("1", "a", 5)], [sit("a", 5)])).toHaveLength(0);
  });
  it("les annonces à 5 et 11 jours forment un geste groupé, rangé sous Cette semaine", () => {
    const g = build([noApp("1", "a", 11), noApp("2", "b", 5)], [sit("a", 11), sit("b", 5)]);
    expect(g).toHaveLength(1);
    expect(g[0].kind).toBe("group");
    expect(g[0].bucket).toBe("week");
    expect(g[0].children?.map((x) => x.sitId)).toEqual(["b", "a"]);
  });
  it("la phrase compte les trois paliers", () => {
    const base = { bucket: "today" } as never;
    const list = [base, { bucket: "week" } as never, { bucket: "later" } as never, { bucket: "later" } as never];
    expect(gesturesSentence(list)).toBe("1 geste aujourd'hui, 1 cette semaine, 2 plus tard.");
    expect(gesturesSentence([{ bucket: "later" } as never])).toBe("1 geste plus tard.");
  });
});
