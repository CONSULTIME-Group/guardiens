// Lot REL5 (22/12/2026) : relances de profil. Le membre voit sa propre fiche,
// emplacements vides en pointillés ; le code postal montre des annonces.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  bioExcerpt, cpCountLine, cpIntro, cpSubject, gallerySubject, incSubject, photoIntro, photoSubject,
} from "../../../supabase/functions/_shared/rel5-copy";
import { FOUNDER_SENDER_NAME, transactionalSender } from "../../../supabase/functions/_shared/sender-address";

const T = "supabase/functions/_shared/transactional-email-templates";
const F = "supabase/functions";
const read = (f: string) => readFileSync(resolve(f), "utf8");
const LIST = ["relance-profil-incomplet", "nudge-missing-photo", "nudge-sitter-gallery-photo", "relance-cp-manquant"];

describe("REL5, la fiche du membre", () => {
  it("les trois relances de fiche montrent « Votre fiche aujourd'hui »", () => {
    for (const f of LIST.slice(0, 3)) expect(read(`${T}/${f}.tsx`), f).toContain("<FichePreview");
    expect(read(`${T}/nudge-sitter-gallery-photo.tsx`)).toContain("gallery={GALLERY_IDEAS}");
    const parts = read(`${T}/_relance-parts.tsx`);
    expect(parts).toContain("Votre fiche aujourd'hui");
    expect(parts).toContain("Vos trois lignes de présentation");
  });
  it("la présentation du membre est reprise telle quelle, coupée proprement", () => {
    expect(bioExcerpt("  J'aime   les chats et les grands jardins.  ")).toBe("J'aime les chats et les grands jardins.");
    expect(bioExcerpt("court")).toBeNull();
    expect(bioExcerpt(null)).toBeNull();
    const long = bioExcerpt("mot ".repeat(80));
    expect(long!.length).toBeLessThanOrEqual(171);
    expect(long!.endsWith("…")).toBe(true);
  });
  it("les fonctions d'envoi transmettent la ville, le portrait et la présentation du destinataire", () => {
    expect(read(`${F}/nudge-missing-photo/index.ts`)).toContain("city: t.city ?? null, bio: t.bio ?? null");
    expect(read(`${F}/nudge-sitter-gallery-photo/index.ts`)).toContain("avatarUrl: fiches.get(t.id)?.avatar_url ?? null");
    expect(read(`${F}/send-relance-profil-incomplet/index.ts`)).toContain("avatarUrl: p.avatar_url ?? null");
    expect(read(`${F}/evaluate-journeys/index.ts`)).toContain("template === 'relance-profil-incomplet'");
  });
  it("la photo passe avant Google dans la relance de galerie", () => {
    const src = read(`${T}/nudge-sitter-gallery-photo.tsx`);
    expect(src.indexOf("{GALLERY_INTRO}")).toBeLessThan(src.indexOf("{GALLERY_GOOGLE}"));
    expect(gallerySubject({ firstName: "Camille" })).toBe("Camille, montrez votre univers");
  });
});

describe("REL5, textes et objets", () => {
  it("objets", () => {
    expect(incSubject({ firstName: "Camille" })).toBe("Camille, voici votre fiche vue par un propriétaire");
    expect(incSubject({})).toBe("Voici votre fiche vue par un propriétaire");
    expect(photoSubject({ firstName: "Camille" })).toBe("Camille, un visage et on vous écrit");
    expect(cpSubject({ prenom: "Camille" })).toBe("Camille, votre code postal et les annonces viennent à vous");
  });
  it("le code postal change d'introduction à chacun des trois envois", () => {
    expect(new Set([1, 2, 3].map((n) => cpIntro(n))).size).toBe(3);
    expect(cpIntro(undefined)).toBe(cpIntro(1));
    expect(cpIntro(9)).toBe(cpIntro(3));
  });
  it("le compte des annonces est réel, accordé, et se retire à zéro", () => {
    expect(cpCountLine(25, 5)).toBe("25 gardes et 5 coups de main sont ouverts aujourd’hui. Votre code postal trie ceux qui sont près de chez vous.");
    expect(cpCountLine(1, 0)).toBe("Une garde est ouverte aujourd’hui. Votre code postal trie celle qui est près de chez vous.");
    expect(cpCountLine(3, 0)).toBe("3 gardes sont ouvertes aujourd’hui. Votre code postal trie celles qui sont près de chez vous.");
    expect(cpCountLine(0, 0)).toBeNull();
    expect(read(`${F}/relance-cp-manquant/index.ts`)).toContain("open_missions_count: openMissionsCount");
  });
  it("la relance photo s'adapte à la présence d'une présentation", () => {
    expect(photoIntro(true)).toContain("votre présentation est en ligne");
    expect(photoIntro(false)).not.toContain("présentation");
  });
  it("aucun pourcentage, aucun tiret, aucune tournure négative, aucun « voisin », aucune rencontre", () => {
    for (const f of LIST.map((n) => `${T}/${n}.tsx`).concat(["supabase/functions/_shared/rel5-copy.ts"])) {
      const text = read(f).split("\n").filter((l) => !/^\s*(import|\/\/|\*|\/\*)/.test(l)).join("\n");
      expect(text, f).not.toMatch(/\d+\s*(&nbsp;)?%/);
      expect(text, f).not.toMatch(/[–—]/);
      expect(text, f).not.toMatch(/\bvoisin|rencontr|facultati/i);
      expect(text, f).not.toMatch(/\bn['’]\S+\s+(pas|plus|jamais|rien)\b/i);
      expect(text, f).not.toMatch(/\bne\s+\S+\s+(pas|plus|jamais|rien)\b/i);
      expect(text, f).not.toMatch(/Pas besoin/i);
    }
  });
  it("les quatre emails partent au nom d'Elisa et Jérémie, réponses lues", () => {
    for (const t of LIST) {
      const s = transactionalSender(t, "Guardiens", "guardiens.fr");
      expect(s.from, t).toContain(FOUNDER_SENDER_NAME);
      expect(s.reply_to, t).toBeTruthy();
    }
  });
});
