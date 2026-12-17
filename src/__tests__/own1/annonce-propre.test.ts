/**
 * Lot OWN1 (17/12/2026) : un membre ne se voit jamais proposer sa propre
 * annonce (retour de Christian, propriétaire et gardien : « on me propose de
 * garder un chien, c'est mon annonce »).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  selectNearbyOpenSits,
  type OpenSitRow,
} from "../../../supabase/functions/_shared/nearby-open-sits.ts";

const NOW = "2026-12-17T08:00:00.000Z";

function sit(id: string, userId: string): OpenSitRow {
  return {
    id,
    user_id: userId,
    slug: id,
    title: "Garde d'un chien",
    city: "Bourg-Sainte-Marie",
    start_date: "2026-12-20",
    end_date: "2026-12-27",
    created_at: "2026-12-05T00:00:00.000Z",
    status: "published",
    accepting_applications: true,
    hidden_at: null,
    moderation_hidden_at: null,
    owner_latitude: 48.2,
    owner_longitude: 5.6,
  };
}

describe("OWN1 : jamais sa propre annonce", () => {
  it("les relances écartent les annonces de leur destinataire", () => {
    const rows = [sit("a", "christian"), sit("b", "autre")];
    const r = selectNearbyOpenSits(rows, { latitude: 48.2, longitude: 5.6, userId: "christian" }, { nowIso: NOW });
    expect(r.sits.map((s) => s.id)).toEqual(["b"]);
  });
  it("sans autre annonce, rien n'est proposé (report normal)", () => {
    const r = selectNearbyOpenSits([sit("a", "christian")], { latitude: null, longitude: null, userId: "christian" }, { nowIso: NOW });
    expect(r.sits).toHaveLength(0);
    expect(r.reason).toBe("no_open_sit");
  });
  it("sans userId, comportement inchangé", () => {
    const r = selectNearbyOpenSits([sit("a", "christian")], { latitude: 48.2, longitude: 5.6 }, { nowIso: NOW });
    expect(r.sits).toHaveLength(1);
  });
  it("les envois passent le destinataire à la sélection", () => {
    expect(readFileSync("supabase/functions/evaluate-journeys/index.ts", "utf8").match(/userId: \(profile as any\)\.id \?\? null/g)).toHaveLength(2);
    expect(readFileSync("supabase/functions/nudge-sitter-dormant/index.ts", "utf8")).toContain("userId: s.sitter_id");
  });
  it("le récapitulatif d'alertes écarte annonces et coups de main de son auteur", () => {
    const src = readFileSync("supabase/functions/send-alert-digest/index.ts", "utf8");
    expect(src).toContain("if (sit.user_id === profile.id) continue;");
    expect(src).toContain("if (m.user_id === profile.id) continue;");
  });
  it("la liste des gardes et les gardes proches masquent les annonces du membre", () => {
    expect(readFileSync("src/components/search/SearchSitter.tsx", "utf8")).toContain("s.user_id !== user.id");
    expect(readFileSync("src/components/sits/fiche2/Fiche2NearbySits.tsx", "utf8")).toContain("s.user_id !== user.id");
  });
});
