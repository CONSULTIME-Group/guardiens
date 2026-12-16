/**
 * Lot CONV1 (16/12/2026) : Karine (Fréjus, première visite au téléphone) a
 * accepté Sylvie par erreur depuis l'en-tête de la conversation, et « Décliner »
 * refusait en un toucher. Audit : claude/lots/audit-messagerie-16-decembre-2026.md.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { acceptDatesSentence, otherCandidatesSentence } from "@/components/messages/ConversationHeader";

const read = (p: string) => readFileSync(p, "utf8");
const header = read("src/components/messages/ConversationHeader.tsx");
const page = read("src/pages/Messages.tsx");

describe("CONV1 : choisir et décliner depuis la conversation", () => {
  it("le bouton nomme la personne choisie", () => {
    expect(header).toContain("{`Choisir ${sitterName}`}");
    expect(header).not.toMatch(/<CheckCircle2[^>]*\/> Accepter\b/);
  });
  it("la confirmation donne les dates", () => {
    expect(acceptDatesSentence("Sylvie", "2027-10-03", "2027-10-15")).toBe(
      "Sylvie gardera votre maison du 3 octobre 2027 au 15 octobre 2027. La garde est alors confirmée.",
    );
    expect(acceptDatesSentence("Sylvie", null, null)).toBe("Sylvie gardera votre maison. La garde est alors confirmée.");
  });
  it("la confirmation nomme les autres candidats prévenus", () => {
    expect(otherCandidatesSentence(["Eliane"])).toBe("Un message préviendra Eliane que vous avez choisi une autre personne.");
    expect(otherCandidatesSentence(["Eliane", "Roselyne"])).toBe(
      "Un message préviendra Eliane et Roselyne que vous avez choisi une autre personne.",
    );
  });
  it("le propriétaire peut échanger d'abord", () => {
    expect(header).toContain("Échanger d'abord");
  });
  it("Décliner passe par une confirmation", () => {
    expect(header).toContain("onClick={() => setDeclineConfirmOpen(true)}");
    expect(header).toContain("Garder la candidature");
    expect(header).not.toContain('onClick={handleDeclineApplication}>\n                Décliner');
  });
  it("Voir l'annonce existe au téléphone", () => {
    expect(header).toContain('data-testid="conv1-annonce-phone"');
  });
});

describe("CONV1 : finitions de la liste", () => {
  it("titre d'onglet Messages", () => {
    expect(page).toContain('<PageMeta title="Messages"');
  });
  it("pas de défilement horizontal dans la liste", () => {
    expect(page).toContain("overflow-y-auto overflow-x-hidden md:pb-0");
  });
  it("une date pour chaque conversation, « Photo » seulement s'il y a un message", () => {
    expect(page).toContain("formatListDate(conv.last_message?.created_at || conv.updated_at)");
    expect(page).not.toContain('{conv.last_message?.content || "Photo"}');
  });
  it("le filtre Entraide vide parle d'entraide", () => {
    expect(page).toContain("Vos échanges d'entraide");
  });
});
