/** Lot ADM23 (21/12/2026) : un geste humain met la ligne en attente de réponse, elle ne revient pas aussitôt. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { waitingJournal, waitingTitle } from "@/lib/admin/waiting";
import { buildWorkList } from "@/lib/admin/pilotage";

const sql = readFileSync("drizzle/migrations/0237_adm23_attente_reponse.sql", "utf8");

describe("ADM23, migration 0237", () => {
  it("pose 72 h de silence après un geste et le retire à la réouverture", () => {
    expect(sql).toContain("interval '72 hours'");
    expect(sql).toContain("trg_admin_signals_snooze_after_gesture");
    expect(sql).toContain("trg_admin_signals_respect_snooze");
  });
  it("laisse revenir un signal dont le départ est dans moins de 48 h", () => {
    expect(sql).toContain("+ 2");
  });
  it("tout geste humain pose le silence, sauf fermeture automatique, et une entité vide est ignorée", () => {
    expect(sql).toContain("NEW.action_taken NOT LIKE 'auto_resolved%'");
    expect(sql).toContain("NEW.entity_id IS NOT NULL");
  });
  it("reporter n'accepte que 3 ou 7 jours et reste fermé à anon", () => {
    expect(sql).toContain("p_days NOT IN (3, 7)");
    expect(sql).toContain("FROM PUBLIC, anon;");
  });
});

describe("ADM23, site", () => {
  const w = { signal_type: "pending_application", entity_type: "application", entity_id: "x", gesture: "owner_written", at: "2026-12-20T10:00:00Z", until: "2026-12-23T10:00:00Z", admin_id: "me", metadata: { owner_first_name: "Anne", sit_city: "Lyon" } };
  it("journal d'une ligne, dit par vous", () => {
    expect(waitingJournal(w, "me")).toBe("Écrit au propriétaire le 20/12 par vous, retour le 23/12 en cas de silence");
    expect(waitingTitle(w)).toBe("Candidature sans réponse · Anne · Lyon");
  });
  it("le modèle porte les lignes en attente", () => {
    expect(buildWorkList({ waiting: [w] } as never).waiting).toHaveLength(1);
    expect(buildWorkList({} as never).waiting).toEqual([]);
  });
});
