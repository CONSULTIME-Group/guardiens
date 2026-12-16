/**
 * Lot ANNUL2 (16/12/2026) : le propriétaire revient sur son choix dans l'heure.
 * Essai à blanc en production le 16/12 (transaction annulée) sur l'annonce de
 * Karine : acceptation, délai trouvé, retour arrière, garde rouverte, deux
 * candidatures en attente, deux messages système.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const mig = read("drizzle/migrations/0233_annul2_revenir_sur_mon_choix.sql");
const header = read("src/components/messages/ConversationHeader.tsx");

describe("ANNUL2 : migration", () => {
  it("trace l'acceptation sans toucher à accept_application", () => {
    expect(mig).toContain("annul2_revenir_sur_mon_choix");
    expect(mig).toContain("current_setting('app.via_accept_rpc', true)");
    expect(mig).not.toMatch(/CREATE OR REPLACE FUNCTION public\.accept_application/);
  });
  it("délai d'une heure, propriétaire seul, garde à venir", () => {
    expect(mig).toContain("interval '1 hour'");
    expect(mig).toContain("RAISE EXCEPTION 'not_owner'");
    expect(mig).toContain("s.start_date > current_date");
  });
  it("ne rouvre que les refus de cette acceptation", () => {
    expect(mig).toContain("l.txid = v_log.txid");
    expect(mig).toContain("a.declined_at IS NULL");
  });
  it("journal fermé aux membres, fonctions fermées aux visiteurs", () => {
    expect(mig).toContain("REVOKE ALL ON TABLE public.accept_choice_log FROM PUBLIC, anon, authenticated;");
    expect(mig).toContain("REVOKE ALL ON FUNCTION public.undo_accept_application(uuid) FROM PUBLIC, anon;");
  });
});

describe("ANNUL2 : conversation", () => {
  it("bouton dans l'heure, confirmation, repli sans migration", () => {
    expect(header).toContain('data-testid="annul2-undo"');
    expect(header).toContain("Garder mon choix");
    expect(header).toContain('"accept_undo_deadline"');
    expect(header).toContain("Fonction absente (site publié avant la migration)");
  });
});
