import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ choicesFail: false }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const from = (table: string) => {
    let near = false;
    const result = () => {
      if (table === "departements") return { data: { code: "73" }, error: null };
      if (table === "public_profiles") return { count: near ? 80 : 20, error: null };
      if (table === "seo_city_pages") return { data: [{ slug: "chambery", city: "Chambéry" }, { slug: "bourg-saint-maurice", city: "Bourg-Saint-Maurice" }], error: null };
      return state.choicesFail ? { data: null, error: new Error("panne") } : { data: [{ slug: "savoie", department: "Savoie" }, { slug: "ain", department: "Ain" }], error: null };
    };
    const q: Record<string, unknown> = {};
    for (const m of ["select", "eq", "not", "order", "limit"]) q[m] = () => q;
    q.in = (col: string) => { if (col === "departement_code") near = true; return q; };
    q.maybeSingle = () => Promise.resolve(result());
    q.then = (ok: (v: unknown) => unknown) => Promise.resolve(result()).then(ok);
    return q;
  };
  return { supabase: { from } };
});

import ArticleDepartmentBlock from "@/components/articles/ArticleDepartmentBlock";
import ArticleRenderer, { isOwnerEndArticle } from "@/components/articles/ArticleRenderer";
import { articleDepartmentMode, departmentCountLine, LOCAL_ARTICLE_DEPARTMENTS } from "@/lib/articleDepartment";
import { departmentIn } from "@/lib/departmentGrammar";

const mode = (slug: string) => articleDepartmentMode(slug, isOwnerEndArticle(slug));
const show = (slug: string, citySlug: string | null = null, isMember = false) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter><ArticleDepartmentBlock mode={mode(slug)!} articleSlug={slug} citySlug={citySlug} isMember={isMember} /></MemoryRouter>
    </QueryClientProvider>,
  );

beforeEach(() => { state.choicesFail = false; });

describe("FIN1 : quels articles portent le bloc", () => {
  it("local, national, ou rien", () => {
    expect(mode("garde-animaux-savoie-guide")).toMatchObject({ kind: "local", department: { slug: "savoie" } });
    expect(mode("garde-chien-faire-garder-son-chien")).toEqual({ kind: "choice" });
    expect(mode("prix-garde-animaux-maison")).toEqual({ kind: "choice" });
    for (const slug of ["c-est-quoi-le-house-sitting", "regles-uno-feuille-de-score", "voyager-gratuitement-france-house-sitting", "petites-missions-entraide-guardiens", "expat-proprietaire-faire-garder-maison-etranger"]) {
      expect(mode(slug), slug).toBeNull();
    }
  });

  it("chaque article local s'adresse au propriétaire et nomme un territoire connu", () => {
    for (const [slug, dep] of Object.entries(LOCAL_ARTICLE_DEPARTMENTS)) {
      expect(isOwnerEndArticle(slug), slug).toBe(true);
      expect(departmentIn(dep.name), dep.name).not.toBe(dep.name);
    }
  });

  it("l'encadré vert laisse sa place, et reste ailleurs", () => {
    const { container, rerender } = render(<ArticleRenderer content="Texte." slug="garde-animaux-savoie-guide" withoutEndCta />);
    expect(container.querySelector(".article-cta-end")).toBeNull();
    rerender(<ArticleRenderer content="Texte." slug="garde-animaux-savoie-guide" />);
    expect(container.querySelector(".article-cta-end")).not.toBeNull();
  });
});

describe("FIN1 : le bloc", () => {
  it("article local : effectifs, lien du département, ville de l'article en tête", async () => {
    show("garde-animaux-savoie-guide", "bourg-saint-maurice");
    expect(screen.getByRole("heading", { name: "Qui peut venir garder chez vous en Savoie ?" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("article-department-count").textContent).toBe("20 gardiens inscrits en Savoie, et 80 à proximité, dans les départements d'à côté."));
    expect(screen.getByRole("link", { name: "Voir la garde en Savoie" })).toHaveAttribute("href", "/departement/savoie");
    await waitFor(() => expect(screen.getByTestId("article-department-cities").textContent).toBe("Par ville : Bourg-Saint-Maurice, Chambéry"));
    const publish = screen.getByRole("link", { name: "Publier mon annonce de garde" });
    expect(publish).toHaveAttribute("href", "/inscription?role=owner&redirect=%2Fsits%2Fcreate");
    expect(publish).toHaveAttribute("data-article-cta", "true");
  });

  it("article national : le choix change l'effectif et le lien", async () => {
    show("garde-chien-faire-garder-son-chien", null, true);
    const select = await screen.findByLabelText("Votre département");
    expect(screen.getByRole("link", { name: "Voir la garde par ville" })).toHaveAttribute("href", "/house-sitting");
    fireEvent.change(select, { target: { value: "savoie" } });
    await waitFor(() => expect(screen.getByTestId("article-department-count").textContent).toContain("20 gardiens inscrits en Savoie"));
    expect(screen.getByRole("link", { name: "Voir la garde en Savoie" })).toHaveAttribute("href", "/departement/savoie");
    expect(screen.getByRole("link", { name: "Publier mon annonce de garde" })).toHaveAttribute("href", "/sits/create");
  });

  it("liste en panne : pas de menu vide, le bloc garde ses liens", async () => {
    state.choicesFail = true;
    show("garde-chien-faire-garder-son-chien");
    await waitFor(() => expect(screen.getByTestId("article-department-count").textContent).toContain("reçoivent votre annonce"));
    expect(screen.queryByLabelText("Votre département")).toBeNull();
  });

  it("effectifs : singulier, île sans limitrophe, aucun gardien", () => {
    expect(departmentCountLine("Cantal", { own: 1, near: 0 })).toEqual({ strong: "1 gardien inscrit dans le Cantal", rest: "." });
    expect(departmentCountLine("Lozère", { own: 0, near: 12 })?.strong).toBe("12 gardiens inscrits à proximité");
    expect(departmentCountLine("Mayotte", { own: 0, near: null })).toBeNull();
  });
});

it("FIN1 : le pied de page réserve la hauteur de la congère", () => {
  const footer = readFileSync(join(process.cwd(), "src/components/layout/PublicFooter.tsx"), "utf8");
  expect(footer).toContain('className="h-[58px] dark:hidden md:h-[88px]"');
  expect(footer).toContain("mt-[58px] md:mt-[88px]");
});
