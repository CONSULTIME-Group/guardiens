import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Ressources from "@/pages/Ressources";
import { RESSOURCES, RESSOURCE_UNIVERS, ressourcesJsonLd } from "@/data/ressources";

const DIR = resolve(process.cwd(), "public/telechargements");
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

describe("RES6, catalogue des ressources", () => {
  it("chaque ressource pointe vers un fichier présent", () => {
    for (const r of RESSOURCES) expect(existsSync(resolve(DIR, r.file)), r.file).toBe(true);
  });

  it("chaque fichier publié figure au catalogue, sauf ceux dont la fiche attend sa date", () => {
    const pending = new Set(["aide-de-jeu-poker-guardiens.pdf", "feuille-score-skyjo-guardiens.pdf"]);
    const listed = new Set(RESSOURCES.map((r) => r.file));
    const missing = readdirSync(DIR).filter((f) => !listed.has(f) && !pending.has(f));
    expect(missing).toEqual([]);
  });

  it("chaque univers a au moins une ressource et les formats suivent l'extension", () => {
    for (const u of RESSOURCE_UNIVERS) expect(RESSOURCES.some((r) => r.univers === u.key)).toBe(true);
    for (const r of RESSOURCES) expect(r.format).toBe(r.file.endsWith(".pdf") ? "PDF" : "Word");
  });

  it("le JSON-LD décrit chaque fichier en DigitalDocument gratuit", () => {
    const [collection] = ressourcesJsonLd("https://guardiens.fr") as any[];
    const items = collection.mainEntity.itemListElement;
    expect(items).toHaveLength(RESSOURCES.length);
    expect(items[0].item["@type"]).toBe("DigitalDocument");
    expect(items[0].item.isAccessibleForFree).toBe(true);
    expect(items[0].item.url).toMatch(/^https:\/\/guardiens\.fr\/telechargements\//);
  });

  it("aucun tiret long dans les textes", () => {
    const text = JSON.stringify({ RESSOURCES, RESSOURCE_UNIVERS });
    expect(text).not.toMatch(/[–—]/);
  });
});

describe("RES6, page /ressources", () => {
  const page = () =>
    render(
      <MemoryRouter initialEntries={["/ressources"]}>
        <Ressources />
      </MemoryRouter>,
    );

  it("affiche une carte par ressource, avec téléchargement et guide", () => {
    page();
    expect(screen.getAllByTestId("ressource-card")).toHaveLength(RESSOURCES.length);
    const dl = screen.getAllByRole("link", { name: "Télécharger" });
    expect(dl[0].getAttribute("href")).toMatch(/^\/telechargements\//);
    expect(dl[0].hasAttribute("download")).toBe(true);
  });

  it("le filtre ne garde qu'un univers", () => {
    page();
    fireEvent.click(screen.getByRole("button", { name: "Soirées jeux" }));
    expect(screen.getAllByTestId("ressources-section")).toHaveLength(1);
    expect(screen.getAllByTestId("ressource-card")).toHaveLength(RESSOURCES.filter((r) => r.univers === "jeux").length);
  });

  it("la page est déclarée : route, routes indexables, pied de page, llms.txt", () => {
    expect(read("src/App.tsx")).toContain('path="/ressources"');
    expect(read("src/data/siteRoutes.ts")).toContain('path: "/ressources",');
    expect(read("src/components/layout/PublicFooter.tsx")).toContain('to="/ressources"');
    expect(read("public/llms.txt")).toContain("](/ressources)");
    expect(read("src/pages/News.tsx")).toContain('data-testid="news-ressources-link"');
  });
});
