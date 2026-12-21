/** Lot ADM29 (21/12/2026, audit point 3) : une annonce hors de France se regroupe en une seule ligne. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { buildWorkList, type WorkListRaw } from "../../../supabase/functions/_shared/admin-work-list.ts";
import { buildGestures } from "@/lib/admin/gestures";

const NOW = new Date("2026-12-21T08:00:00Z").getTime();
const SIT = "b06d40e6-63fd-4f60-87d8-4b0876d2f9b2";
const sig = (id: string, type: string, severity: string, entity: string, metadata: Record<string, unknown> = {}) => ({
  id, signal_type: type, severity, entity_type: entity, entity_id: entity === "sit" ? SIT : "owner-1",
  detected_at: "2026-12-17T08:22:31Z", metadata,
});
const signals = [
  sig("1", "owner_missing_coordinates", "warning", "profile", { sit_id: SIT, sit_title: "Garde de la maison, à Essaouira" }),
  sig("2", "sit_published_zero_reach", "critical", "sit", { city: "Essaouira" }),
  sig("3", "no_applications", "info", "sit", { sit_title: "Garde de la maison, à Essaouira", owner_id: "owner-1", start_date: "2027-01-01" }),
];
const build = (country: string) => {
  const raw = {
    sources: { signals: true, sits: true, queues: true, relances: true, health: true }, signals,
    sits: [{ id: SIT, title: "Garde de la maison", city: "Essaouira", start_date: "2027-01-01", country }], queues: [], relances_failed_7d: 0, health: [],
  } as unknown as WorkListRaw;
  const model = buildWorkList(raw, NOW);
  return { model, gestures: buildGestures(model, NOW) };
};

describe("ADM29, annonce hors de France", () => {
  it("les trois signaux d'Essaouira donnent une seule ligne", () => {
    const { gestures, model } = build("MA");
    expect(gestures).toHaveLength(1);
    expect(gestures[0].title).toContain("hors de France");
    expect(gestures[0].signals).toHaveLength(3);
    expect(model.technique).toHaveLength(0);
  });
  it("la ligne ouvre l'annonce, dit le pays en mots et reste fermable", () => {
    const g = build("MA").gestures[0];
    expect(g.kind).toBe("link");
    expect(g.link).toBe(`/admin/listings?sit=${SIT}`);
    expect(g.detail).toContain("au Maroc");
    expect(g.title).toBe("Vérifier l'annonce hors de France : Garde de la maison, Essaouira");
  });
  it("la Guadeloupe et la Polynésie française restent dans le traitement normal", () => {
    for (const c of ["GP", "PF", "FR"]) expect(build(c).gestures.some((g) => g.title.includes("hors de France"))).toBe(false);
  });
  it("une annonce en France garde son traitement", () => {
    const { gestures } = build("FR");
    expect(gestures.some((g) => g.title.includes("hors de France"))).toBe(false);
  });
  it("la migration ajoute le pays à la lecture et se rejoue", () => {
    const sql = readFileSync("drizzle/migrations/0238_adm29_pays_annonce.sql", "utf8");
    expect(sql).toContain("'country', si.country");
    expect(sql).toContain("RETURN;");
  });
});
