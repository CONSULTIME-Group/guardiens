import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { HOME_SIGNUP } from "@/components/landing/homeCta";

// Lot HERO2 (31/12/2026, Jérémie : « Guardiens c'est bien plus que ça ») : le bouton du
// hero est « M'inscrire gratuitement », sans rôle choisi d'avance ni second lien.
describe("hero de la home : un seul bouton, pour tout le monde", () => {
  const source = readFileSync("src/pages/Landing.tsx", "utf8");
  const hero = source.slice(source.indexOf("SECTION 1, HERO"), source.indexOf("EN CE MOMENT"));

  it("mène un visiteur à l'inscription, un membre à son annonce", () => {
    expect(hero.match(/<Button/g)?.length).toBe(1);
    expect(hero).toContain('to={isMember ? "/sits/create" : HOME_SIGNUP}');
    expect(hero).toContain('t("landing.hero.cta_signup")');
    expect(HOME_SIGNUP).toBe("/inscription");
  });

  it("le lien « Trouver une garde » reste aux membres, la recherche de proximité à tous", () => {
    expect(hero).toMatch(/\{isMember && \(\s*<Link\s+to="\/annonces"/);
    expect(hero).toContain("<HomeProximitySearch");
    expect(hero.match(/"cta_signup_clicked"/g)?.length).toBe(1);
  });
});
