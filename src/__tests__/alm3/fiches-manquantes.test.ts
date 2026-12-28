import { describe, expect, it } from "vitest";
import { foldText, selectKnowledge, ALMA_SITE_KNOWLEDGE } from "../../../supabase/functions/_shared/alma-site-knowledge";
import { TOPIC_PAGES } from "../../../supabase/functions/_shared/alma-next-action";
import { checkReplayAnswer } from "@/lib/alma/replayChecks";

const keys = (question: string, role: "owner" | "sitter") => selectKnowledge({ question, role }).map((e) => e.key);
const page = (question: string, role: "owner" | "sitter" = "sitter") =>
  TOPIC_PAGES.find((t) => (!t.role || t.role === role) && t.re.test(foldText(question)))?.action.path ?? null;

describe("ALM3 : dix sujets absents de la base", () => {
  it.each([
    ["je veux retirer ma candidature", "sitter", "candidature_retirer"],
    ["mon voyage est annulé, le gardien était confirmé", "owner", "garde_annuler"],
    ["on peut venir en couple ?", "sitter", "venir_accompagne"],
    ["le lien de l'appel marche pas", "owner", "appel_video"],
    ["comment débloquer une personne", "sitter", "bloquer_signaler"],
    ["qui voit mon nom de famille", "owner", "confidentialite"],
    ["j'ai oublié mon mot de passe", "sitter", "connexion"],
    ["l'appli elle est où", "sitter", "installer"],
    ["tu parles trop", "owner", "regler_alma"],
    ["c'est quoi un geste confirmé", "sitter", "recompenses"],
  ] as const)("%s", (q, role, key) => {
    expect(keys(q, role)).toContain(key);
  });

  it("le guide de la maison s'ouvre 7 jours avant la garde", () => {
    const all = ALMA_SITE_KNOWLEDGE.map((e) => e.purpose).join(" ");
    expect(all).toContain("dès 7 jours avant le début de la garde");
    expect(all).not.toContain("lisibles par le gardien pendant les dates de la garde");
  });
});

describe("ALM3 : boutons, seulement sur une formulation sans ambiguïté", () => {
  it.each([
    ["j'ai oublié mon mot de passe", "/settings?section=security"],
    ["on peut faire une visio avant de décider", "/messages"],
    ["c'est quoi mes points", "/recompenses"],
    ["mes favoris ont disparu", "/favoris"],
    ["comment je laisse un avis", "/mes-avis"],
  ])("%s", (q, path) => expect(page(q)).toBe(path));

  it.each([
    "je suis seule depuis que mon mari est parti",
    "mes enfants ne viennent plus",
    "est-ce que mon chat sait que je reviens",
    "la gardienne me fait du chantage avec les clés",
    "je rends les clés à qui si le vol a du retard",
    "pourquoi on fait confiance à des inconnus",
  ])("aucune page : %s", (q) => expect(page(q)).toBeNull());
});

describe("ALM3 : la formule de la doctrine passe le contrôle des réponses", () => {
  it("« Guardiens est gratuit » est admis, « gratuitement » reste relevé", () => {
    const reasons = (answer: string) => checkReplayAnswer({ question: "c'est combien ?", answer }).reasons;
    expect(reasons("Guardiens est gratuit.")).not.toContain("mot proscrit « gratuit »");
    expect(reasons("Vous publiez gratuitement.")).toContain("mot proscrit « gratuit »");
  });
});
