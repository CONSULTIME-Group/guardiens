/**
 * Lot INV3 (08/12/2026) : une gardienne invitée écrit à Alma « Bonjour
 * Véronique, je suis indisponible à cette période » (02/12). Le modèle classait
 * le message « question au propriétaire » et Alma imposait « Postuler à cette
 * annonce ». Quand l'invitation est ouverte et que le message dit
 * l'indisponibilité, l'action reste « Indisponible à ces dates ».
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { DECLINE_INVITE_INTENT } from "../../../supabase/functions/_shared/alma-next-action";

const SRC = readFileSync("supabase/functions/alma-chat/index.ts", "utf8");
const fold = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

describe("INV3, déclin d'une invitation par Alma", () => {
  it("le message de la gardienne est reconnu comme un déclin", () => {
    expect(DECLINE_INVITE_INTENT.test(fold("Bonjour Véronique, je suis indisponible à cette période. Je vous souhaite une bonne recherche. Catherine"))).toBe(true);
  });

  it("le déclin passe avant « question au propriétaire » et avant « Postuler »", () => {
    expect(SRC).toContain("const declinesInvite = Boolean(viewedOpen?.invitationOpen) && DECLINE_INVITE_INTENT.test(foldText(message));");
    expect(SRC).toContain("Boolean(viewed) && !locked && !declinesInvite && detectA");
    expect(SRC).toContain("addressedToOwner = Boolean(viewed) && !declinesInvite && (ownerQuestionByPattern");
    expect(SRC).toContain("(declinesInvite ? null : viewedAction)");
    expect(SRC).toContain("(declinesInvite ? drafted.action : viewedAction");
    expect(SRC.indexOf("const declinesInvite")).toBeLessThan(SRC.indexOf("const ownerQuestionByPattern"));
  });

  it("version d'Alma montée", () => {
    expect(readFileSync("supabase/functions/_shared/alma-version.ts", "utf8")).toContain('"2026-12-31.photo11"');
  });
});
