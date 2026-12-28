/** Lot ADM32 (21/12/2026, lot B) : diffuser plusieurs annonces sans candidature d'un geste. */
import { describe, expect, it } from "vitest";
import { groupBroadcastTargets } from "@/lib/admin/gestures";
import { clampRadiusInput, needsRadiusConfirmation } from "@/lib/proximityRadius";

const sig = (id: string, radius?: number) => ({ id, signal_type: "no_applications", metadata: radius ? { eligible_radius_km: radius } : {} });
const line = (key: string, sitId: string, radius?: number, extra: Record<string, unknown> = {}) =>
  ({ key, kind: "broadcast", sitId, title: `Garde ${sitId} : aucune candidature`, chip: "Départ dans 9 jours", signals: [sig(`s-${sitId}`, radius)], ...extra }) as never;
const run = (list: never[]) => groupBroadcastTargets(list, clampRadiusInput, needsRadiusConfirmation);

describe("ADM32, diffusion groupée", () => {
  it("prend les annonces à diffuser, celles du groupe lointain comprises", () => {
    const far = { key: "sit:far", kind: "more", signals: [], children: [line("sit:c", "c", 80)] } as never;
    const t = run([line("sit:a", "a", 40), line("sit:b", "b"), far]);
    expect(t.map((x) => x.sitId)).toEqual(["a", "b", "c"]);
    expect(t[0]).toMatchObject({ signalId: "s-a", radiusKm: 40, label: "Garde a" });
    expect(t[1].radiusKm).toBe(150);
  });
  it("laisse hors du groupe le rayon de plus de 200 km, garde le propriétaire absent avec ses jours", () => {
    const t = run([line("sit:a", "a", 40, { ownerAbsentDays: 30 }), line("sit:b", "b", 500), line("sit:c", "c", 60)]);
    expect(t.map((x) => [x.sitId, x.absentDays])).toEqual([["a", 30], ["c", null]]);
  });
  it("ignore les lignes qui ne sont pas des diffusions", () => {
    expect(run([{ key: "x", kind: "write", sitId: "z", signals: [sig("q")] } as never])).toEqual([]);
  });
});
