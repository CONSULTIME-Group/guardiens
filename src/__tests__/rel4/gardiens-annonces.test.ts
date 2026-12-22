// Lot REL4 (22/12/2026) : emails gardien refondus. On parle d'annonces, la
// liste mélange garde, coup de main, sortie et balade, les photos des annonces
// remplacent l'aquarelle de tête.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ANNONCE_NEAR_KM, annoncesAreNear, annoncesKindsLine, buildAnnonces, countNewSince, gardeCard, selectGuide,
} from "../../../supabase/functions/_shared/nearby-annonces";
import { animalsLabel, type NearbySit } from "../../../supabase/functions/_shared/nearby-open-sits";
import {
  d30Copy, d30Subject, d60Since, dormantCopy, dormantSubject, j14Subject, j7Copy, j7Subject, realCount,
} from "../../../supabase/functions/_shared/rel4-copy";
import { FOUNDER_SENDER_NAME, transactionalSender } from "../../../supabase/functions/_shared/sender-address";

const T = "supabase/functions/_shared/transactional-email-templates";
const read = (f: string) => readFileSync(resolve(f), "utf8");
const sit = (over: Partial<NearbySit> = {}): NearbySit => ({
  id: "s1", title: "Garde de deux chats", city: "Annecy", startDate: "25 janvier 2027", endDate: "26 février 2027",
  distanceKm: 12, url: "https://guardiens.fr/sits/s1", startIso: "2027-01-25", endIso: "2027-02-26",
  createdAt: "2026-12-20T10:00:00Z", coverUrl: "https://x.supabase.co/storage/v1/object/public/property-photos/a.webp", animals: "2 chats", ...over,
});
const mission = { id: "m1", title: "Rempoter deux monsteras", firstName: "Léa", city: "Annecy", distanceKm: 4, dates: null, url: "https://guardiens.fr/petites-missions/m1", imageUrl: null, createdAt: "2026-12-21T10:00:00Z" };
const outing = { id: "o1", title: "Belote du jeudi", city: "Annecy", distanceKm: 6, when: "Jeudi 7 janvier, 15 h", organizerFirstName: "Paul", placesLeft: 3, url: "https://guardiens.fr/sorties/belote" };
const guide = { slug: "annecy", city: "Annecy", url: "https://guardiens.fr/guides/annecy" };

describe("REL4, liste d'annonces mélangée", () => {
  it("la garde la plus proche ouvre toujours la liste, trois cartes au plus", () => {
    const cards = buildAnnonces({ sits: [sit(), sit({ id: "s2", title: "Garde d'un chien" })], mission, outing, guide });
    expect(cards.map((c) => c.kind)).toEqual(["garde", "coup-de-main", "sortie"]);
    expect(cards[0].where).toBe("Annecy · à 12 km de chez vous");
    expect(cards[0].when).toBe("Du 25 janvier au 26 février · 2 chats");
  });
  it("sans coup de main à proximité, la deuxième garde prend la place", () => {
    const cards = buildAnnonces({ sits: [sit(), sit({ id: "s2", title: "Garde d'un chien" })], guide });
    expect(cards.map((c) => c.kind)).toEqual(["garde", "garde", "balade"]);
    expect(cards[2].title).toBe("Où promener un chien à Annecy");
  });
  it("sans sortie ni guide, la troisième carte invite à proposer la première sortie", () => {
    const cards = buildAnnonces({ sits: [sit()] });
    expect(cards.map((c) => c.kind)).toEqual(["garde", "sortie-invite"]);
    expect(cards[1].title).toBe("Proposez la première sortie de votre coin");
    expect(realCount(cards)).toBe(1);
  });
  it("« près de chez vous » se dit à 50 km au plus", () => {
    expect(ANNONCE_NEAR_KM).toBe(50);
    expect(annoncesAreNear([gardeCard(sit({ distanceKm: 50 }))])).toBe(true);
    expect(annoncesAreNear([gardeCard(sit({ distanceKm: 164 }))])).toBe(false);
    expect(annoncesAreNear([gardeCard(sit({ distanceKm: null }))])).toBe(false);
    expect(j7Copy([gardeCard(sit({ distanceKm: 164 }))]).intro).toContain("les annonces ouvertes les plus proches de chez vous");
    expect(j7Subject({ firstName: "Camille", annonces: [gardeCard(sit({ distanceKm: 164 }))] })).toBe("Camille, une annonce du moment sur Guardiens");
    expect(j7Subject({ firstName: "Camille", annonces: buildAnnonces({ sits: [sit()], mission, guide }) })).toBe("Camille, 2 annonces près de chez vous");
  });
  it("le guide de balades est celui de la ville du membre, à 15 km au plus", () => {
    const guides = [{ slug: "annecy", city: "Annecy", latitude: 45.9, longitude: 6.12 }, { slug: "lyon", city: "Lyon", latitude: 45.76, longitude: 4.84 }];
    expect(selectGuide(guides, { latitude: 45.92, longitude: 6.14 })?.slug).toBe("annecy");
    expect(selectGuide(guides, { latitude: 48.85, longitude: 2.35 })).toBeNull();
    expect(selectGuide(guides, { latitude: null, longitude: null })).toBeNull();
  });
  it("les types montrés et les animaux se disent en clair", () => {
    expect(annoncesKindsLine(buildAnnonces({ sits: [sit()], mission, guide }))).toBe("une garde, un coup de main, une balade");
    expect(animalsLabel(["dog"])).toBe("1 chien");
    expect(animalsLabel(["dog", "dog", "cat", "farm_animal"])).toBe("2 chiens, 1 chat, autres animaux");
    expect(animalsLabel([])).toBeNull();
  });
});

