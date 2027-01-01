// Lot TRU1 (01/01/2027) : demande d'avis Trustpilot après une activité.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as copy from "../../../supabase/functions/_shared/invitation-trustpilot-copy";
import { FOUNDER_SENDER_NAME, transactionalSender } from "../../../supabase/functions/_shared/sender-address";

const F = "supabase/functions/_shared";
const read = (p: string) => readFileSync(p, "utf8");
const TEMPLATE = read(`${F}/transactional-email-templates/invitation-trustpilot.tsx`);
const TEXT = read(`${F}/invitation-trustpilot-copy.ts`) + TEMPLATE;
const SHOWN = [copy.TRUSTPILOT_TITLE, copy.TRUSTPILOT_ASK, copy.TRUSTPILOT_WHY, copy.TRUSTPILOT_CTA, copy.TRUSTPILOT_FREE].join(" ");

describe("TRU1, invitation Trustpilot", () => {
  it("objet et accueil selon l'activité", () => {
    expect(copy.trustpilotSubject({ firstName: "Camille", kind: "garde" })).toBe("Camille, comment s’est passée votre garde ?");
    expect(copy.trustpilotSubject({ kind: "sortie" })).toBe("Comment s’est passée votre sortie ?");
    expect(copy.trustpilotIntro({ firstName: "Camille", kind: "coup-de-main" })).toBe("Bonjour Camille. Votre coup de main est terminé. Merci de faire vivre Guardiens.");
    expect(copy.trustpilotIntro({})).toBe("Bonjour. Votre garde est terminée. Merci de faire vivre Guardiens.");
  });
  it("règles Trustpilot : demande neutre, sans contrepartie ni tri", () => {
    expect(SHOWN).toContain("ce qui pourrait être mieux");
    expect(SHOWN).not.toMatch(/étoile|cadeau|récompense|clés|parrain|5\/5|si vous avez (aimé|apprécié)/i);
    expect(copy.TRUSTPILOT_REVIEW_URL).toBe("https://fr.trustpilot.com/evaluate/guardiens.fr");
    const sql = read("scripts/db/a-appliquer/tru1.sql");
    expect(sql).not.toMatch(/overall_rating|f\.positive/);
  });
  it("règles d'écriture, une seule action peinte", () => {
    expect(TEXT).not.toMatch(/[—–]/);
    expect(TEXT.toLowerCase()).not.toMatch(/voisin/);
    expect(TEMPLATE.match(/<PaintedButton /g)).toHaveLength(1);
  });
  it("registre, catégorie, expéditeur", () => {
    expect(read(`${F}/transactional-email-templates/registry.ts`)).toContain("'invitation-trustpilot': invitationTrustpilot,");
    expect(read(`${F}/email-categories.ts`)).toContain("'invitation-trustpilot',");
    expect(transactionalSender("invitation-trustpilot", "Guardiens", "guardiens.fr").from).toContain(FOUNDER_SENDER_NAME);
  });
  it("la fonction lit l'interrupteur avant l'audience", () => {
    const fn = read("supabase/functions/send-invitation-trustpilot/index.ts");
    expect(fn.indexOf('"avis_trustpilot"')).toBeGreaterThan(0);
    expect(fn.indexOf('"avis_trustpilot"')).toBeLessThan(fn.indexOf('rpc("trustpilot_invitation_candidates")'));
    expect(fn).toContain("sendWithinRateLimit(");
  });
  it("lancée chaque matin par send-avis-j20, après le bilan des relances", () => {
    expect(read("supabase/functions/send-avis-j20/index.ts")).toContain('nextFunction: "send-invitation-trustpilot"');
    const shared = read(`${F}/review-followup.ts`);
    expect(shared.indexOf("await launchNext(config.nextFunction")).toBeGreaterThan(shared.indexOf("await run.finish("));
  });
  it("contrat de production et test SQL déclarés", () => {
    expect(read("scripts/db/production-contracts.json")).toContain("0313_tru1_avis_trustpilot.sql");
    expect(read(".github/workflows/test-guard.yml")).toContain("test:sql:tru1");
  });
});
