import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const source = readFileSync("src/pages/Landing.tsx", "utf8");
const jsonLdSource = readFileSync("src/components/landing/HomeJsonLd.tsx", "utf8");

describe("structure H1 de la home", () => {
  it("suit l'ordre éditorial validé", () => {
    // Lot HOME11 (13/12/2026) : usages, vitrine, comment ça marche, affinité,
    // avis, un service après l'autre, manifeste, faits, appel final.
    const names = ["HomeActivities", "LiveListingsStrip", "HomeHowItWorks", "AffinityMatchSection", "LivedItSection", "ServiceAfterServiceSection", "ManifesteSection", "HomeFacts", "FinalCtaSection"];
    const positions = names.map((name) => source.indexOf(`<${name}`));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("retire les témoignages écrits à la main", () => {
    expect(source).not.toContain("TestimonialsSection");
    expect(source).not.toContain("homeTestimonials");
  });

  it("retire les blocs condensés ou déplacés", () => {
    expect(source).not.toContain("<QuickHelpSection");
    expect(source).not.toContain("<MidJourneyCta");
    expect(source).not.toContain("<LazyAroundYouSection");
    expect(source).not.toContain("<NotreHistoireSection");
    expect(source).not.toContain("<InternationalStrip");
    expect(source).not.toContain("<ComparatifSection");
  });

  it("retire la FAQ, le sommaire et les blocs redondants de l'accueil (lot HOME11)", () => {
    // Les questions vivent sur /faq ; le JSON-LD FAQPage ne décrit que des questions visibles.
    expect(source).not.toContain("<FaqSection");
    expect(jsonLdSource).not.toContain("FAQPage");
    expect(source).not.toContain("<LandingTocBar");
    expect(source).not.toContain("<ChoisirSection");
    expect(source).not.toContain("<ConfianceSection");
    expect(source).not.toContain("<UsagesSection");
  });
});
