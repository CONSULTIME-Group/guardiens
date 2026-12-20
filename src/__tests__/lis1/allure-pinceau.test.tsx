import { describe, it, expect, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { Button } from "@/components/ui/button";
import {
  LOOK_LIVE,
  LOOK_PREVIEW_KEY,
  TEXTE_LIVE,
  texteActive,
  applyLook,
  lookActive,
  nodeText,
  pinceauProps,
  pinceauShape,
} from "@/lib/lookPreview";

/**
 * Lot LIS1 (13/12/2026) : allure « pinceau » derrière l'aperçu ?pinceau=1.
 * Verrous : interrupteur fermé, rôle des boutons, zones gardées, images servies.
 */
const root = resolve(__dirname, "../../..");
const css = readFileSync(resolve(root, "src/styles.css"), "utf8");

describe("LIS1 · interrupteur et aperçu", () => {
  beforeEach(() => window.sessionStorage.removeItem(LOOK_PREVIEW_KEY));

  it("LIS4 : ouvert à tous depuis le 13/12 (« Ok go » de Jérémie), l'interrupteur décide sans aperçu", () => {
    expect(LOOK_LIVE).toBe(true);
    expect(lookActive(true, undefined)).toBe(true);
    expect(lookActive(false, undefined)).toBe(false);
  });

  it("s'ouvre par l'aperçu et se retire par ?pinceau=off", () => {
    expect(lookActive(false, "on")).toBe(true);
    expect(lookActive(true, "off")).toBe(false);
  });

  it("pose et retire data-look sur html", () => {
    applyLook(document, true, false);
    expect(document.documentElement.getAttribute("data-look")).toBe("pinceau");
    expect(document.documentElement.hasAttribute("data-texte")).toBe(false);
    applyLook(document, false, false);
    expect(document.documentElement.hasAttribute("data-look")).toBe(false);
  });

  it("LIS1b : le texte plus grand se juge à part, fermé par défaut", () => {
    expect(TEXTE_LIVE).toBe(false);
    expect(texteActive(false, undefined)).toBe(false);
    expect(texteActive(false, "on")).toBe(true);
    applyLook(document, true, true);
    expect(document.documentElement.getAttribute("data-texte")).toBe("grand");
    applyLook(document, false, false);
    expect(document.documentElement.hasAttribute("data-texte")).toBe(false);
  });

  it("LIS1b : aucune taille de texte ne dépend du coup de pinceau", () => {
    expect(css).not.toMatch(/html\[data-look="pinceau"\][^{]*\.text-/);
    expect(css).toContain('html[data-texte="grand"] .text-sm { font-size: 16px; }');
  });
});

describe("LIS1 · forme du coup de pinceau", () => {
  it("trait court jusqu'à 14 signes, long au-delà", () => {
    expect(pinceauShape("Publier")).toBe("court");
    expect(pinceauShape("Voir les gardes")).toBe("long");
    expect(pinceauShape("Créer mon compte gratuitement")).toBe("long");
  });

  it("lit le libellé à travers les éléments", () => {
    expect(nodeText(<a href="/x"><span>Voir</span> les annonces</a>)).toBe("Voir les annonces");
    expect(pinceauProps("Publier")).toEqual({ "data-look-btn": "pinceau", "data-pinceau": "court" });
  });
});

describe("LIS1 · rôle des boutons", () => {
  it("action principale en pinceau, petits boutons et icônes inchangés", () => {
    const { getByText } = render(
      <div>
        <Button>Publier</Button>
        <Button size="lg">Commencer mon annonce</Button>
        <Button size="sm">Petit</Button>
        <Button variant="ghost">Fantôme</Button>
        <Button variant="outline" size="lg">Voir les annonces</Button>
        <Button variant="outline">Annuler</Button>
      </div>,
    );
    expect(getByText("Publier").getAttribute("data-look-btn")).toBe("pinceau");
    expect(getByText("Publier").getAttribute("data-pinceau")).toBe("court");
    expect(getByText("Commencer mon annonce").getAttribute("data-pinceau")).toBe("long");
    expect(getByText("Petit").hasAttribute("data-look-btn")).toBe(false);
    expect(getByText("Fantôme").hasAttribute("data-look-btn")).toBe(false);
    expect(getByText("Voir les annonces").getAttribute("data-look-btn")).toBe("lavis");
    expect(getByText("Annuler").hasAttribute("data-look-btn")).toBe(false);
  });

  it("un rôle passé à la main l'emporte", () => {
    const { getByText } = render(<Button size="sm" {...pinceauProps("Créer mon compte")}>Créer mon compte</Button>);
    expect(getByText("Créer mon compte").getAttribute("data-look-btn")).toBe("pinceau");
  });
});

describe("LIS1 · feuille de style et images", () => {
  it("toutes les règles passent par html[data-look=\"pinceau\"]", () => {
    const start = css.lastIndexOf("/*", css.indexOf("Lot LIS1 (13/12/2026)"));
    const block = css.slice(start).replace(/\/\*[\s\S]*?\*\//g, "");
    // Lot LIS2 : une requête média n'est qu'une enveloppe, ses règles passent le même contrôle.
    const selectors = block.split("}").flatMap((r) => r.split("{").slice(0, -1).map((x) => x.trim())).filter((x) => x && !x.startsWith("@media"));
    expect(selectors.length).toBeGreaterThan(40);
    for (const sel of selectors) {
      for (const part of sel.split(/,(?![^(]*\))/)) expect(/^html\[data-(look="pinceau"|texte="grand")\]/.test(part.trim())).toBe(true);
    }
  });

  it("garde l'admin, l'inscription et le hero à leur taille", () => {
    expect(css).toContain(':is([data-taille="fixe"], [data-registration])');
    expect(readFileSync(resolve(root, "src/components/admin/AdminLayout.tsx"), "utf8")).toContain('data-taille="fixe"');
    expect(readFileSync(resolve(root, "src/pages/Landing.tsx"), "utf8")).toContain('<section data-taille="fixe"');
  });

  it("sert chaque image citée", () => {
    const urls = [...new Set([...css.matchAll(/url\((\/look\/[^)]+)\)/g)].map((m) => m[1]))];
    expect(urls.length).toBeGreaterThanOrEqual(7);
    for (const u of [...urls, "/look/neige-sol.webp", "/look/deco-branche.webp"]) expect(existsSync(resolve(root, "public" + u))).toBe(true);
  });
});

describe("LIS1c · recette mobile du 13/12", () => {
  it("la neige d'un bouton a sa place au-dessus de lui", () => {
    expect(css).toContain('html[data-look="pinceau"][data-season="hiver"] [data-look-btn="pinceau"] { margin-top: 24px !important; }');
  });
  it("au téléphone, la carte d'hiver du propriétaire rejoint la carte d'accueil", () => {
    const card = readFileSync(resolve(root, "src/components/season/SeasonMemberCard.tsx"), "utf8");
    expect(card).toContain('if (isLookOn() && !desktop) return null;');
  });
});

describe("LIS1d · la neige ne recouvre jamais le texte", () => {
  it("dans une barre fixe ou collante, le bouton garde son trait sans neige", () => {
    expect(css).toContain(':is(.fixed, .sticky) [data-look-btn="pinceau"][data-pinceau]::before { background-image: url(/look/pinceau-long.webp); top: -6%; }');
    expect(css).toContain(':is(.fixed, .sticky) [data-look-btn] { margin-top: 0 !important; }');
  });
});

