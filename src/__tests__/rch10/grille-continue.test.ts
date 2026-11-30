import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

// Lot RCH10 (30/11/2026, audit de /search, décisions de Jérémie).
describe("RCH10 · grille continue et cartes", () => {
  const search = read("src/components/search/SearchSitter.tsx");
  const card = read("src/components/search/listing/SearchListingCard.tsx");

  it("une seule grille, tranches de distance en filtre, alerte après la première rangée", () => {
    expect(search).toContain('data-testid="distance-grid"');
    expect(search).toContain('data-testid="distance-band-filter"');
    expect(search).toContain("if (!alertPlaced && i + 1 === gridColumns)");
    expect(search).toContain("if (ownerLine && !ownerPlaced && i + 1 === gridColumns * 2)");
    expect(search).toContain("const activeReal = bandFilterOn ? activeAllReal.filter((r: any) => distanceBandOf(r) === distanceBand) : activeAllReal;");
    expect(search).toContain("results={mapResults}");
    // Plus d'intertitre par tranche.
    expect(search).not.toContain("<h3 className=\"mb-4 font-heading text-base sm:text-lg font-semibold text-foreground\">");
    const fr = JSON.parse(read("src/i18n/locales/fr/common.json"));
    expect(fr.search_results.band_all_other).toBe("Toutes ({{count}})");
    expect(fr.search_results.view_grid_label).toBe("Grille");
    expect(fr.search_results.view_split_label).toBe("Liste et carte");
  });

  it("vue « Liste et carte » : deux colonnes de cartes sur grand écran", () => {
    expect(read("src/components/search/SearchMapView.tsx")).toContain("xl:max-w-none grid grid-cols-1 xl:grid-cols-2");
  });

  it("première photo chargée en priorité, texte alternatif renseigné", () => {
    expect(card).toContain('loading={listIndex === 0 ? "eager" : "lazy"}');
    expect(card).toContain('fetchpriority: listIndex === 0 ? "high" : "auto"');
    expect(card).toContain("alt={photoAlt}");
  });

  it("année affichée quand la garde finit une autre année", () => {
    expect(card).toContain('endYear !== parisTodayIso().slice(0, 4) ? ` ${endYear}` : ""');
  });

  it("ItemList de /annonces limitée aux fiches indexables", () => {
    const page = read("src/pages/PublicListings.tsx");
    expect(page).toContain('import { isSitRichEnough } from "@/lib/sitIndexability";');
    expect(page).toContain("const richCurrent = rich && rich.key === shownIdsKey ? rich.ids : null;");
    expect(page).toContain('(listState.status === "error" || richCurrent !== null)');
  });

  it("téléphone : Filtres en tête de rangée, tri à 44 px", () => {
    expect(search).toContain("max-sm:order-first");
    expect(search).toContain('className="h-11 sm:h-8 w-auto gap-1.5 rounded-full');
  });
});

describe("RCH10 · vue « Liste et carte »", () => {
  it("filtre de distance affiché aussi en vue carte, cadrage sur la métropole", () => {
    const search = readFileSync("src/components/search/SearchSitter.tsx", "utf8");
    expect(search).toContain('{bandFilterBar && <div className="px-4 sm:px-6 pt-4 [&>*]:mb-3">{bandFilterBar}</div>}');
    const map = readFileSync("src/components/search/SearchMapView.tsx", "utf8");
    expect(map).toContain("const frameCoords = metroCoords.length >= 2 ? metroCoords : visibleCoords;");
  });
});
