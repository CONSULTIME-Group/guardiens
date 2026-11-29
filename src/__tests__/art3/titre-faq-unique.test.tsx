/**
 * Lot ART3 (29/11/2026) : un bloc :::faq placé sous un H2 de questions ne reçoit
 * plus le titre « Foire aux questions » en plus. Relevé : pension-chien-alternatives-guide
 * affichait « Questions fréquentes sur les alternatives à la pension » puis « Foire aux questions ».
 */
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ArticleRenderer, { faqBlockHasOwnHeading } from "@/components/articles/ArticleRenderer";

const faq = (before: string) => `${before}\n\n:::faq\n### Une question ?\nUne réponse.\n:::\n`;
const renderMd = (md: string, slug = "un-article-quelconque") =>
  render(
    <MemoryRouter>
      <ArticleRenderer content={md} slug={slug} />
    </MemoryRouter>,
  );

describe("ART3, un seul titre de FAQ", () => {
  it("reconnaît un H2 de questions juste au-dessus du bloc", () => {
    expect(faqBlockHasOwnHeading('Texte.\n\n## <a id="faq"></a>Questions fréquentes sur la garde\n\n')).toBe(true);
    expect(faqBlockHasOwnHeading("## FAQ\n")).toBe(true);
    expect(faqBlockHasOwnHeading("## Foire aux questions\n")).toBe(true);
    expect(faqBlockHasOwnHeading("## Choisir\n")).toBe(false);
    expect(faqBlockHasOwnHeading("## Questions fréquentes\n\nUn paragraphe.\n")).toBe(false);
    expect(faqBlockHasOwnHeading("Texte sans titre.\n")).toBe(false);
  });

  it("sous un H2 de questions, la page n'a qu'un titre de FAQ", () => {
    const { container } = renderMd(faq('Intro.\n\n## <a id="faq"></a>Questions fréquentes sur les alternatives à la pension'));
    expect(container.querySelector(".article-faq-heading")).toBeNull();
    const headings = Array.from(container.querySelectorAll("h2")).filter((h) => /questions|foire/i.test(h.textContent ?? ""));
    expect(headings).toHaveLength(1);
    expect(container.querySelectorAll(".article-faq-question")).toHaveLength(1);
  });

  it("sans titre de questions au-dessus, le titre par défaut reste", () => {
    const { container } = renderMd(faq("## Choisir\n\nUn paragraphe."));
    expect(container.querySelector(".article-faq-heading")?.textContent).toBe("Foire aux questions");
  });
});
