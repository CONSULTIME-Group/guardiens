/**
 * Lot CLE5b2a (09/12/2026) : balades des membres, relecture et fiche publique.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  MEMBER_WALK_BODY_MIN,
  emptyMemberWalk,
  memberWalkErrors,
  memberWalkPayload,
  shareWalkPath,
  walkErrorMessage,
  walkPath,
  walkSummarySentence,
  walkTags,
} from "@/lib/walks";
import { autoCheckLine, walkWait } from "@/lib/admin/walksAdmin";
import { legacyAppSource } from "@/test/legacyAppSource";

const read = (p: string) => readFileSync(p, "utf8");
const sql = read("drizzle/migrations/0218_cle5b2_balades_membres.sql");

describe("formulaire d'une balade de membre", () => {
  it("demande un départ, un nom de 6 signes, une durée, la distance, le parcours, 150 signes et 25 mots (lot CLE5b2c)", () => {
    expect(memberWalkErrors(emptyMemberWalk()).sort()).toEqual(["body", "distance", "duration", "name", "shape", "start"]);
    const body = "Une montée à l'ombre par le chemin du Rosaire jusqu'à l'esplanade de Fourvière, puis le retour tranquille par les jardins du Rosaire. Bonnes chaussures conseillées, la pente est raide au départ.";
    const ok = { ...emptyMemberWalk(), name: "Le tour du parc", startLabel: "Parc", startLat: 45.7, startLng: 4.8, durationMin: 45 as const,
      distanceBand: "2_4" as const, shape: "boucle" as const, body };
    expect(body.length).toBeGreaterThanOrEqual(MEMBER_WALK_BODY_MIN);
    expect(memberWalkErrors(ok)).toEqual([]);
    expect(memberWalkErrors({ ...ok, name: "Bof !" })).toEqual(["name"]);
    expect(memberWalkErrors({ ...ok, body: "a".repeat(200) })).toEqual(["body"]);
    expect(walkErrorMessage({ message: "WALK_MEMBER_BODY_SHORT" })).toMatch(/150 caractères et 25 mots/);
    expect(walkErrorMessage({ message: "WALK_DETAILS_REQUIRED" })).toMatch(/distance et le parcours/);
    const p = memberWalkPayload({ ...ok, photos: ["a", "b", "c", "d"] }, "Lyon", "lyon");
    expect(p.guide_slug).toBe("lyon");
    expect(p.photos).toHaveLength(3);
    expect(p.share_in_guide).toBe(true);
  });

  it("adresses et messages", () => {
    expect(walkPath("lyon", "du-rosaire-abc123")).toBe("/guides/lyon/balades/du-rosaire-abc123");
    expect(shareWalkPath({ guide: "lyon" })).toBe("/balades/partager?ville=lyon");
    expect(shareWalkPath({ sit: "s1" })).toBe("/balades/partager?garde=s1");
    expect(walkErrorMessage({ message: "WALK_TOO_MANY_PENDING" })).toMatch(/Trois de vos balades/);
    expect(walkErrorMessage({ message: "WALK_NO_GUIDE" })).toMatch(/25 km/);
  });

  it("fiche : repères et phrase des faits", () => {
    const w = { duration_min: 45, distance_band: "2_4" as const, shape: "boucle" as const, leash: "laisse" as const, water: true, shade: true,
      start_label: "chemin du Rosaire", city: "Lyon", reviewed_at: "2026-12-09T10:00:00Z" };
    expect(walkTags(w)).toEqual(["45 min", "2 à 4 km", "Boucle", "En laisse", "Point d'eau", "Ombre"]);
    expect(walkSummarySentence(w)).toBe(
      "Boucle de 2 à 4 km au départ de chemin du Rosaire, à Lyon. Comptez 45 minutes de marche, en grande partie à l'ombre. Chien en laisse sur le parcours. Point d'eau sur le chemin. Balade relue par l'équipe Guardiens en décembre 2026.",
    );
  });
});

describe("relecture", () => {
  it("âge de l'attente et contrôle automatique", () => {
    const now = Date.parse("2026-12-09T20:00:00Z");
    expect(walkWait("2026-12-09T01:00:00Z", now).label).toBe("Reçue aujourd'hui");
    expect(walkWait("2026-12-06T20:00:00Z", now)).toEqual({ label: "Attend depuis 3 jours", urgent: true });
    expect(autoCheckLine({ auto_flags: ["coordonnees_retirees"] })).toMatch(/à relire$/);
    expect(autoCheckLine({ auto_flags: [] })).toBe("Texte sans numéro, sans adresse et sans lien");
  });
});

describe("migration 0218", () => {
  it("repère, statut à corriger, règles du membre", () => {
    expect(sql).toContain("cle5b2_balades_membres");
    expect(sql).toMatch(/'en_relecture', 'a_corriger', 'publiee'/);
    expect(sql).toContain("char_length(v_body) < 120");
    expect(sql).toContain("WALK_TOO_MANY_PENDING");
    expect(sql).toContain("haversine_km(v_lat, v_lng, v_home_lat, v_home_lng) < 0.3");
    expect(sql).toContain("mission-photos/' || v_user::text");
  });
  it("droits : lectures publiques ouvertes, écritures aux membres, merci fermé", () => {
    expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.get_city_walks(text, integer) TO anon, authenticated, service_role;");
    expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.get_public_walk(text, text) TO anon, authenticated, service_role;");
    expect(sql).toContain("REVOKE ALL ON FUNCTION public.walk_save_member(jsonb, uuid, uuid) FROM PUBLIC, anon;");
    expect(sql).toContain("REVOKE ALL ON public.walk_thanks FROM anon, authenticated;");
    expect(sql.indexOf("GRANT ALL ON public.walk_thanks TO service_role")).toBeLessThan(sql.indexOf("ALTER TABLE public.walk_thanks ENABLE"));
  });
  it("publication : file Prerender du guide et de la fiche, message à l'auteur", () => {
    expect(sql).toContain("enqueue_seo_url('/guides/' || v_row.guide_slug)");
    expect(sql).toContain("'/guides/' || v_row.guide_slug || '/balades/' || v_row.slug");
    expect(sql).toContain("'Votre balade est en ligne'");
  });
});

describe("branchements", () => {
  it("routes, guide, avis, admin", () => {
    const app = legacyAppSource();
    expect(app).toContain('path="/guides/:slug/balades/:walkSlug"');
    expect(app).toContain('path="/balades/partager" element={<ProtectedRoute><ShareWalk /></ProtectedRoute>}');
    expect(app).toContain('path="/admin/balades"');
    expect(read("src/pages/GuideDetail.tsx")).toContain("<GuideWalksBlock guideSlug={guide.slug} city={guide.city}");
    // Lot CLE11 : le bloc vit dans WalkAfterSit, branché par la page d'avis.
    expect(read("src/pages/LeaveReview.tsx")).toContain("<WalkAfterSit sitId={sitId} />");
    expect(read("src/components/walks/WalkAfterSit.tsx")).toContain('data-testid="review-share-walk"');
    // Lot BAL2 : un onglet de la page Entraide & sorties.
    expect(read("src/routes/_admin/admin/balades/index.tsx")).toContain("/admin/small-missions?tab=balades");
    expect(read("src/components/admin/AdminSidebar.tsx")).not.toContain("/admin/balades");
  });
  it("aucun tiret cadratin ni demi-cadratin", () => {
    for (const f of ["src/pages/ShareWalk.tsx", "src/pages/WalkDetail.tsx", "src/pages/admin/_components/entraide/WalksTab.tsx", "src/components/walks/GuideWalksBlock.tsx"]) {
      expect(read(f)).not.toMatch(/[–—]/);
    }
  });
});
