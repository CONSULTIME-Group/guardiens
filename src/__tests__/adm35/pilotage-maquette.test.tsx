/** Lot ADM35 (21/12/2026) : lignes regroupées, choix de la distance, une action principale par ligne. */
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { buildWorkList, DRAFT_HUMAN_DAYS, type WorkListRaw } from "../../../supabase/functions/_shared/admin-work-list.ts";
import { buildGestures, foldForPilotage, type Gesture } from "@/lib/admin/gestures";
import { GROUP_RADIUS_CHOICES, GroupBroadcastDialog, radiusOptions } from "@/pages/admin/_components/dashboard/GroupBroadcast";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: vi.fn() } } }));

const NOW = new Date("2026-12-21T08:00:00Z").getTime();
const iso = (d: number) => new Date(NOW + d * 86_400_000).toISOString().slice(0, 10);
const line = (key: string, extra: Partial<Gesture> = {}): Gesture => ({
  key, bucket: "today", family: "site", title: key, detail: "", chip: "Aujourd'hui", tone: "urgent",
  kind: "link", actionLabel: "Voir", links: [], signals: [], sort: 1, ...extra,
});

describe("ADM35, regroupements", () => {
  it("les deux lignes d'erreurs du site n'en font qu'une", () => {
    const out = foldForPilotage([
      line("site:errors", { title: "Lire les nouvelles erreurs du site", detail: "12 nouvelle(s) erreur(s) depuis 24 h", link: "/admin/errors" }),
      line("site:errorsOld", { title: "Corriger 7 erreurs du site ouvertes depuis plus de 24 h", detail: "La plus ancienne date du 19/12.", link: "/admin/errors" }),
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].title).toBe("Traiter les erreurs du site");
    expect(out[0].detail).toBe("12 nouvelle(s) erreur(s) depuis 24 h, 7 erreurs du site ouvertes depuis plus de 24 h. La plus ancienne date du 19/12.");
    expect(out[0].link).toBe("/admin/errors");
  });
  it("les annonces hors de France tiennent en une ligne dépliable", () => {
    const out = foldForPilotage([
      line("abroad:a", { title: "Vérifier l'annonce hors de France : Garde au Maroc", kind: "link", bucket: "week" }),
      line("abroad:b", { title: "Vérifier l'annonce hors de France : Garde au Chili", kind: "link", bucket: "week" }),
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].kind).toBe("more");
    expect(out[0].title).toBe("Vérifier 2 annonces hors de France");
    expect(out[0].children).toHaveLength(2);
  });
  it("un brouillon devient une ligne à 3 jours du départ, avant il reste à la relance automatique", () => {
    expect(DRAFT_HUMAN_DAYS).toBe(3);
    const draft = (sit: string) => ({ id: `d-${sit}`, signal_type: "stale_draft", severity: "critical", entity_type: "sit", entity_id: sit, detected_at: "2026-12-20T10:00:00Z", metadata: { sit_title: "Garde", city: "Lyon", owner_id: `o-${sit}` } });
    const raw = {
      sources: { signals: true, sits: true, queues: true, relances: true, health: true },
      signals: [draft("a"), draft("b")],
      sits: [{ id: "a", start_date: iso(2), title: "Garde a", city: "Lyon", country: "FR" }, { id: "b", start_date: iso(5), title: "Garde b", city: "Lyon", country: "FR" }],
      queues: [], relances_failed_7d: 0, health: [],
    } as unknown as WorkListRaw;
    const model = buildWorkList(raw, NOW);
    expect(buildGestures(model, NOW).map((g) => g.sitId)).toEqual(["a"]);
    expect(model.auto).toEqual([{ type: "stale_draft", count: 1 }]);
  });
});

describe("ADM35, distance de diffusion", () => {
  it("les distances proposées s'arrêtent au seuil de confirmation et gardent celle de l'annonce", () => {
    expect(Math.max(...GROUP_RADIUS_CHOICES)).toBe(200);
    expect(radiusOptions(45)).toContain(45);
    expect(radiusOptions(500)).not.toContain(500);
  });
  it("chaque annonce a sa distance, et une distance commune s'applique à toutes", () => {
    const sig = (id: string, km: number) => ({ id, signal_type: "no_applications", severity: "info", entity_type: "sit", entity_id: id, detected_at: "2026-12-20T10:00:00Z", metadata: { eligible_radius_km: km } });
    const lines = [
      line("sit:a", { kind: "broadcast", sitId: "a", title: "Garde a : aucune candidature", chip: "Départ demain", signals: [sig("a", 30)] as never }),
      line("sit:b", { kind: "broadcast", sitId: "b", title: "Garde b : aucune candidature", chip: "Départ dans 5 jours", signals: [sig("b", 80)] as never }),
    ];
    render(<QueryClientProvider client={new QueryClient()}><GroupBroadcastDialog open onOpenChange={() => {}} lines={lines} /></QueryClientProvider>);
    const a = screen.getByLabelText("Distance de diffusion pour Garde a") as HTMLSelectElement;
    const b = screen.getByLabelText("Distance de diffusion pour Garde b") as HTMLSelectElement;
    expect([a.value, b.value]).toEqual(["30", "80"]);
    fireEvent.change(screen.getByLabelText("Distance pour toutes"), { target: { value: "50" } });
    expect([a.value, b.value]).toEqual(["50", "50"]);
    fireEvent.change(b, { target: { value: "100" } });
    expect([a.value, b.value]).toEqual(["50", "100"]);
    expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Diffuser la sélection (2)" })).toBeTruthy();
  });
});

describe("ADM35, une action principale par ligne", () => {
  it("les gestes secondaires sont sous « … »", () => {
    const src = readFileSync("src/pages/admin/_components/dashboard/PilotageBlocks.tsx", "utf8");
    expect(src).toContain('aria-label="Plus de gestes"');
    expect(src).toContain("{menu && (");
  });
});
