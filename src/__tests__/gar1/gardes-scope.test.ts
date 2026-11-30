import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  GARDE_READ_STATUSES, compareGardes, gardeFilterMatches, gardePhase, isFrenchCountry, isGardeRow,
  isReviewMissingAfter14Days, reviewFollowupLine, reviewNeedsTeam, type GardePhase,
} from "@/lib/admin/gardesScope";
import { isAutomaticTransition, statusHistoryEvents } from "@/lib/admin/listingHistory";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf-8");
const NOW = new Date(2026, 10, 30, 9, 0, 0); // 30/11/2026
const none = { owner: false, sitter: false };

/**
 * Lot GAR1 (30/11/2026) : relevé en ligne du même jour, 14 gardes avec un
 * gardien accepté, la page en montrait 7 (les terminées archivées à J+30
 * disparaissaient) et 8 annonces retirées sans gardien remplissaient la vue.
 */
describe("ce qu'est une garde", () => {
  it("lit les cinq statuts, archivées comprises", () => {
    expect([...GARDE_READ_STATUSES]).toEqual(["confirmed", "in_progress", "completed", "cancelled", "archived"]);
  });

  it("garde une archivée qui a eu un gardien (Sallertaine, Reims, Montaigu-de-Quercy)", () => {
    expect(isGardeRow({ status: "archived" }, { hasSitter: true, wentConfirmed: true })).toBe(true);
  });

  it("écarte une annonce retirée avant toute acceptation (Puycelsi, Québec, Massat…)", () => {
    expect(isGardeRow({ status: "cancelled" }, { hasSitter: false, wentConfirmed: false })).toBe(false);
    expect(isGardeRow({ status: "archived" }, { hasSitter: false, wentConfirmed: false })).toBe(false);
  });

  it("garde une annulation après confirmation (Santeny, confirmée puis annulée)", () => {
    expect(isGardeRow({ status: "cancelled" }, { hasSitter: false, wentConfirmed: true })).toBe(true);
  });

  it("écarte un masquage par l'équipe", () => {
    expect(isGardeRow({ status: "cancelled", hidden_by: "a1" }, { hasSitter: true, wentConfirmed: true })).toBe(false);
  });

  it("écarte brouillons, annonces publiées et expirées", () => {
    for (const status of ["draft", "published", "expired"]) {
      expect(isGardeRow({ status }, { hasSitter: true, wentConfirmed: true })).toBe(false);
    }
  });
});

describe("déroulé, filtre et tri", () => {
  it("range chaque garde dans sa phase", () => {
    expect(gardePhase({ status: "archived" }, true, NOW)).toBe("completed");
    expect(gardePhase({ status: "archived" }, false, NOW)).toBe("cancelled");
    expect(gardePhase({ status: "confirmed", start_date: "2026-12-20", end_date: "2027-01-02" }, true, NOW)).toBe("upcoming");
    expect(gardePhase({ status: "in_progress", start_date: "2026-10-23", end_date: "2026-12-01" }, true, NOW)).toBe("in_progress");
    expect(gardePhase({ status: "confirmed", start_date: "2026-11-01", end_date: "2026-11-20" }, true, NOW)).toBe("overdue");
  });

  it("filtre : toutes, à venir, en cours (dates passées comprises), terminées, annulées", () => {
    expect(gardeFilterMatches("all", "cancelled")).toBe(true);
    expect(gardeFilterMatches("confirmed", "upcoming")).toBe(true);
    expect(gardeFilterMatches("in_progress", "overdue")).toBe(true);
    expect(gardeFilterMatches("completed", "completed")).toBe(true);
    expect(gardeFilterMatches("completed", "cancelled")).toBe(false);
  });

  it("ordre : dates passées, en cours, à venir la plus proche, terminées récentes, annulées", () => {
    const rows: { id: string; phase: GardePhase; start_date?: string; end_date?: string; cancelled_at?: string }[] = [
      { id: "annulee", phase: "cancelled", cancelled_at: "2026-11-29T10:00:00Z" },
      { id: "terminee-aout", phase: "completed", end_date: "2026-08-16" },
      { id: "venir-avril", phase: "upcoming", start_date: "2027-04-09" },
      { id: "terminee-nov", phase: "completed", end_date: "2026-11-16" },
      { id: "venir-dec", phase: "upcoming", start_date: "2026-12-04" },
      { id: "en-cours", phase: "in_progress", end_date: "2026-12-01" },
      { id: "passee", phase: "overdue", end_date: "2026-11-20" },
    ];
    expect([...rows].sort(compareGardes).map((r) => r.id)).toEqual([
      "passee", "en-cours", "venir-dec", "venir-avril", "terminee-nov", "terminee-aout", "annulee",
    ]);
  });

  it("la Polynésie française et la Réunion comptent en France", () => {
    expect(isFrenchCountry("PF")).toBe(true);
    expect(isFrenchCountry("RE")).toBe(true);
    expect(isFrenchCountry(null)).toBe(true);
    expect(isFrenchCountry("CA")).toBe(false);
  });
});

