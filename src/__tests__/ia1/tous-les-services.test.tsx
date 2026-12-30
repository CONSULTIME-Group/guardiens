/**
 * Lots IA1 et HOME16 (30/12/2026, « je te donne go à tout » de Jérémie à 14 h 11) : une seule
 * définition de Guardiens partout où un moteur ou un assistant lit, et tous les services sur l'accueil.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import HomeJsonLd from "@/components/landing/HomeJsonLd";
import { HomeFacts } from "@/components/landing/HomeFacts";
import { homeActivities } from "@/components/landing/HomeActivities";
import { SITE_DEFINITION } from "@/data/siteDefinition";
import { SITE_DESCRIPTION_LONG } from "@/data/siteRoutes";
import { NOSCRIPT_HTML } from "@/app/head-inline";

const llms = readFileSync("public/llms.txt", "utf8");

function homeGraph(): Array<Record<string, any>> {
  const { container } = render(<HomeJsonLd />);
  return JSON.parse(container.querySelector("script")!.innerHTML)["@graph"];
}

describe("IA1, une seule définition", () => {
  it("la même dans llms.txt, le texte de repli, l'accueil et les données structurées", () => {
    expect(llms).toContain(SITE_DEFINITION);
    expect(SITE_DESCRIPTION_LONG).toContain(SITE_DEFINITION);
    expect(NOSCRIPT_HTML).toContain(SITE_DEFINITION);
    expect(homeGraph().find((n) => n["@type"] === "Organization")!.description).toBe(SITE_DEFINITION);
    render(<MemoryRouter><HomeFacts /></MemoryRouter>);
    expect(screen.getByText(SITE_DEFINITION)).toBeTruthy();
  });

  it("chaque activité a son Service et sa page", () => {
    const services = homeGraph().filter((n) => n["@type"] === "Service");
    expect(services.map((s) => s.url)).toEqual([
      "https://guardiens.fr/house-sitting",
      "https://guardiens.fr/petites-missions",
      "https://guardiens.fr/sorties",
    ]);
    const page = homeGraph().find((n) => n["@type"] === "WebPage")!;
    expect(page.mainEntity.map((e: any) => e["@id"])).toEqual(services.map((s) => s["@id"]));
  });

  it("Alma est présentée comme l'assistante du site", () => {
    const texts = [SITE_DEFINITION, NOSCRIPT_HTML, JSON.stringify(homeActivities(null))];
    for (const text of texts) {
      expect(text).toMatch(/Alma/);
      expect(text).not.toMatch(/\bagent\b|perron|voisin|[—–]/i);
    }
  });
});
