/**
 * Lot ENQ1 (22/12/2026) : « La grande enquête des premiers membres ».
 * Verrouille les questions par rôle, le compteur, les textes, la clôture et
 * les règles d'écriture de la migration.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ON_THE_ROAD,
  OTHER_CHOICE,
  SURVEY_CLOSES_AT,
  SURVEY_COPY,
  firstUnanswered,
  siteAgeLabel,
  surveyIsOpen,
  surveyQuestions,
  surveyRoute,
  surveySide,
  themeLine,
  welcomeChip,
  welcomeLead,
  welcomeTitle,
} from "@/lib/memberSurvey";

const root = resolve(__dirname, "../../..");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");

describe("ENQ1, questions par rôle", () => {
  it("pose sept questions, dans l'ordre du cadrage", () => {
    expect(surveyQuestions("owner").map((q) => q.code)).toEqual([
      "motif", "rythme_proprio", "frein_proprio", "rassure", "garder_ailleurs", "echange", "service_2027",
    ]);
    expect(surveyQuestions("sitter").map((q) => q.code)).toEqual([
      "motif", "rythme_gardien", "frein_gardien", "rassure", "pret_logement", "echange", "service_2027",
    ]);
  });

  it("donne les versions propriétaire à un double rôle", () => {
    expect(surveySide("both")).toBe("proprio");
    expect(surveyQuestions("both").map((q) => q.code)).toEqual(surveyQuestions("owner").map((q) => q.code));
  });

  it("saute l'échange et compte six questions pour un gardien sur la route", () => {
    const list = surveyQuestions("sitter", { pret_logement: { choice: ON_THE_ROAD } });
    expect(list).toHaveLength(6);
    expect(list.map((q) => q.code)).not.toContain("echange");
    expect(SURVEY_COPY.boxLine(6)).toMatch(/^Six questions/);
    expect(SURVEY_COPY.boxLine(7)).toMatch(/^Sept questions/);
  });

  it("garde des codes écrivables en base et uniques par question", () => {
    for (const role of ["owner", "sitter"] as const) {
      for (const q of surveyQuestions(role)) {
        expect(q.code).toMatch(/^[a-z0-9_]{1,40}$/);
        const codes = q.choices.map((c) => c.code);
        expect(new Set(codes).size).toBe(codes.length);
        expect(codes).not.toContain(OTHER_CHOICE);
        for (const c of codes) expect(c).toMatch(/^[a-z0-9_]{1,60}$/);
        expect(q.choices.length).toBeGreaterThanOrEqual(4);
        expect(q.choices.length).toBeLessThanOrEqual(5);
      }
    }
  });

  it("laisse une sortie à celui que rien ne retient", () => {
    const owner = surveyQuestions("owner").find((q) => q.code === "frein_proprio")!;
    const sitter = surveyQuestions("sitter").find((q) => q.code === "frein_gardien")!;
    expect(owner.choices.map((c) => c.code)).toContain("rien");
    expect(sitter.choices.map((c) => c.code)).toContain("rien");
  });

  it("ne propose au laboratoire que des services à créer", () => {
    const labels = surveyQuestions("owner").find((q) => q.code === "service_2027")!.choices.map((c) => c.label).join(" ");
    expect(labels).not.toMatch(/sorties|coups de main|gardien de secours/i);
  });

  it("reprend à la première question sans réponse", () => {
    const list = surveyQuestions("owner");
    expect(firstUnanswered(list, {})).toBe(0);
    expect(firstUnanswered(list, { motif: { choice: "voyager" }, rythme_proprio: { choice: "une_deux" } })).toBe(2);
  });
});

describe("ENQ1, textes", () => {
  it("compte l'âge du site depuis le 13 mai 2026", () => {
    expect(siteAgeLabel(new Date("2026-12-22T10:00:00Z"))).toBe("sept mois");
    expect(siteAgeLabel(new Date("2027-01-05T10:00:00Z"))).toBe("sept mois");
    expect(siteAgeLabel(new Date("2027-01-13T10:00:00Z"))).toBe("huit mois");
  });

  it("écrit l'accueil avec le prénom, le rang et le nombre de membres", () => {
    const noel = Date.parse("2026-12-22T10:00:00Z");
    const voeux = Date.parse("2026-12-27T10:00:00Z");
    expect(welcomeTitle("Christine", noel)).toBe("Christine, pour Noël, on a un cadeau à vous demander.");
    expect(welcomeTitle("Christine", voeux)).toBe("Christine, un vœu pour Guardiens en 2027 ?");
    expect(welcomeChip("Christine", 37, 2102).replace(/\s/g, " ")).toBe("Christine · membre n° 37 sur 2 102");
    const [a, b] = welcomeLead(2102, new Date("2026-12-22T10:00:00Z"));
    expect(a.replace(/\s/g, " ")).toContain("Guardiens a sept mois et vous êtes déjà 2 102.");
    expect(b).toContain("année laboratoire");
    expect(SURVEY_COPY.boxLine(7)).toContain("Guardiens reste gratuit");
    expect(themeLine("Marc", "côté maison")).toBe("Marc, côté maison");
  });

  it("n'écrit ni tiret long ni mot proscrit", () => {
    const text = read("src/lib/memberSurvey.ts").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(text).not.toMatch(/[\u2013\u2014]/);
    expect(text).not.toMatch(/voisin/i);
  });
});

describe("ENQ1, ouverture", () => {
  it("ferme le 10 janvier 2027 au soir, heure de Paris", () => {
    expect(surveyIsOpen(Date.parse("2027-01-10T22:59:00Z"))).toBe(true);
    expect(surveyIsOpen(SURVEY_CLOSES_AT)).toBe(false);
  });

  it("s'ouvre partout pour un membre, sauf sur les pages calmes (lot ENQ1c)", () => {
    for (const p of ["/", "/dashboard", "/search", "/mes-candidatures", "/annonces", "/annonces/garde-a-frejus-854c5b", "/sits", "/sits/854c5b04", "/profile", "/settings", "/recompenses", "/gardiens/abc", "/petites-missions", "/sorties", "/guides/lyon"]) {
      expect(surveyRoute(p), p).toBe(true);
    }
    for (const p of ["/messages", "/messages/1", "/appel/1", "/review/1", "/candidatures/1", "/propositions/1", "/sits/create", "/sits/1/edit", "/sits/1/raconter", "/petites-missions/creer", "/sorties/proposer", "/questions/nouvelle", "/projets/publier", "/publier", "/bienvenue", "/arrivee/depart", "/login", "/acces", "/unsubscribe", "/admin", "/admin/listings"]) {
      expect(surveyRoute(p), p).toBe(false);
    }
    expect(surveyRoute("/annonces/x", "?postuler=1")).toBe(false);
    expect(surveyRoute("/recompenses", "?visite=1")).toBe(false);
    expect(surveyRoute("/annonces/x", "?utm_source=email")).toBe(true);
  });

  it("est montée à la racine, une seule fois, et fait attendre les autres fenêtres", () => {
    const layout = read("src/components/layout/AppLayout.tsx");
    expect(read("src/routes/__root.tsx")).toContain("<MemberSurveyMount />");
    expect(layout).not.toContain("<MemberSurvey");
    expect(layout).toContain("const { active: surveyActive } = useSurveyGate();");
    expect(layout).toContain("<GoogleReviewPopup paused={!!showOnboarding || surveyActive || almaOpen} />");
    expect(layout).toContain("<KeysWelcome paused={!!showOnboarding || surveyActive || almaOpen} />");
  });

  it("efface le bandeau cookies pendant l'enquête, sans décider à la place du membre (lot ENQ1c)", () => {
    expect(read("src/styles.css")).toContain('body:has([data-testid="member-survey"]) [data-testid^="cookie-banner"]');
    expect(read("src/components/survey/MemberSurvey.tsx")).not.toMatch(/setStoredConsent/);
  });

  it("range l'invitation Google du site quand le membre ouvre l'avis depuis l'enquête", () => {
    const view = read("src/components/survey/MemberSurvey.tsx");
    expect(view).toContain('.from("google_review_prompts" as never)');
    expect(view).toContain("window.open(TRUSTPILOT_REVIEW_URL");
    expect(view).not.toMatch(/openGoogleReview|avis Google/);
    expect(read("src/lib/memberSurvey.ts")).toContain('reviewCta: "Laisser un avis Trustpilot"');
  });
});

describe("ENQ1, migration", () => {
  const sql = read("drizzle/migrations/0241_enq1_enquete_premiers_membres.sql");

  it("ferme toute écriture directe et réserve la lecture au membre et aux admins", () => {
    expect(sql).toContain("REVOKE ALL ON TABLE public.member_survey_answers FROM PUBLIC, anon, authenticated;");
    expect(sql).toContain("GRANT SELECT ON TABLE public.member_survey_answers TO authenticated;");
    expect(sql).not.toMatch(/GRANT (INSERT|UPDATE|DELETE|ALL)[^;]*TO authenticated/);
    expect(sql).toContain("auth.uid() = user_id OR public.has_role(auth.uid(), 'admin')");
  });

  it("refuse une réponse après la clôture, à la même borne que le site", () => {
    expect(sql).toContain("timestamptz '2027-01-11 00:00:00 Europe/Paris'");
    expect(sql).toContain("RAISE EXCEPTION 'SURVEY_CLOSED'");
    expect(new Date(SURVEY_CLOSES_AT).toISOString()).toBe("2027-01-10T23:00:00.000Z");
  });

  it("a son contrat de production", () => {
    const contracts = JSON.parse(read("scripts/db/production-contracts.json")).contracts as Array<{ migration: string }>;
    expect(contracts.some((c) => c.migration === "0241_enq1_enquete_premiers_membres.sql")).toBe(true);
  });

  it("compte les membres comme l'accueil du site (lot ENQ1b)", () => {
    const fix = read("drizzle/migrations/0242_enq1b_nombre_de_membres.sql");
    expect(fix).toContain("p.account_status IS NULL OR p.account_status::text <> 'deleted'");
    const contracts = JSON.parse(read("scripts/db/production-contracts.json")).contracts as Array<{ migration: string }>;
    expect(contracts.some((c) => c.migration === "0242_enq1b_nombre_de_membres.sql")).toBe(true);
  });
});
