import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { HOME_OWNER_SIGNUP } from "@/components/landing/homeCta";

// Lot HOME14 (26/12/2026, maquette validée par Jérémie) : le bouton du hero
// s'adresse aux propriétaires (priorité produit : plus d'annonces). Lot HOME17 :
// « Qui est autour de vous ? » remplace le lien des gardiens et répond à tout le monde.
describe("hero de la home : un bouton, une question", () => {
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

  it("la question ouverte à tous, sans second lien", () => {
    expect(hero).toContain('<HomeProximitySearch label={t("landing.hero.nearby_title")}');
    expect(hero.match(/<Link/g)?.length).toBe(1);
    expect(hero).not.toContain("/petites-missions/creer");
  });

  it("le bouton se mesure comme un clic d'inscription", () => {
    expect(hero.match(/"cta_signup_clicked"/g)?.length).toBe(1);
  });
});
