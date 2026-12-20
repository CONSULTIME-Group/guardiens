/**
 * Verrou du lot QDC1 (08/12/2026) : « Questions du coin », quatrième onglet
 * d'Entraide & sorties (maquette Claude Design, GO de Jérémie : maquette avec
 * le signalement, deux quêtes, une question sans réponse reste hors de Google).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EntraideSortiesTabs from "@/components/outings/EntraideSortiesTabs";
import {
  QUESTIONS_COPY,
  askIdentityLine,
  isSearchActive,
  questionDescription,
  questionMeta,
  questionNoindex,
  questionsHubNoindex,
  searchAskTitle,
  searchResultLine,
} from "@/lib/communityQuestions";
import { questHref, questWhy } from "@/lib/keysQuests";
import { legacyAppSource } from "@/test/legacyAppSource";

const read = (p: string) => readFileSync(p, "utf8");
const SQL = read("drizzle/migrations/0210_qdc1_questions_du_coin.sql");

describe("QDC1, règles de la page", () => {
  it("repères d'une question : ville, sujet, réponses", () => {
    expect(questionMeta({ city: "Annecy", answers_count: 2 }, "Garde de maison")).toBe("Annecy · Garde de maison · 2 réponses");
    expect(questionMeta({ city: "Grenoble", answers_count: 1 }, "Jardin")).toBe("Grenoble · Jardin · 1 réponse");
    expect(questionMeta({ city: null, answers_count: 0 }, "Animaux")).toBe("Animaux · Soyez la première personne à répondre");
  });

  it("la feuille dit ce qui s'affiche avec la question", () => {
    expect(askIdentityLine("Caluire")).toBe("Votre prénom et votre ville (Caluire) s'affichent avec la question. Vous êtes prévenu à chaque réponse.");
    expect(askIdentityLine(null)).toContain("Votre prénom s'affiche avec la question.");
  });

  it("recherche : deux signes au moins, ligne de résultat et proposition de poser", () => {
    expect(isSearchActive("p")).toBe(false);
    expect(isSearchActive(" po ")).toBe(true);
    expect(searchResultLine(1, "potager")).toBe("1 question parle de « potager »");
    expect(searchResultLine(3, "chat ")).toBe("3 questions parlent de « chat »");
    expect(searchResultLine(0, "potager")).toBe("« potager » : la première question peut venir de vous");
    expect(searchAskTitle("potager")).toBe("Une autre question sur « potager » ?");
  });

  it("une question sans réponse visible reste hors de Google, la page aussi sous 10 questions répondues", () => {
    expect(questionNoindex(0)).toBe(true);
    expect(questionNoindex(1)).toBe(false);
    const nine = Array.from({ length: 9 }, () => ({ answers_count: 1 }));
    expect(questionsHubNoindex([...nine, { answers_count: 0 }])).toBe(true);
    expect(questionsHubNoindex([...nine, { answers_count: 2 }])).toBe(false);
  });

  it("description : les précisions, sinon le titre", () => {
    expect(questionDescription({ title: "Qui garde un lapin ?", body: "" })).toBe("Qui garde un lapin ?");
    expect(questionDescription({ title: "T", body: "x".repeat(300) })).toHaveLength(160);
  });

  it("textes : sans tiret long, sans voisin, sans garde d'enfants", () => {
    const files = [
      "src/lib/communityQuestions.ts",
      "src/pages/QuestionsHub.tsx",
      "src/components/community/AskQuestionSheet.tsx",
      "src/components/community/QuestionAccordionItem.tsx",
      "src/components/community/ReportButton.tsx",
    ];
    for (const f of files) {
      const src = read(f);
      expect(src, f).not.toMatch(/[—–]/);
      expect(src, f).not.toMatch(/voisin/i);
      expect(src, f).not.toMatch(/garde d'enfant/i);
    }
    expect(JSON.stringify(QUESTIONS_COPY)).not.toMatch(/\bne\b|n'(est|a|ont)\b|\bpas\b/);
  });
});

describe("QDC1, place dans le site", () => {
  it("/questions est la page, /questions/nouvelle ouvre la feuille avec ses paramètres", () => {
    const app = legacyAppSource();
    expect(app).toContain('<Route path="/questions" element={<PublicShellRoute><QuestionsHub /></PublicShellRoute>} />');
    expect(app).toContain('<Route path="/questions/nouvelle" element={<RedirectAskQuestion />} />');
    expect(app).toContain('params.set("poser", "1");');
    expect(app).not.toContain("QuestionCreate");
  });

  it("quatre onglets, « Questions » en dernier", () => {
    render(<MemoryRouter><EntraideSortiesTabs active="questions" /></MemoryRouter>);
    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual(["Entraide", "Sorties", "Chantiers", "Questions"]);
    expect(links[3].getAttribute("href")).toBe("/questions");
    expect(links[3].getAttribute("aria-current")).toBe("page");
    expect(read("src/components/outings/EntraideSortiesTabs.tsx")).toContain("grid-cols-4");
  });

  it("la page pose l'enveloppe commune, la recherche, la feuille et ?ouvrir=", () => {
    const page = read("src/pages/QuestionsHub.tsx");
    expect(page).toContain("<div className={HUB_TABS}><EntraideSortiesTabs active=\"questions\" /></div>");
    expect(page).toContain('"search_community_questions"');
    expect(page).toContain('params.get("poser") !== "1"');
    expect(page).toContain('params.get("ouvrir")');
    expect(page).toContain("noindex={loading || noindex}");
    expect(page).toContain("<AskQuestionSheet");
  });

  it("la fiche d'une question : hors de Google sans réponse, QAPage seulement avec réponse, fil d'Ariane", () => {
    const page = read("src/pages/QuestionDetail.tsx");
    expect(page).toContain("noindex={questionNoindex(answers.length)}");
    expect(page).toContain("{answers.length > 0 && (\n        <Head>");
    expect(page).toContain('{ label: "Questions", href: QUESTIONS_PATH }');
    expect(page).toContain("description={questionDescription(question)}");
    expect(page).toContain('<ReportButton itemType="question"');
  });

  it("signalement sur chaque question et chaque réponse, rien sur son propre contenu", () => {
    const item = read("src/components/community/QuestionAccordionItem.tsx");
    expect(item).toContain('<ReportButton itemType="question"');
    expect(item).toContain('<ReportButton itemType="answer"');
    const btn = read("src/components/community/ReportButton.tsx");
    expect(btn).toContain("if (!user || user.id === authorId) return null;");
    expect(btn).toContain('(supabase.rpc as any)("report_community_item"');
  });

  it("la feuille écrit une question sans ville saisie (remplie en base) et un texte vide accepté", () => {
    const sheet = read("src/components/community/AskQuestionSheet.tsx");
    expect(sheet).toContain("insert({ author_id: user.id, category, title: title.trim().slice(0, QUESTION_TITLE_MAX), body: body.trim() })");
    expect(sheet).not.toContain("city:");
  });

  it("le formulaire de besoin propose la question simple", () => {
    expect(read("src/pages/CreateSmallMission.tsx")).toContain('<Link to="/questions?poser=1"');
  });

  it("cinq événements déclarés", () => {
    const analytics = read("src/lib/analytics.ts");
    for (const e of ["question_posted", "answer_posted", "questions_search", "question_expanded", "community_report"]) {
      expect(analytics, e).toContain(`| "${e}"`);
    }
  });
});

describe("QDC1, migration 0210", () => {
  it("texte de la question facultatif, lieu rempli depuis le profil avant l'arrondi", () => {
    expect(SQL).toContain("char_length(body) <= 4000");
    expect(SQL).toContain("trg_community_questions_aa_fill_place");
    expect(SQL).toContain("BEFORE INSERT");
  });

  it("signalement : une ligne par membre, refus de son propre contenu, compte recalculé", () => {
    expect(SQL).toContain("CREATE TABLE IF NOT EXISTS public.community_reports");
    expect(SQL).toContain("own_item");
    expect(SQL).toContain("ON CONFLICT");
    expect(SQL).toContain("reports_count");
    expect(SQL).toMatch(/GRANT EXECUTE ON FUNCTION public\.report_community_item\([^)]*\) TO authenticated;/);
  });

  it("recherche aux droits du lecteur, ouverte aux visiteurs", () => {
    expect(SQL).toMatch(/search_community_questions[\s\S]*SECURITY INVOKER/);
    expect(SQL).toContain("GRANT EXECUTE ON FUNCTION public.search_community_questions(text, integer) TO anon, authenticated;");
  });

  it("deux quêtes de 10 points, liens remplis par le contexte", () => {
    expect(SQL).toContain("('repondre_question', 'questions', 'all'");
    expect(SQL).toContain("('poser_question', 'questions', 'all'");
    expect(questHref({ cta_href: "/questions?ouvrir={question_id}", context: { question_id: "abc" } })).toBe("/questions?ouvrir=abc");
    expect(questHref({ cta_href: "/questions?ouvrir={question_id}", context: {} })).toBeNull();
    expect(questWhy({ code: "repondre_question", why: "x", context: { title: "Qui garde un lapin ?", city: "Grenoble" } }))
      .toBe("« Qui garde un lapin ? », une question posée à Grenoble.");
  });

  it("aucun DELETE ni UPDATE sans WHERE", () => {
    for (const m of SQL.matchAll(/\b(DELETE FROM|UPDATE)\s+[a-z_.]+[^;]*;/gi)) {
      expect(m[0], m[0]).toMatch(/\bWHERE\b/i);
    }
  });
});
