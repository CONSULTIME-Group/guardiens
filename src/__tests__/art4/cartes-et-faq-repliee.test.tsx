import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ArticleRenderer from "@/components/articles/ArticleRenderer";
import { parseCard, transformCardBlocks } from "@/lib/articleCards";

const md = `## Les mains

:::cartes
Quinte flush royale | A♠ K♠ Q♠ J♠ 10♠ | Dix à l'as, même couleur
Paire | 8h 8d ~A♣ ~6♦ ? | Deux cartes de même rang | 62
:::

## Questions fréquentes

:::faq
**Combien de joueurs ?**
De 2 à 10 autour d'une table.

**Faut-il de l'argent ?**
Des jetons suffisent.
:::
`;

function renderMd() {
  return render(
    <MemoryRouter>
      <ArticleRenderer content={md} slug="test-art4" />
    </MemoryRouter>,
  );
}

describe("ART4 : cartes et FAQ repliée", () => {
  it("lit une carte et refuse une carte inconnue", () => {
    expect(parseCard("A♠")?.label).toBe("as de pique");
    expect(parseCard("10h")?.suit?.red).toBe(true);
    expect(parseCard("?")?.hidden).toBe(true);
    expect(parseCard("~6♣")?.dim).toBe(true);
    expect(parseCard("Z♠")).toBeNull();
  });

  it("laisse un bloc sans carte valide tel quel", () => {
    const raw = ":::cartes\nTitre | Z♠ 4x\n:::";
    expect(transformCardBlocks(raw)).toBe(raw);
  });

  it("rend les rangées avec un texte lisible par les lecteurs d'écran", () => {
    const { container } = renderMd();
    const hands = container.querySelectorAll(".article-cards-hand");
    expect(hands).toHaveLength(2);
    expect(hands[0].getAttribute("aria-label")).toBe("as de pique, roi de pique, dame de pique, valet de pique, dix de pique");
    expect(container.querySelectorAll(".article-card")).toHaveLength(10);
    expect(container.querySelectorAll(".article-card-dim")).toHaveLength(2);
    expect(container.querySelectorAll(".article-cards-bar")).toHaveLength(1);
    expect(container.querySelectorAll("svg.article-card-svg")).toHaveLength(10);
    expect(container.querySelectorAll(".article-card-hidden")).toHaveLength(1);
  });

  it("replie les questions par défaut et garde les réponses dans le HTML", () => {
    const { container } = renderMd();
    const items = container.querySelectorAll("details.article-faq-item");
    expect(items).toHaveLength(2);
    items.forEach((d) => expect(d.hasAttribute("open")).toBe(false));
    expect(container.querySelectorAll("summary > h3.article-faq-question")).toHaveLength(2);
    expect(container.textContent).toContain("Des jetons suffisent.");
  });
});
