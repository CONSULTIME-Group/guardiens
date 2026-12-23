import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";

/**
 * Lot TAR3 (23/12/2026, texte et date validés par Jérémie), remplace TAR2 :
 * /tarifs dit la date plancher et la suite, seule page à le faire. Le JSON-LD FAQPage reprend exactement les questions visibles.
 */

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ isAuthenticated: false }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: () => {} }));
vi.mock("@/components/layout/PublicHeader", () => ({ default: () => null }));
vi.mock("@/components/layout/PublicFooter", () => ({ default: () => null }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));
vi.mock("@/components/seo/PageBreadcrumb", () => ({ default: () => null }));
// Le JSON-LD est rendu dans la page du test pour être lu avec le reste.
vi.mock("@/components/seo/Head", () => ({
  default: ({ children }: { children: ReactNode }) => <div data-testid="head">{children}</div>,
}));

import Pricing from "@/pages/Pricing";
import { FREE_FUTURE_ANSWER } from "@/lib/freeUntil";
import { rewriteForbiddenWords } from "../../../supabase/functions/_shared/alma-output";

function renderPricing() {
  return render(
    <MemoryRouter>
      <Pricing />
    </MemoryRouter>,
  );
}

describe("TAR3, /tarifs dit la gratuité et la suite", () => {
  it("titre principal : « Guardiens est gratuit »", () => {
    renderPricing();
    expect(screen.getByRole("heading", { level: 1 }).textContent?.trim()).toBe("Guardiens est gratuit");
  });

  it("date plancher, contribution, préavis et libre choix", () => {
    const { container } = renderPricing();
    const text = container.textContent ?? "";
    expect(screen.getByRole("heading", { level: 2, name: "Pourquoi c'est gratuit, et la suite" })).toBeTruthy();
    for (const said of ["au moins jusqu'au 30 juin 2027", "Un jour, nous demanderons une contribution à la communauté", "au moins 30 jours avant", "vous choisirez librement d'y souscrire", "Aucune commission sur les gardes"]) expect(text).toContain(said);
    // Phrases écartées : engagement intenable, ou texte larmoyant.
    for (const avoid of [/uniquement/i, /nous compris/i, /sans nous/i, /toujours gratuit/i, /reste gratuit/i, /€/, /[\u2013\u2014]/]) expect(text).not.toMatch(avoid);
  });

  it("FAQ en base et Alma reprennent la même réponse, au mot près", () => {
    expect(readFileSync("scripts/db/a-appliquer/tar3-faq.sql", "utf8")).toContain(FREE_FUTURE_ANSWER);
    expect(readFileSync("supabase/functions/_shared/alma-system-prompt.ts", "utf8")).toContain(FREE_FUTURE_ANSWER);
    // Le filet de sortie d'Alma laisse la réponse intacte.
    expect(rewriteForbiddenWords(FREE_FUTURE_ANSWER)).toBe(FREE_FUTURE_ANSWER);
  });

  it("le JSON-LD FAQPage reprend exactement les questions visibles", () => {
    const { container } = renderPricing();
    const script = container.querySelector('script[type="application/ld+json"]');
    const ld = JSON.parse(script?.textContent ?? "{}");
    expect(ld["@type"]).toBe("FAQPage");
    const ldQuestions = ld.mainEntity.map((q: { name: string }) => q.name);
    const visible = Array.from(container.querySelectorAll("[data-state] button, h3 button"))
      .map((b) => b.textContent?.trim())
      .filter(Boolean);
    expect(Array.from(new Set(visible))).toEqual(ldQuestions);
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe(FREE_FUTURE_ANSWER);
    expect(ld.mainEntity[1].acceptedAnswer.text).toBe(
      "Guardiens est gratuit, pour les propriétaires comme pour les gardiens : publier une annonce, postuler, échanger et s'entraider.",
    );
  });

  it("llms.txt présente /tarifs sans durée", () => {
    const llms = readFileSync("public/llms.txt", "utf8");
    expect(llms).toContain("- [Tarifs](/tarifs): Guardiens est gratuit.");
    expect(llms).not.toMatch(/gratuit aujourd'hui/);
    expect(llms).not.toMatch(/contribution sera demandée/);
  });
});
