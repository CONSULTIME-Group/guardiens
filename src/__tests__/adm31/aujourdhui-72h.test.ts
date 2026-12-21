/** Lot ADM31 (21/12/2026, lot B) : « Aujourd'hui » ne porte que les annonces qui partent dans les 72 h. */
import { describe, expect, it } from "vitest";
import { buildWorkList, type WorkListRaw } from "../../../supabase/functions/_shared/admin-work-list.ts";
import { buildGestures, TODAY_DEPARTURE_DAYS } from "@/lib/admin/gestures";

const NOW = new Date("2026-12-21T08:00:00Z").getTime();
const iso = (d: number) => new Date(NOW + d * 86_400_000).toISOString().slice(0, 10);
const unconfirmed = (sit: string) => ({
  id: `u-${sit}`, signal_type: "owner_sit_unconfirmed", severity: "critical", entity_type: "sit", entity_id: sit,
  detected_at: "2026-12-20T10:00:00Z", metadata: { sit_title: `Garde ${sit}` },
});
const build = (days: number[]) => {
  const sits = days.map((d, i) => ({ id: `s${i}`, start_date: iso(d), title: `Garde s${i}`, city: "Lyon", country: "FR" }));
  const raw = { sources: { signals: true, sits: true, queues: true, relances: true, health: true }, signals: sits.map((s) => unconfirmed(s.id)), sits, queues: [], relances_failed_7d: 0, health: [] } as unknown as WorkListRaw;
  return buildGestures(buildWorkList(raw, NOW), NOW);
};

describe("ADM31, Aujourd'hui limité aux départs sous 72 h", () => {
  it("le seuil est de 3 jours", () => expect(TODAY_DEPARTURE_DAYS).toBe(3));
  it("départ dans 2 jours : Aujourd'hui ; dans 5 jours : Cette semaine, sans couleur d'urgence", () => {
    const g = build([2, 5]);
    expect(g.find((x) => x.sitId === "s0")?.bucket).toBe("today");
    const later = g.find((x) => x.sitId === "s1")!;
    expect(later.bucket).toBe("week");
    expect(later.tone).toBe("normal");
    expect(later.chip).toBe("Départ dans 5 jours");
  });
});
