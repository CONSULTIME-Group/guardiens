/** Lot ALM1 : corrections de l'équipe, page qui règle la question, discrétion du premier jour. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { correctionAction, correctionDirective, correctionMatches, CORRECTION_PATHS, loadCorrections, parseCorrection, pickCorrection } from "../../../supabase/functions/_shared/alma-corrections";
import { TOPIC_PAGES } from "../../../supabase/functions/_shared/alma-next-action";
import { ALMA_PAGE_LABELS, almaPageKindLabel } from "../../../supabase/functions/_shared/alma-page-labels";
import { foldText, selectKnowledge } from "../../../supabase/functions/_shared/alma-site-knowledge";
import { isAlmaFirstDay } from "@/lib/alma/firstDay";

const dispo = { question: "Comment me mettre disponible ?", triggers: ["me mettre disponible", "activer ma disponibilité", "je suis disponible", "noter mes disponibilités"], answer: "Ouvrez votre profil et activez « Je suis disponible ».", path: "/profile" };

describe("ALM1, une correction répond aux bonnes questions", () => {
  it.each(["comment me mettre disponible", "Comment me mettre disponible ?", "Je suis disponible", "Peut on noter nos dates de disponibilité sur le site"])("oui : %s", (q) => {
    expect(pickCorrection(q, [dispo])).toBe(dispo);
  });
  it.each([
    "je ne veux pas postuler justement car je ne suis pas disponible",
    "j ai vu que marcel m invite à candidater, comment lui répondre que je ne suis pas disponible mais que j aurais adoré",
    "Bonjour Véronique, je suis indisponible à cette période.",
    "Comment régler mes alertes ?", "salam",
  ])("non : %s", (q) => {
    expect(pickCorrection(q, [dispo])).toBeNull();
  });
  it("la formulation la plus précise l'emporte, un mot vide seul ne suffit jamais", () => {
    const photo = { ...dispo, triggers: ["photo"] }, precise = { ...dispo, triggers: ["photo profil bloquée"] };
    expect(pickCorrection("ma photo de profil est bloquée", [photo, precise])).toBe(precise);
    expect(correctionMatches("comment faire", "comment faire")).toBe(false);
  });
  it("consigne, bouton et essai", () => {
    expect(correctionDirective(dispo)).toContain(dispo.answer);
    expect(correctionAction(dispo)).toEqual({ label: "Ouvrir : Mon profil gardien", path: "/profile", reason: "correction_equipe" });
    expect(correctionAction({ ...dispo, path: "https://ailleurs.fr" })).toBeNull();
    expect(parseCorrection({ answer: " ", triggers: ["a"] })).toBeNull();
    expect(parseCorrection({ answer: "Une réponse", triggers: ["a", 3, ""] })?.triggers).toEqual(["a"]);
    for (const p of CORRECTION_PATHS) expect(ALMA_PAGE_LABELS[p], p).toBeTruthy();
  });
  it("une lecture en échec laisse Alma répondre", async () => {
    expect(await loadCorrections({ from: () => { throw new Error("x"); } })).toEqual([]);
  });
});

describe("ALM1, la page qui règle la question", () => {
  const reason = (q: string, role: "sitter" | "owner" = "sitter") => TOPIC_PAGES.find((t) => (!t.role || t.role === role) && t.re.test(foldText(q)))?.action.reason ?? null;
  it.each([
    ["pourquoi l'envoi de mon selfie ne se fait pas", "page_identite"], ["Comment fonctionne la vérification d'identité", "page_identite"],
    ["Comment régler mes alertes ?", "geste_alertes"], ["Comment couper mes alertes ?", "page_alertes"], ["Je n'arrive pas à mettre une photo de profil", "page_photo"],
    ["J'aimerais Contacter l'administrateur du site", "page_contact"], ["Comment répondre à cette personne", "page_messagerie"],
    ["comment je peux voir la réponse à mes messages ?", "page_messagerie"],
    ["Cette garde me correspond ?", null], ["je recherche du home sitting en Gironde", null], ["Je voudrais une photo de ma maison", null],
  ])("%s", (q, r) => expect(reason(q)).toBe(r));
  it("le profil du bon espace", () => {
    expect(TOPIC_PAGES.find((t) => t.role === "owner" && t.re.test("photo de profil"))?.action.path).toBe("/owner-profile");
  });
  it("Alma connaît l'interrupteur et la page réelle du membre", () => {
    const k = selectKnowledge({ question: "comment me mettre disponible", role: "sitter" });
    expect(k[0].key).toBe("profil_gardien"); expect(k[0].purpose).toContain("Je suis disponible");
    expect(almaPageKindLabel("/settings")).toBe("Réglages"); expect(almaPageKindLabel("/messages/abc")).toBe("Messagerie");
    const prompt = readFileSync("supabase/functions/_shared/alma-system-prompt.ts", "utf8");
    expect(prompt).toContain("l'interrupteur « Je suis disponible »"); expect(prompt).not.toContain("ni annonce de disponibilité");
    const fn = readFileSync("supabase/functions/alma-chat/index.ts", "utf8");
    expect(fn).toContain("isReplay ? parseCorrection(body?.trial_correction) : null");
  });
});

describe("ALM1, discrète le jour de l'inscription", () => {
  const now = Date.parse("2026-12-23T12:00:00Z");
  it("24 heures, puis comme avant", () => {
    expect(isAlmaFirstDay("2026-12-22T12:00:01Z", now)).toBe(true);
    expect(isAlmaFirstDay("2026-12-22T11:59:59Z", now)).toBe(false);
    expect(isAlmaFirstDay(null, now)).toBe(false); expect(isAlmaFirstDay("?", now)).toBe(false);
  });
  it("le dock réduit la pastille et se tait", () => {
    const dock = readFileSync("src/components/ai/alma/AlmaDock.tsx", "utf8");
    expect(dock).toContain("articleCollapsed || (quietToday && !expanded)"); expect(dock).toContain("!hiddenLoading && !quietToday");
    expect(readFileSync("src/contexts/AlmaContext.tsx", "utf8")).toContain("if (quietToday) return true;");
  });
});
