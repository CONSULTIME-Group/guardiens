// Lot VOEUX2 (01/01/2027) : vœux et invitation Trustpilot, règles du site d'avis.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as copy from "../../../supabase/functions/_shared/voeux-2027-avis-copy";
import { FOUNDER_SENDER_NAME, transactionalSender } from "../../../supabase/functions/_shared/sender-address";

const F = "supabase/functions/_shared";
const read = (p: string) => readFileSync(p, "utf8");
const TEXT = read(`${F}/voeux-2027-avis-copy.ts`).replace(/^\/\/.*$/gm, "") + read(`${F}/transactional-email-templates/voeux-2027-avis.tsx`);

describe("VOEUX2, vœux et avis Trustpilot", () => {
  it("aucun tri par satisfaction, aucune contrepartie", () => {
    expect(TEXT).not.toMatch(/si vous avez aimé|cinq étoiles|5 étoiles|satisfait|récompense|cadeau|points?\b.*gagn|\bclés\b/i);
    expect(copy.VOEUX_AVIS_WHY).toContain("ce qui pourrait être mieux");
    expect(copy.VOEUX_AVIS_FREE).toContain("facultatif");
  });
  it("une seule action peinte, vers la page d'avis", () => {
    expect(TEXT.match(/<PaintedButton /g)).toHaveLength(1);
    expect(copy.VOEUX_AVIS_URL).toBe("https://fr.trustpilot.com/evaluate/guardiens.fr");
  });
  it("règles d'écriture et objet", () => {
    expect(TEXT).not.toMatch(/[—–]/);
    expect(TEXT.toLowerCase()).not.toMatch(/voisin/);
    expect(copy.voeuxAvisSubject({ firstName: "Camille" })).toBe("Camille, merci, et un film pour vous souhaiter une belle année");
  });
  it("registre, catégorie, expéditeur", () => {
    expect(read(`${F}/transactional-email-templates/registry.ts`)).toContain("'voeux-2027-avis': voeux2027Avis,");
    expect(read(`${F}/email-categories.ts`)).toContain("'voeux-2027-avis',");
    expect(transactionalSender("voeux-2027-avis", "Guardiens", "guardiens.fr").from).toContain(FOUNDER_SENDER_NAME);
  });
  it("sans liste collée, personne ne reçoit rien", () => {
    const admin = read("src/pages/admin/AdminMassEmails.tsx");
    const block = admin.slice(admin.indexOf('key: "voeux_2027_avis"'), admin.indexOf('key: "enquete_premiers_membres"'));
    for (const l of ["only_user_ids: []", "respect_product_optout: true", "exclude_admins: true", "exclude_suspended: true"]) expect(block).toContain(l);
    expect(read("supabase/functions/send-mass-email/index.ts")).toContain("if (filters.only_user_ids !== undefined) {");
  });
});
