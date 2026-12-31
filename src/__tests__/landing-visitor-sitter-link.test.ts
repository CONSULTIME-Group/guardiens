import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { HOME_OWNER_SIGNUP, HOME_SITTER_SIGNUP } from "@/components/landing/homeCta";

// Lot HOME14 (26/12/2026, maquette validée par Jérémie) : le bouton du hero
// s'adresse aux propriétaires (priorité produit : plus d'annonces), un lien
// ouvre l'inscription à celles et ceux qui veulent garder ou aider.
describe("hero de la home : un bouton, un lien", () => {
  const source = readFileSync("src/pages/Landing.tsx", "utf8");
  const hero = source.slice(source.indexOf("SECTION 1, HERO"), source.indexOf("EN CE MOMENT"));

  it("un seul bouton, qui mène un visiteur à l'inscription puis à son annonce", () => {
    expect(hero.match(/<Button/g)?.length).toBe(1);
    // Un vrai lien, lisible par les moteurs.
    expect(hero).toContain('to={isMember ? "/sits/create" : HOME_OWNER_SIGNUP}');
    expect(hero).toContain('t("landing.hero.cta_visitor_owner")');
    const url = new URL(HOME_OWNER_SIGNUP, "https://guardiens.fr");
    expect(url.pathname).toBe("/inscription");
    expect(url.searchParams.get("role")).toBe("owner");
    expect(url.searchParams.get("redirect")).toBe("/sits/create");
  });

  it("un lien pour garder ou aider, et la recherche de proximité", () => {
    expect(hero).toContain('to={isMember ? "/annonces" : HOME_SITTER_SIGNUP}');
    expect(HOME_SITTER_SIGNUP).toBe("/inscription?role=sitter");
    expect(hero).toContain("<HomeProximitySearch");
    expect(hero).not.toContain("/petites-missions/creer");
  });

  it("les deux portes d'entrée se mesurent comme des clics d'inscription", () => {
    expect(hero.match(/"cta_signup_clicked"/g)?.length).toBe(2);
    expect(hero).toContain('location: "hero_link", role: "sitter"');
  });
});
