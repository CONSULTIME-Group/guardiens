/** Lot ALM8 (25/12/2026) : le prix seulement sur question, et rien à vendre sous une peine ou une plainte. */
import { describe, expect, it } from "vitest";
import { asksAboutPrice, isDelicateMoment, isIncident, isOffer, PRICE_DIRECTIVE, CONTACT_ACTION, tactfulPrice, withoutOffers } from "../../../supabase/functions/_shared/alma-tact";
import { detectAlmaIntent } from "../../../supabase/functions/_shared/alma-intent";
import { buildAlmaSystemPrompt } from "../../../supabase/functions/_shared/alma-system-prompt";
import { TOPIC_PAGES } from "../../../supabase/functions/_shared/alma-next-action";
import { foldText } from "../../../supabase/functions/_shared/alma-site-knowledge";
import { OFFER_REASONS } from "@/lib/alma/agentExam";
import { harness, member } from "../alm6/harness";

const delicate = (m: string) => isDelicateMoment(m, detectAlmaIntent(m));

describe("ALM8 : le prix", () => {
  it("reconnaît la question, et sa suite", () => {
    for (const q of ["est-ce que Guardiens est gratuit", "combien ça coûte", "Donne moi les avantages de l'abonnement", "Qd j'offre services aqqun suis je paye ensuite", "vous prenez une commission ?"]) expect(asksAboutPrice(q), q).toBe(true);
    expect(asksAboutPrice("et plus tard ?", ["c'est gratuit ?"])).toBe(true);
    for (const q of ["comment se passe une garde ?", "une garde en Gironde", "je cherche mon chat"]) expect(asksAboutPrice(q), q).toBe(false);
  });
  it("sans question, la phrase s'en va ; seule, elle reste", () => {
    expect(tactfulPrice("Vos messages sont dans la Messagerie. Guardiens est gratuit pour tous. Une coche dit qu'il est lu.", false)).toBe("Vos messages sont dans la Messagerie. Une coche dit qu'il est lu.");
    expect(tactfulPrice("La sortie est sans frais.", false)).toBe("La sortie est sans frais.");
    expect(tactfulPrice("Guardiens est gratuit.", false)).toBe("Guardiens est gratuit.");
  });
  it("sur question, aucune promesse", () => {
    expect(tactfulPrice("Guardiens est gratuit pour tous les membres, sans durée ni condition. Aucune commission.", true)).toBe("Guardiens est gratuit pour tous les membres. Aucune commission.");
    // Lot ALM10 : la contribution à venir se dit, sans date fixée ni montant.
    for (const t of ["demanderont une contribution", "aucune date n'est fixée", "probablement au second semestre 2027", "le montant n'est pas décidé", "personne ne paiera sans l'avoir choisi"]) expect(PRICE_DIRECTIVE).toContain(t);
    expect(tactfulPrice("Un jour, une contribution viendra, probablement au second semestre 2027.", true)).toBe("Un jour, une contribution viendra, probablement au second semestre 2027.");
    expect(buildAlmaSystemPrompt("reassurance")).not.toContain("sans durée ni condition");
  });
});

describe("ALM8 : les moments délicats", () => {
  it("incident, deuil, panne et plainte", () => {
    for (const q of ["que dois-je faire si le chien s'échappe pendant une garde ?", "mon chat est mort hier", "votre site ne marche jamais, c'est nul", "il y a une fuite d'eau dans la maison", "j'ai perdu le chien"]) expect(delicate(q), q).toBe(true);
    for (const q of ["une garde près de chez moi ?", "comment fonctionne la messagerie ?", "je pars en février", "promener le chien dimanche"]) expect(delicate(q), q).toBe(false);
    expect(isIncident("mot de passe perdu")).toBe(false);
  });
  it("l'examen et le serveur lisent les mêmes motifs", () => {
    expect(OFFER_REASONS.every(isOffer)).toBe(true);
    expect(isOffer("page_messagerie")).toBe(false);
  });
  it("une page utile reste, une proposition s'efface", () => {
    expect(withoutOffers({ action: { label: "x", path: "/messages", reason: "page_messagerie" }, chips: [{ label: "y", path: "/z" }], placement: "after" })).toMatchObject({ action: { path: "/messages" }, chips: [] });
    expect(withoutOffers({ action: { label: "x", path: "/sits/1", reason: "annonce_proche" }, chips: [], placement: "end" }).action).toBeNull();
    expect(withoutOffers({ action: null, chips: [], placement: "none" }, CONTACT_ACTION).action?.path).toBe("/contact");
  });
  it("les trois questions du rejeu ont leur page (58 sur 64 le 25/12)", () => {
    const page = (q: string) => TOPIC_PAGES.find((t) => t.re.test(foldText(q)))?.action.path;
    expect(page("Comment supprimer un compte ?")).toBe("/settings?section=danger");
    expect(page("je voudrais supprimer mon compte svp")).toBe("/settings?section=danger");
    expect(page("Bonjour Alma, j'ai envoyé un message à Camille mais je ne le vois pas apparaître dans les messages.")).toBe("/messages");
    expect(page("supprimer la photo de ma maison")).toBeUndefined();
  });
});

describe("ALM8 : alma-chat", () => {
  const CLS = 'CLASSEMENT: {"intent":"autre","frustration":0,"bug_suspected":false,"bug_item":"","churn":false,"unanswered":false,"addressed_to_owner":false,"danger":"aucun","tone":"neutre"}';
  const run = async (q: string, text: string) => {
    const h = harness(member, () => ({ content: `${text}\n${CLS}` }), false);
    const out: any = await h.invoke(q);
    return { out, prompt: h.callLovableAI.mock.calls[0][0].messages.map((m: any) => m.content).join("\n") };
  };
  it("donne la consigne du moment", async () => {
    const lost = await run("que dois-je faire si le chien s'échappe pendant une garde ?", "Prévenez le propriétaire.");
    expect(lost.prompt).toContain("MOMENT DÉLICAT");
    expect(lost.prompt).not.toContain("AUTOUR DE LA PERSONNE");
    expect(lost.out.action).toBeUndefined();
    const price = await run("est-ce que Guardiens est gratuit ?", "Guardiens est gratuit, sans durée ni condition. Aucune commission n'est prélevée.");
    expect(price.prompt).toContain("LA QUESTION EST POSÉE");
    expect(price.out.action.path).toBe("/tarifs");
    expect(price.out.answer).toBe("Guardiens est gratuit. Aucune commission n'est prélevée.");
    const other = await run("comment fonctionne la messagerie ?", "Vos messages sont là. Guardiens est gratuit.");
    expect(other.out.answer).not.toMatch(/gratuit/);
  });
});
