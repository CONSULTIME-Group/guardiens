/** Lot ALM17 : une question d'emails reçoit le réglage des emails, seul. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { computeNextAction, EMAIL_SETTINGS_INTENT, type NextActionInput } from "../../../supabase/functions/_shared/alma-next-action";
import { buildVerifiedFacts } from "../../../supabase/functions/_shared/alma-facts";
import { emptyInventory } from "../../../supabase/functions/_shared/alma-inventory";
import { foldText } from "../../../supabase/functions/_shared/alma-site-knowledge";
import { ALMA_REPLAY_CASES } from "@/data/almaReplayCases";

const facts = { ...buildVerifiedFacts({ role: "owner", ownSits: [], received: [], sent: [], missions: [], today: "2026-12-30" }), brouillons: [{ sit_id: "b1", titre: "Garde de Resa et Rex", debut: "2027-03-01" }] };
const ask = (question: string, over: Partial<NextActionInput> = {}) => computeNextAction({
  facts, inventory: emptyInventory({ postal_code: "69005" }), accountRole: "both", activeRole: "owner", question, register: "reassurance", completion: 90, today: "2026-12-30", ...over,
});

describe("ALM17", () => {
  it.each([
    "Je reçois trop d'emails, où est-ce que je règle ça ?", "Je reçois trop de mails", "comment recevoir moins de mails ?", "Je ne veux plus recevoir d'emails",
    "je veux plus de mails de votre part", "comment ne plus recevoir vos emails", "Comment régler mes emails ?", "arrêtez de m'envoyer des mails", "couper tous les emails",
    "Comment me désabonner ?", "me désinscrire des mails", "à quelle fréquence des emails ai-je droit", "j’en ai marre de vos mails",
  ])("réglage servi seul, même avec un brouillon prêt : %s", (q) => {
    for (const activeRole of ["owner", "sitter"] as const) {
      const r = ask(q, { activeRole });
      expect(r.action).toEqual({ label: "Régler mes emails", path: "/settings?section=notifications", reason: "page_emails" });
      expect(r.chips).toEqual([]);
    }
  });
  it.each([
    "Je ne reçois pas l'email de confirmation", "je n'ai pas reçu de mail", "je ne reçois plus vos emails", "Comment changer mon adresse email ?", "modifier mon email",
    "le gardien m'a envoyé un mail", "Comment publier mon annonce ?", "je veux plus de candidatures", "régler le problème des mails que je ne reçois pas",
  ])("autre sujet : %s", (q) => {
    expect(EMAIL_SETTINGS_INTENT.test(foldText(q))).toBe(false);
  });
  it("supprimer son compte passe avant, régler son alerte garde son geste", () => {
    expect(ask("supprimer mon compte et ne plus recevoir de mails").action?.reason).toBe("page_compte");
    expect(ask("Comment régler mes alertes ?", { activeRole: "sitter" }).action?.reason).toBe("geste_alertes");
  });
  // Les deux dernières sont de vraies questions : elles recevaient « Publier une garde » ou « Mon secteur ».
  it.each(["Comment couper mes alertes ?", "je reçois trop d'alertes", "trop de notifications", "annuler alertes mail", "annuler alertes journalières par mail"])("couper ses alertes mène à la page qui les coupe : %s", (q) => {
    for (const activeRole of ["owner", "sitter"] as const) {
      const r = ask(q, { activeRole });
      expect(r.action?.path).toBe("/settings?section=alerts");
      expect(r.chips).toEqual([]);
    }
  });
  it("le brouillon reste proposé quand la question s'y prête", () => {
    expect(ask("Bonjour").action?.reason).toBe("brouillon");
  });
  it("aucun des cas du rejeu ne change de réponse", () => {
    expect(ALMA_REPLAY_CASES.filter((c) => EMAIL_SETTINGS_INTENT.test(foldText(c.question))).map((c) => c.id)).toEqual([]);
  });
  it("le modèle reçoit la consigne, après celle de la discrétion", () => {
    const chat = readFileSync("supabase/functions/alma-chat/index.ts", "utf8");
    expect(chat).toContain('SETTING_PAGES.has(next?.action?.reason ?? "")');
    expect(chat.indexOf("content: QUIET_DIRECTIVE")).toBeLessThan(chat.indexOf("content: SETTING_DIRECTIVE"));
  });
});