describe("avis", () => {
  const leVal = { status: "completed", end_date: "2026-11-16", review_j1_sent: true, review_j5_sent: true, review_j10_sent: true, review_j20_sent: false };
  const reims = { status: "archived", end_date: "2026-09-14", review_j1_sent: true, review_j5_sent: true, review_j10_sent: true, review_j20_sent: true };

  it("dit les relances faites et la prochaine", () => {
    expect(reviewFollowupLine(leVal, "completed", none)).toBe("Relances J+1, J+5, J+10 envoyées. Prochaine relance J+20, le 6 déc.");
  });

  it("dit la fin des relances, et le geste revient à l'équipe", () => {
    expect(reviewFollowupLine(reims, "completed", none)).toBe("Relances J+1, J+5, J+10, J+20 envoyées. Relances automatiques terminées.");
    expect(reviewNeedsTeam(reims, "completed", none)).toBe(true);
    expect(reviewNeedsTeam(leVal, "completed", none)).toBe(false);
    expect(reviewNeedsTeam(reims, "completed", { owner: true, sitter: true })).toBe(false);
  });

  it("avant la fin : le jour de la première demande, à la place de « Après la garde »", () => {
    expect(reviewFollowupLine({ end_date: "2027-01-15" }, "upcoming", none)).toBe("Demande d'avis le 16 janv.");
  });

  it("compte une archivée sans avis dans l'alerte des 14 jours", () => {
    expect(isReviewMissingAfter14Days(reims, "completed", none, NOW)).toBe(true);
    expect(isReviewMissingAfter14Days(leVal, "completed", none, NOW)).toBe(true);
    expect(isReviewMissingAfter14Days(reims, "completed", { owner: true, sitter: true }, NOW)).toBe(false);
  });
});

describe("historique : passages automatiques", () => {
  it("début, fin, archivage et expiration sans auteur se lisent « Automatique »", () => {
    expect(isAutomaticTransition("confirmed", "in_progress")).toBe(true);
    expect(isAutomaticTransition("in_progress", "completed")).toBe(true);
    expect(isAutomaticTransition("completed", "archived")).toBe(true);
    expect(isAutomaticTransition("published", "expired")).toBe(true);
    expect(isAutomaticTransition("published", "cancelled")).toBe(false);
    const [ev] = statusHistoryEvents([{ old_status: "in_progress", new_status: "completed", changed_at: "2026-11-17T00:02:00Z", changed_by: null, reason: null }], "o1");
    expect(ev.actor).toBe("Automatique");
  });
});

describe("message d'avis", () => {
  it("trois versions, gardien et propriétaire, sans tiret long ni négation", () => {
    for (const role of ["owner", "sitter"] as const) {
      const drafts = memberMessageDrafts("review_missing", { name: "Virginie", otherName: "Magalie", city: "Le Val", reviewRole: role });
      expect(drafts).toHaveLength(3);
      for (const d of drafts) {
        expect(d.body).toMatch(/^Bonjour Virginie,/);
        expect(d.body).toContain("Magalie");
        expect(d.body).not.toMatch(/[—–]/);
        expect(d.body).not.toMatch(/(^|\s)ne\s|(^|\s)n'|\spas[\s.,]/);
      }
    }
    expect(memberMessageDrafts("review_missing", { reviewRole: "owner", otherName: "Magalie" })[0].body).toContain("votre garde avec Magalie s'est bien passée");
    expect(memberMessageDrafts("review_missing", { reviewRole: "sitter", otherName: "Virginie" })[0].body).toContain("votre séjour chez Virginie s'est bien passé");
    expect(memberMessageDrafts("review_missing", { reviewRole: "owner", otherName: "Magalie", city: "Le Val" })[1].body).toContain("avec Magalie au Val.");
  });
});

describe("page Gardes", () => {
  const page = read("src/pages/admin/AdminSitsManagement.tsx");

  it("lit l'historique pour reconnaître une garde annulée ou archivée", () => {
    expect(page).toContain("GARDE_READ_STATUSES");
    expect(page).toContain('.from("sit_status_history")');
    expect(page).toContain("isGardeRow(");
  });

  it("s'ouvre sur toutes les gardes, triées par compareGardes", () => {
    expect(page).toContain('useState("all")');
    expect(page).toContain('<SelectItem value="all">Toutes les gardes</SelectItem>');
    expect(page).toContain(".sort(compareGardes)");
    expect(page).not.toContain("Opérationnelles");
  });

  it("titre, propriétaire et gardien s'ouvrent", () => {
    for (const id of ["garde-title-link", "garde-owner-link", "garde-sitter-link"]) expect(page).toContain(`data-testid="${id}"`);
  });

  it("un avis manquant propose d'écrire, avec le lien vers le formulaire d'avis", () => {
    expect(page).toContain('memberMessageDrafts("review_missing"');
    expect(page).toContain("https://guardiens.fr/review/${sit.id}");
    expect(page).toContain('data-testid="garde-reviews-actions"');
    expect(page).not.toContain("Après la garde");
  });
});
