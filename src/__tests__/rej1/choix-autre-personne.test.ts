/**
 * Lot REJ1 (16/12/2026) : les candidats non retenus lisent « {prénom} a choisi
 * une autre personne », et le propriétaire le sait avant de choisir.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { otherCandidatesNotice, ACCEPT_UNDO_LINE } from "@/lib/acceptCopy";
import { otherChosenMessage } from "@/hooks/useAcceptApplication";

const read = (p: string) => readFileSync(p, "utf8");

describe("REJ1 : textes", () => {
  it("message aux candidats non retenus", () => {
    expect(otherChosenMessage("Karine", "Garde de la maison à Fréjus")).toBe(
      "Karine a choisi une autre personne pour « Garde de la maison à Fréjus ». Merci pour votre candidature.",
    );
    expect(otherChosenMessage(null, null)).toBe("Le propriétaire a choisi une autre personne pour « sa garde ». Merci pour votre candidature.");
  });
  it("le propriétaire est prévenu avant de choisir", () => {
    expect(otherCandidatesNotice(["Eliane", "Roselyne"])).toBe(
      "Un message préviendra Eliane et Roselyne que vous avez choisi une autre personne.",
    );
    expect(otherCandidatesNotice([])).toBe("Un message préviendra les autres candidats que vous avez choisi une autre personne.");
    expect(ACCEPT_UNDO_LINE).toContain("pendant une heure");
  });
});

describe("REJ1 : partout où l'on choisit", () => {
  it.each([
    "src/components/messages/ConversationHeader.tsx",
    "src/components/sits/ApplicationsList.tsx",
    "src/pages/ApplicationDetail.tsx",
    "src/components/sits/views/OwnerSitView.tsx",
  ])("%s dit que les autres sont prévenus et le délai d'une heure", (file) => {
    const src = read(file);
    expect(src).toContain("ACCEPT_UNDO_LINE");
    expect(src).toMatch(/otherCandidates(Notice|Sentence)/);
  });
  it("la notification en base distingue le choix d'un autre et le refus", () => {
    const mig = read("drizzle/migrations/0234_rej1_choix_autre_personne.sql");
    expect(mig).toContain("current_setting('app.via_accept_rpc', true), '') = '1'");
    expect(mig).toContain("a choisi une autre personne pour « ");
    expect(mig).toContain("'Candidature déclinée'");
  });
  it("l'email du refus automatique porte le motif other_chosen", () => {
    expect(read("src/hooks/useAcceptApplication.tsx")).toContain('declineReason: "other_chosen"');
  });
});
