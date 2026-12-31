/** Lot POST2 : Alma relit, elle n'ajoute rien. */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { groundedQuestion, reworkRefusal } from "../../../supabase/functions/_shared/rework-note";

const MOT = "J'ai garder les chats de ma sœur 10 ans ils me manque. Je suis infirmière à la retraite, à Chambéry.";
const BASE = "J'ai gardé les chats de ma sœur pendant dix ans, et ils me manquent. Je suis infirmière à la retraite, à Chambéry.";

describe("POST2, garde-fous de la relecture", () => {
  it("accepte les corrections et une reformulation fidèle", () => {
    expect(reworkRefusal(MOT, BASE)).toBeNull();
    expect(reworkRefusal(
      "bonjour moi c'est Paul jai un chien et je sais faire avec les bete, jaime la campagne et le calme sa me changerai de lyon",
      "Moi, c'est Paul. J'ai un chien et je sais faire avec les bêtes. J'aime la campagne et le calme, ça me changerait de Lyon.",
    )).toBeNull();
    expect(reworkRefusal("j'ai pas de voiture mais je viens en train sans probleme", "Je n'ai pas de voiture, mais je viens en train sans problème.")).toBeNull();
  });

  it.each([
    ["une disponibilité", `${BASE} Je suis disponible.`, "fait_ajoute"],
    ["un chiffre", BASE.replace("dix", "douze"), "chiffre"],
    ["un animal", BASE.replace("les chats", "les chats et les chiens"), "fait_ajoute"],
    ["une expérience", BASE.replace("à la retraite", "expérimentée"), "fait_ajoute"],
    ["une qualité", BASE.replace("infirmière", "infirmière sérieuse"), "fait_ajoute"],
    ["une promesse", `${BASE} J'enverrai des photos.`, "fait_ajoute"],
    ["une ville", BASE.replace("à Chambéry", "à Annecy"), "nom_ajoute"],
    ["un lien", `${BASE} www.moi.fr`, "contact"],
    ["une négation", BASE.replace("ils me manquent", "ils ne me manquent pas"), "negation"],
    ["rien du tout", "", "vide"],
    ["un mot raccourci", "J'ai gardé des chats.", "trop_court"],
  ])("refuse %s", (_nom, version, motif) => {
    expect(reworkRefusal(MOT, version)).toBe(motif);
  });

  it("refuse un mois changé, une négation perdue et un texte réécrit", () => {
    expect(reworkRefusal("Je peux venir en février pour garder vos chats avec plaisir", "Je peux venir en mars pour garder vos chats avec plaisir.")).toBe("fait_ajoute");
    expect(reworkRefusal("Je n'ai pas de voiture mais la gare est proche de chez moi", "J'ai une voiture, et la gare est proche de chez moi.")).toBe("negation");
    expect(reworkRefusal("J'aime les chats et votre maison a l'air bien, je viendrais avec plaisir", "Votre demeure charmante m'enchante, les chats aussi, quel bonheur ce serait vraiment.")).not.toBeNull();
  });

  it("ne garde qu'une question tirée des attentes", () => {
    const attentes = "Une présence le soir, et un peu de jeu avec les chats.";
    expect(groundedQuestion("Serez-vous là en soirée ?", "Une présence le soir", attentes)).toBe("Serez-vous là en soirée ?");
    expect(groundedQuestion("Avez-vous le permis ?", "voiture indispensable", attentes)).toBeNull();
    expect(groundedQuestion("Serez-vous là en soirée ?", "", attentes)).toBeNull();
    expect(groundedQuestion("Écrivez à x@y.fr ?", "Une présence le soir", attentes)).toBeNull();
    expect(groundedQuestion(null, null, attentes)).toBeNull();
  });

  it("la question ne redemande pas ce que la fenêtre demande et ne commente pas le mot (essais du 31/12)", () => {
    const attentes = "Nous partons en vacances du 8 au 21 août. Une personne de confiance pour notre chienne.";
    const passage = "du 8 au 21 août";
    expect(groundedQuestion("Êtes-vous disponible sur l'ensemble de ces dates ?", passage, attentes)).toBeNull();
    expect(groundedQuestion("Seriez-vous là en août, alors que vous mentionnez l'hiver ?", passage, attentes)).toBeNull();
    expect(groundedQuestion("Avez-vous déjà gardé des chiens ?", "notre chienne", attentes)).toBe("Avez-vous déjà gardé des chiens ?");
  });

  it("la fonction exige un compte, une annonce ouverte et un mot, et compte ses appels avant le modèle", () => {
    const src = readFileSync("supabase/functions/rework-application-note/index.ts", "utf8");
    const order = ["note.length < NOTE_MIN", "auth.getUser()", "RATE_LIMIT_PER_HOUR) return", "letterSitRefusal(sit, userId)", ".insert({ user_id", "callLovableAI({", "reworkRefusal(note, version)"].map((x) => src.indexOf(x));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(readFileSync("supabase/config.toml", "utf8")).toMatch(/\[functions\.rework-application-note\]\s+verify_jwt = true/);
  });
});
