// Lot REL3 (22/12/2026) : emails du propriétaire sans annonce (J+1, J+3,
// J+21) et brouillon presque prêt, refondus sur les pièces de REL2.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { almostReadyCopy } from "../../../supabase/functions/_shared/rel1-copy";
import { transactionalSender, FOUNDER_SENDER_NAME, JEREMIE_SENDER_NAME } from "../../../supabase/functions/_shared/sender-address";

const T = "supabase/functions/_shared/transactional-email-templates";
const read = (f: string) => readFileSync(resolve(f), "utf8");
const visible = (src: string) => src.split("\n").filter(l => !/^\s*(import|\/\/|\*|\/\*\*)/.test(l)).join("\n");

describe("REL3, une aquarelle par email", () => {
  it("chaque email du lot a la sienne, différente de celles de la relance de brouillon", () => {
    const art = (f: string) => read(`${T}/${f}.tsx`).match(/<EmailArt name="(\w+)" \/>/)?.[1];
    const used = { j1: art("onboarding-j1"), j3: art("owner-no-sit-j3"), j21: art("owner-no-sit-j21"), presque: art("sit-draft-almost-ready") };
    expect(used).toEqual({ j1: "arrivee", j3: "rencontre", j21: "lettre", presque: "calendrier" });
    expect(new Set(Object.values(used)).size).toBe(4);
    for (const k of Object.values(used)) expect(["porte", "cles", "sac", "chat"]).not.toContain(k);
  });
});

describe("REL3, ce que Guardiens propose en plus de la garde", () => {
  it("J+1 : la garde d'abord (trois étapes, bouton), puis coups de main, sorties et guides", () => {
    const src = read(`${T}/onboarding-j1.tsx`);
    const owner = src.slice(src.indexOf("if (isOwner) {"), src.indexOf("  return (\n    <Html"));
    expect(owner.indexOf("<StepsCard")).toBeLessThan(owner.indexOf("<PaintedButton"));
    expect(owner.indexOf("<PaintedButton")).toBeLessThan(owner.indexOf("<AlsoNearby"));
    expect((owner.match(/<PaintedButton/g) ?? []).length).toBe(1);
    const parts = read(`${T}/_relance-parts.tsx`);
    for (const p of ["/petites-missions", "/sorties", "/guides"]) expect(parts).toContain(`path: '${p}'`);
    expect(parts).toContain("Jardin, potager, courses, trajets");
    expect(parts).toContain("Jeux de société, balade");
    expect(parts.toLowerCase()).not.toMatch(/garde d.enfants|baby/);
  });
  it("J+3 et J+21 : une ligne vers l'entraide et les sorties, un seul bouton principal au plus", () => {
    const j3 = read(`${T}/owner-no-sit-j3.tsx`);
    expect(j3).toContain("/petites-missions?${utm}");
    expect(j3).toContain("/sorties?${utm}");
    expect((j3.match(/<PaintedButton/g) ?? []).length).toBe(1);
    const j21 = read(`${T}/owner-no-sit-j21.tsx`);
    expect(j21).toContain("les coups de main entre membres");
    expect(j21).toContain("Répondez simplement à cet email, je lis chaque réponse moi-même.");
    expect(j21).not.toContain("<PaintedButton");
  });
  it("brouillon presque prêt : un seul sujet, l'annonce", () => {
    const src = read(`${T}/sit-draft-almost-ready.tsx`);
    expect(src).not.toMatch(/petites-missions|\/sorties|AlsoNearby/);
    expect(almostReadyCopy({ city: "Lyon", missing: [] }).body).toBe("Une fois publiée, elle est visible par les gardiens à proximité de Lyon. Vous recevez leurs candidatures, et c'est vous qui choisissez. Guardiens est gratuit.");
  });
});

describe("REL3, règles de texte et expéditeurs", () => {
  it("aucune mention de la rencontre, aucun tiret, aucune construction négative", () => {
    for (const f of ["onboarding-j1", "owner-no-sit-j3", "owner-no-sit-j21", "sit-draft-almost-ready", "_relance-parts"]) {
      const text = visible(read(`${T}/${f}.tsx`));
      expect(text, f).not.toMatch(/rencontre avant|facultati/i);
      expect(text, f).not.toMatch(/[–—]/);
      expect(text, f).not.toMatch(/\bvoisin/i);
      expect(text, f).not.toMatch(/\bn['’]\S+\s+(pas|plus|jamais|rien)\b/i);
    }
  });
  it("J+3 et presque prêt partent au nom d'Elisa et Jérémie, la lettre du J+21 au nom de Jérémie", () => {
    for (const t of ["owner-no-sit-j3", "sit-draft-almost-ready"]) {
      const s = transactionalSender(t, "Guardiens", "guardiens.fr");
      expect(s.from, t).toContain(FOUNDER_SENDER_NAME);
      expect(s.reply_to, t).toBeTruthy();
    }
    expect(transactionalSender("owner-no-sit-j21", "Guardiens", "guardiens.fr").from).toContain(JEREMIE_SENDER_NAME);
    expect(read(`${T}/owner-no-sit-j21.tsx`)).toContain("<JeremieSignature />");
  });
});