describe("REL4, chiffres comptés à l'envoi", () => {
  it("« nouvelles annonces » compte ce qui est déposé depuis la dernière visite", () => {
    const sits = [sit(), sit({ id: "s2", createdAt: "2026-11-01T10:00:00Z" })];
    expect(countNewSince(sits, [mission], "2026-12-01T00:00:00Z")).toBe(2);
    expect(countNewSince(sits, [mission], null)).toBe(0);
    expect(d30Copy({ newCount: 4, annonces: [gardeCard(sit())] }).h1).toBe("4 nouvelles annonces depuis votre passage");
    expect(d30Copy({ newCount: 1, annonces: [gardeCard(sit())] }).h1).toBe("Une nouvelle annonce depuis votre passage");
    expect(d30Copy({ newCount: 0, annonces: [gardeCard(sit())] }).h1).toBe("Les annonces du moment");
    expect(d30Subject({ firstName: "Camille", newCount: 4 })).toBe("Camille, 4 nouvelles annonces depuis votre passage");
    expect(d30Subject({ firstName: "Camille", isOwner: true })).toBe("Camille, une absence en vue ?");
  });
  it("la relance du lundi change de texte à chaque envoi et ne dit « nouvelles » qu'avec un compte", () => {
    const intros = [1, 2, 3].map((n) => dormantCopy({ newCount: 2, sendNumber: n }).intro);
    expect(new Set(intros).size).toBe(3);
    expect(dormantCopy({ newCount: 0, sendNumber: 1 }).h1).toBe("Les annonces du moment");
    expect(dormantSubject({ firstName: "Camille", newCount: 3, annonces: [gardeCard(sit({ distanceKm: 22 }))] })).toBe("Camille, 3 nouvelles annonces, la plus proche à 22 km");
    expect(dormantSubject({ newCount: 0, annonces: [] })).toBe("Les annonces du moment");
    expect(read("supabase/functions/nudge-sitter-dormant/index.ts")).toContain("sendNumber: (sentCounts.get(s.sitter_id) ?? 0) + 1");
  });
  it("le J+60 dit la durée en mois, le J+14 annonce le premier message", () => {
    expect(d60Since(62)).toBe("date de deux mois");
    expect(d60Since(undefined)).toBe("date de quelques semaines");
    expect(j14Subject({ firstName: "Camille" })).toBe("Camille, votre premier message en trois phrases");
  });
});

describe("REL4, gabarits", () => {
  const LIST = ["availability-nudge", "sitter-encourage-candidature", "dormant-sitter-nudge", "reactivation-d30", "reactivation-d60"];
  it("les emails qui montrent des photos d'annonce se passent d'aquarelle de tête", () => {
    for (const f of ["availability-nudge", "sitter-encourage-candidature", "dormant-sitter-nudge", "reactivation-d30"]) {
      expect(read(`${T}/${f}.tsx`), f).not.toContain("<EmailArt");
    }
    expect(read(`${T}/reactivation-d60.tsx`)).toContain('<EmailArt name="chaises" />');
    expect(read(`${T}/onboarding-j1.tsx`)).toContain('<EmailArt name="arrivee" />');
  });
  it("on parle d'annonces : boutons, liens et titres", () => {
    for (const f of LIST.slice(0, 4)) {
      const src = read(`${T}/${f}.tsx`);
      expect(src, f).toContain("Voir l'annonce");
      expect(src, f).toContain("Voir toutes les annonces");
      expect(src, f).not.toMatch(/gardes ouvertes|Voir cette garde/i);
    }
  });
  it("aucune mention de la rencontre, aucun tiret, aucune tournure négative, aucun « voisin »", () => {
    for (const f of [...LIST, "onboarding-j1"].map((n) => `${T}/${n}.tsx`).concat(["supabase/functions/_shared/rel4-copy.ts"])) {
      const text = read(f).split("\n").filter((l) => !/^\s*(import|\/\/|\*|\/\*)/.test(l)).join("\n");
      expect(text, f).not.toMatch(/rencontr|facultati/i);
      expect(text, f).not.toMatch(/[–—]/);
      expect(text, f).not.toMatch(/\bvoisin/i);
      expect(text, f).not.toMatch(/\bn['’]\S+\s+(pas|plus|jamais|rien)\b/i);
      expect(text, f).not.toMatch(/\bne\s+\S+\s+(pas|plus|jamais|rien)\b/i);
    }
  });
  it("les six emails partent au nom d'Elisa et Jérémie, réponses lues", () => {
    for (const t of [...LIST, "onboarding-j1"]) {
      const s = transactionalSender(t, "Guardiens", "guardiens.fr");
      expect(s.from, t).toContain(FOUNDER_SENDER_NAME);
      expect(s.reply_to, t).toBeTruthy();
    }
  });
  it("les photos des membres passent par le service d'images (JPEG recadré)", () => {
    const parts = read(`${T}/_relance-parts.tsx`);
    expect(parts).toContain("'/storage/v1/render/image/public/'");
    expect(parts).toContain("resize=cover");
    expect(read("public/email/art/chaises.png").length).toBeGreaterThan(1000);
  });
  it("evaluate-journeys calcule les annonces pour les gabarits gardien, propriétaire exclu", () => {
    const ej = read("supabase/functions/evaluate-journeys/index.ts");
    expect(ej).toContain("if (ANNONCES_TEMPLATES.has(template) && !isOwnerRecipient)");
    expect(ej).toContain("maxKm: ANNONCE_NEAR_KM");
    expect(ej).toContain("...annoncesData,");
  });
});
