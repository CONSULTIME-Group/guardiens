import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shouldPrefillDraft } from "@/lib/conversation";
import { distinctTastes, petNameLabel } from "@/lib/fiche/regles";
import { DRAFT_TTL_MS, keepDraft, takeDraft } from "@/lib/messages/pendingDraft";
import { isUnsentFromOther } from "@/lib/messagesInbox";

const draft = { convId: "c1", text: "Bonjour Marie", chosen: false };

describe("FP2b, la question touchée arrive dans le champ", () => {
  it("survit au remontage de la page, et n'est rendue qu'une fois à la bonne conversation", () => {
    keepDraft(draft, 0);
    expect(takeDraft("c2", 10)).toBeNull();
    expect(takeDraft("c1", 20)).toEqual(draft);
    expect(takeDraft("c1", 30)).toBeNull();
  });
  it("s'efface passé le délai", () => {
    keepDraft(draft, 0);
    expect(takeDraft("c1", DRAFT_TTL_MS + 1)).toBeNull();
  });
  it("seule la page posée sur l'adresse finale le prend", () => {
    const src = readFileSync("src/pages/Messages.tsx", "utf8");
    expect(src).toContain("routeConvIdRef.current === convId ? takeDraft(convId) : null");
    expect(src).not.toContain("pendingDraftRef");
  });
  it("une question choisie entre dans un échange entamé, sans écraser une saisie", () => {
    const messages = [{ is_system: false }];
    expect(shouldPrefillDraft({ messages, currentInput: "", chosen: true }).shouldPrefill).toBe(true);
    expect(shouldPrefillDraft({ messages, currentInput: "J'écris", chosen: true }).shouldPrefill).toBe(false);
    expect(shouldPrefillDraft({ messages, currentInput: "" }).shouldPrefill).toBe(false);
    expect(readFileSync("src/components/fiche/FicheLiee.tsx", "utf8")).toContain("&choisie=1");
  });
});

describe("FP2b, un échange sans message", () => {
  const c = { context_type: "sitter_inquiry", owner_id: "moi", last_message_at: null, unread_count: 0 };
  it("ne se montre qu'à celle ou celui qui l'a ouvert", () => {
    expect(isUnsentFromOther(c, "moi")).toBe(false);
    expect(isUnsentFromOther(c, "autre")).toBe(true);
  });
  it("se montre dès le premier message, et dans le doute", () => {
    expect(isUnsentFromOther({ ...c, last_message_at: "2026-12-30" }, "autre")).toBe(false);
    expect(isUnsentFromOther({ ...c, last_message_at: undefined }, "autre")).toBe(false);
    expect(isUnsentFromOther({ ...c, unread_count: 1 }, "autre")).toBe(false);
    expect(isUnsentFromOther({ ...c, context_type: "sit_application" }, "autre")).toBe(false);
  });
});

describe("FP2b, petits mots", () => {
  it("un prénom d'animal prend sa majuscule", () => {
    expect(petNameLabel(" resa ")).toBe("Resa");
    expect(petNameLabel("éclair")).toBe("Éclair");
    expect(petNameLabel(null)).toBe("");
  });
  it("un même goût ne compte qu'une fois", () => {
    expect(distinctTastes(["Voyages", "voyage", "Vélo", "velo", "Jeux de société"])).toEqual(["Voyages", "Vélo", "Jeux de société"]);
  });
});
