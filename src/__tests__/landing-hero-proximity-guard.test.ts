import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const COMMON_PATH = path.resolve(process.cwd(), "src/i18n/locales/fr/common.json");

const flatten = (obj: Record<string, unknown>, prefix = "", acc: Record<string, string> = {}) => {
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      flatten(value as Record<string, unknown>, full, acc);
    } else if (typeof value === "string") {
      acc[full] = value;
    }
  }
  return acc;
};

describe("landing.hero, entraide près de chez soi", () => {
  const landing = flatten(
    (JSON.parse(fs.readFileSync(COMMON_PATH, "utf8")) as any).landing
  );

  it("porte le titre, la devise et un seul bouton (lot HOME1)", () => {
    // Lot HOME14 : « On se garde la maison, on se rend service. » en grand, l'ancien slogan en sous-titre.
    expect(landing["hero.title_main"]).toBe("On se garde la maison, on se rend service.");
    expect(landing["hero.subtitle"]).toBe("Près de chez vous, il y a toujours quelqu'un.");
    expect(landing["hero.cta_visitor_owner"]).toBe("Faire garder ma maison");
    expect(landing["hero.cta_visitor_sitter"]).toBe("Je veux garder, aider ou sortir");
    expect(landing["hero.motto"]).toBe("Tout commence par un échange, et finit par une rencontre.");
    expect(landing["hero.cta_signup"]).toBe("Créer mon compte gratuitement");
    expect(landing["hero.nearby_title"]).toBe("Qui est près de chez vous ?");
  });

  it("n'emploie aucun tiret cadratin ou demi-cadratin dans le hero", () => {
    const hero = Object.entries(landing).filter(([k]) => k.startsWith("hero."));
    for (const [, v] of hero.filter(([k]) => /title_|subtitle|cta_|lede|motto/.test(k))) expect(v).not.toMatch(/[\u2013\u2014]/);
  });

  it("n'emploie le mot « voisin » dans aucune clé landing", () => {
    const hits = Object.entries(landing)
      .filter(([, value]) => /\bvoisin(e|s|age)?\b/i.test(value))
      .map(([key]) => key);
    expect(hits, `« voisin » résiduel dans landing : ${hits.join(", ")}`).toEqual([]);
  });
});
