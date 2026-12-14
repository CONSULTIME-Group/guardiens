import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { selfOfferSitterSignals } from "@/lib/missionContentGuards";
import { needMetaLine, type EntraideNeed } from "@/components/entraide/EntraideCards";

/** Lot LIS10 (14/12/2026, décisions de Jérémie) : offre de gardien orientée vers le profil, déroulement lisible dans la liste. */
describe("LIS10 · une offre de gardien n'est pas un besoin", () => {
  it("repère les formules d'offre à la première personne", () => {
    for (const t of [
      "Je cherche des opportunités de garde d'animaux (chiens et chats) avec hébergement",
      "Bonjour, je cherche des missions de garde près d'Annecy",
      "Je propose de garder vos animaux pendant vos vacances",
      "Je me propose comme gardienne, j'adore les chats",
      "Retraitée, disponible pour garder vos chiens",
    ]) expect(selfOfferSitterSignals(t, ""), t).not.toBeNull();
  });
  it("laisse passer les vrais besoins", () => {
    for (const [t, d] of [
      ["Recherche personne de confiance pour garder mon chat", "C'est une femelle d'un an et demi."],
      ["Garde du chat hors domicile", "Nous recherchons une personne douce et attentionnée pour accueillir notre chat."],
      ["Pension chat", "C'est une chatte européenne de 8 ans."],
      ["Je cherche une garde pour mon chien", "Du 2 au 9 janvier."],
      ["Aide garde petite chienne", "Cherche une belle personne aimant les chiens"],
    ]) expect(selfOfferSitterSignals(t, d), t).toBeNull();
  });
  it("le formulaire oriente vers le profil de gardien et ne publie pas", () => {
    const src = readFileSync("src/pages/CreateSmallMission.tsx", "utf8");
    expect(src).toContain("if (selfOffer) return;");
    expect(src).toContain('data-testid="need-self-offer-cta"');
    expect(src).toContain('navigate("/profile")');
  });
});

describe("LIS10 · « L'animal vient chez vous » sur la ligne", () => {
  const base: EntraideNeed = { id: "x", slug: null, title: "Pension chat", city: "annecy", date_needed: null, end_date: null, latitude: null, longitude: null, response_count: 0 };
  it("le déroulement suit le lieu", () => {
    expect(needMetaLine({ ...base, sit_mode: "at_helper" }, 130)).toContain("à 130 km, Annecy · L'animal vient chez vous");
    expect(needMetaLine({ ...base, sit_mode: "visits", author_first_name: "anne" }, 3)).toContain("Passages chez Anne");
    expect(needMetaLine(base, 3)).not.toContain("L'animal");
  });
});
