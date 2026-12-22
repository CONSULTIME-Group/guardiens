/**
 * Lot ENQ4 (22/12/2026) : formulaire public de l'enquête (/enquete) et lecture
 * des réponses pour l'admin (/admin/enquete). Chaîne SQL : npm run test:sql:enq4.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { surveyQuestions } from "@/lib/memberSurvey";
import { NO_OTHER, PUBLIC_COPY, PUBLIC_PRICE_QUESTION, publicLead, publicQuestions, publicRole, publicSource, publicTitle, roundedMembers } from "@/lib/publicSurvey";
import {
  MIN_READ, compareSources, completedRows, crossBehaviourExchange, crossMotifService, decisions, filterRows, kpis, normalizeRows,
  offerCards, perDay, questionCatalog, questionStat, readingSentences, toCsv, type SurveyPayload,
} from "@/lib/admin/surveyAnalysis";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const a = (choice: string, other: string | null = null) => ({ choice, other });

describe("ENQ4, parcours public", () => {
  it("ouvre par deux questions, puis suit la situation choisie", () => {
    expect(publicQuestions({}).slice(0, 2).map((q) => q.code)).toEqual(["rapport", "situation"]);
    expect(publicQuestions({ situation: a("garde") }).map((q) => q.code)).toEqual(["rapport", "situation", ...surveyQuestions("sitter").map((q) => q.code)]);
    expect(publicQuestions({ situation: a("deux") }).map((q) => q.code)).toContain("frein_proprio");
    expect(publicRole({ situation: a("pars") })).toBe("owner");
    expect(publicRole({})).toBeNull();
  });

  it("retire la question de l'échange pour qui vit sur la route, comme chez les membres", () => {
    const list = publicQuestions({ situation: a("garde"), pret_logement: a("sur_la_route") }).map((q) => q.code);
    expect(list).not.toContain("echange");
  });

  it("garde la question sur le prix éteinte tant que Jérémie n'a pas tranché", () => {
    expect(PUBLIC_PRICE_QUESTION).toBe(false);
    expect(publicQuestions({ situation: a("pars") }).map((q) => q.code)).not.toContain("formule");
    expect(publicQuestions({ situation: a("pars") }, true).at(-1)?.code).toBe("formule");
  });

  it("les deux questions d'ouverture se répondent parmi les choix proposés", () => {
    expect([...NO_OTHER]).toEqual(["rapport", "situation"]);
  });

  it("chaque code de question du parcours est accepté par la base", () => {
    const sql = read("drizzle/migrations/0248_enq4_enquete_publique_et_resultats.sql");
    const codes = new Set([...publicQuestions({ situation: a("pars") }, true), ...publicQuestions({ situation: a("garde") }, true)].map((q) => q.code));
    for (const code of codes) expect(sql, code).toContain(`'${code}'`);
  });

  it("lit la source du partage dans l'adresse, nettoyée", () => {
    expect(publicSource("?utm_source=Facebook")).toBe("facebook");
    expect(publicSource("?utm_source=groupe%20lyon!")).toBe("groupe_lyon");
    expect(publicSource("")).toBe("direct");
  });

  it("présente Guardiens à un inconnu avec un nombre de membres arrondi à la centaine inférieure", () => {
    expect(roundedMembers(2103)).toBe("2\u00A0100");
    expect(publicLead(2103, new Date("2026-12-22T12:00:00Z"))).toContain("Le site a sept mois et réunit déjà plus de 2\u00A0100 membres.");
    expect(publicLead(0, new Date("2026-12-22T12:00:00Z"))).toContain("grandit vite");
    expect(publicTitle(Date.parse("2026-12-22T12:00:00Z"))).toContain("Noël");
    expect(publicTitle(Date.parse("2026-12-27T12:00:00Z"))).toContain("vœu");
  });

  it("écrit ses textes sans tiret long et dit simplement que Guardiens est gratuit", () => {
    const all = [...Object.values(PUBLIC_COPY).filter((v): v is string => typeof v === "string"), ...publicQuestions({ situation: a("pars") }, true).flatMap((q) => [q.title, q.note, ...q.choices.map((c) => c.label)])].join(" ");
    expect(all).not.toMatch(/[—–]/);
    expect(PUBLIC_COPY.boxLine).toContain("Guardiens est gratuit");
  });

  it("la page reste hors de l'index, avec une image de partage lisible par Facebook", () => {
    const page = read("src/pages/PublicSurveyPage.tsx");
    expect(page).toContain("noindex");
    expect(page).toContain("/enquete/noel-partage.jpg");
    expect(page).toContain('<Navigate to="/dashboard" replace />');
    expect(read("src/routes/enquete/index.tsx")).toContain('createFileRoute("/enquete/")');
  });
});

const payload = (): SurveyPayload => {
  const members = [] as NonNullable<SurveyPayload["members"]>;
  const push = (i: number, role: string, answers: Record<string, { choice: string; other: string | null }>, extra: Partial<NonNullable<SurveyPayload["members"]>[number]> = {}) =>
    members.push({ id: `m${i}`, role, team: false, started_at: "2026-12-22T10:00:00Z", completed_at: `2026-12-${i % 2 ? "22" : "24"}T10:00:00Z`, word: null, has_published: false, has_sat: false, answers, ...extra });
  for (let i = 0; i < 40; i++) push(i, "sitter", { motif: a("voyager"), service_2027: a(i < 30 ? "echange" : "assurance"), echange: a(i < 10 ? "tout_de_suite" : "apres_connaissance"), pret_logement: a(i < 25 ? "oui_choisi" : "ferme"), frein_gardien: a(i < 20 ? "loin" : "dates") }, { has_sat: i < 32 });
  for (let i = 40; i < 72; i++) push(i, i === 71 ? "both" : "owner", { motif: a("garde_maison"), service_2027: a(i < 60 ? "assurance" : "visites"), echange: a("garde_simple"), frein_proprio: a(i < 60 ? "inconnu" : "autre", i < 60 ? null : "Mes plantes"), garder_ailleurs: a("oui") }, { has_published: true });
  members.push({ id: "team", role: "sitter", team: true, started_at: "2026-12-22T09:00:00Z", completed_at: "2026-12-22T09:05:00Z", word: "recette", has_published: false, has_sat: false, answers: { service_2027: a("maison_libre") } });
  members.push({ id: "open", role: "owner", team: false, started_at: "2026-12-23T09:00:00Z", completed_at: null, word: null, has_published: false, has_sat: false, answers: { motif: a("voyager") } });
  const visitors = Array.from({ length: 35 }, (_, i) => ({ id: `p${i}`, source: "facebook", started_at: "2026-12-23T10:00:00Z", completed_at: "2026-12-23T10:02:00Z", word: i === 0 ? "Belle idée ; à suivre" : null, answers: { situation: a(i < 20 ? "garde" : "pars"), service_2027: a(i < 25 ? "assurance" : "echange") } }));
  return { members, public: visitors, invited: 1437 };
};

describe("ENQ4, lecture des réponses", () => {
  const all = normalizeRows(payload());
  const members = completedRows(filterRows(all, { source: "membres", segment: "tous", withoutTeam: true }));
  const visitors = completedRows(filterRows(all, { source: "public", segment: "tous", withoutTeam: true }));

  it("écarte l'équipe par défaut et range un double rôle côté propriétaire", () => {
    expect(members).toHaveLength(72);
    expect(completedRows(filterRows(all, { source: "membres", segment: "tous", withoutTeam: false }))).toHaveLength(73);
    expect(filterRows(all, { source: "membres", segment: "proprio", withoutTeam: true }).filter((r) => r.completedAt)).toHaveLength(32);
    expect(visitors.filter((r) => r.side === "gardien")).toHaveLength(20);
  });

  it("compte les réponses complètes, les parcours ouverts et le chemin vers 150", () => {
    const k = kpis(filterRows(all, { source: "membres", segment: "tous", withoutTeam: true }), 1437);
    expect([k.completed, k.unfinished, k.owners, k.sitters, k.missing, k.readable]).toEqual([72, 1, 32, 40, 78, true]);
  });

  it("range les réponses par jour de Paris, jours creux compris", () => {
    expect(perDay(members)).toEqual([{ day: "2026-12-22", n: 36 }, { day: "2026-12-23", n: 0 }, { day: "2026-12-24", n: 36 }]);
  });

  it("le catalogue porte chaque question une fois, avec son public", () => {
    const cat = questionCatalog();
    expect(cat.map((q) => q.code)).toEqual(["motif", "rythme_proprio", "rythme_gardien", "frein_proprio", "frein_gardien", "rassure", "garder_ailleurs", "pret_logement", "echange", "service_2027"]);
    expect(cat.find((q) => q.code === "frein_gardien")?.who).toBe("gardien");
    expect(cat.find((q) => q.code === "rassure")?.who).toBe("tous");
  });

  it("classe les réponses, met « Autre réponse » en dernier et rend ses textes", () => {
    const stat = questionStat(members, questionCatalog().find((q) => q.code === "frein_proprio")!);
    expect(stat.total).toBe(32);
    expect(stat.rows[0]).toMatchObject({ code: "inconnu", n: 20, pct: 63, top: true });
    expect(stat.rows.at(-1)).toMatchObject({ code: "autre", n: 12, other: true });
    expect(stat.others).toHaveLength(12);
  });

  it(`sous ${MIN_READ} réponses, compte sans pourcentage et fait attendre les décisions`, () => {
    const few = members.slice(0, 5);
    expect(questionStat(few, questionCatalog()[0]).showPct).toBe(false);
    expect(decisions(few).every((d) => !d.ready && d.head === `Lecture à ${MIN_READ} réponses`)).toBe(true);
    expect(readingSentences(few, [])).toEqual([]);
  });

  it("éclaire les trois décisions avec leurs chiffres", () => {
    const [echange, libre, frein] = decisions(members);
    expect(echange.head).toBe("56 % sont tentés");
    expect(echange.body).toContain("40 répondants sur 72, dont 10 « tout de suite »");
    expect(libre.head).toBe("63 % des gardiens prêteraient leur logement");
    expect(frein.body).toContain("Propriétaires : laisser entrer quelqu'un que je connais peu (63 %)");
  });

  it("classe les quatre offres par demande et projette sur les membres invités", () => {
    const cards = offerCards(members, 1437);
    expect(cards.map((c) => [c.code, c.pct])).toEqual([["echange", 42], ["assurance", 42], ["visites", 17], ["maison_libre", 0]]);
    const echange = cards.find((c) => c.code === "echange")!;
    expect(echange.lines.find((l) => l.k === "QUI")?.v).toBe("Venus pour voyager : 75 % d'entre eux la choisissent.");
    expect(echange.lines.find((l) => l.k === "OFFRE EN FACE")?.v).toContain("25 gardiens sur 40 prêteraient leur logement");
    expect(echange.lines.find((l) => l.k === "TAILLE")?.v).toContain("600 membres sur les 1");
    expect(echange.lines.some((l) => l.k === "FORMULE PRÉFÉRÉE")).toBe(false);
  });

  it("croise le service avec la raison de l'inscription et marque les lignes trop minces", () => {
    const t = crossMotifService(members);
    const voyager = t.rows.find((r) => r.label === "Voyager")!;
    expect([voyager.n, voyager.thin, voyager.cells[0]]).toEqual([40, false, { pct: 75, top: true }]);
    expect(t.rows.find((r) => r.label === "Coup de main")).toMatchObject({ n: 0, thin: true });
  });

  it("croise l'envie d'échange avec ce que le membre a déjà fait, membres seulement", () => {
    const t = crossBehaviourExchange([...members, ...visitors]);
    expect(t.rows.map((r) => [r.label, r.n])).toEqual([["A publié une annonce", 32], ["Propriétaire sans annonce", 0], ["A déjà gardé", 32], ["Gardien sans garde", 8]]);
  });

  it("compare membres et public, et le dit en phrases", () => {
    const cmp = compareSources(members, visitors);
    expect(cmp.ready).toBe(true);
    expect(cmp.rows.find((r) => r.name === "Assurance")).toMatchObject({ members: 42, visitors: 71, gap: "29 points de plus dans le public" });
    expect(readingSentences(members, visitors)).toHaveLength(3);
  });

  it("exporte une ligne par répondant, sans identifiant complet, textes protégés", () => {
    const csv = toCsv(filterRows(all, { source: "tous", segment: "tous", withoutTeam: true }));
    const lines = csv.replace("\uFEFF", "").split("\r\n");
    expect(lines).toHaveLength(1 + 73 + 35);
    expect(lines[0].split(";").slice(0, 4)).toEqual(["repondant", "origine", "source", "role"]);
    expect(csv).toContain('"Belle idée ; à suivre"');
    expect(csv).toContain("Autre : Mes plantes");
  });
});

describe("ENQ4, branchements", () => {
  it("la page admin lit admin_survey_rows et a son entrée de menu", () => {
    expect(read("src/pages/admin/AdminSurvey.tsx")).toContain('supabase.rpc("admin_survey_rows" as never');
    expect(read("src/components/admin/AdminSidebar.tsx")).toContain('to: "/admin/enquete"');
    expect(read("src/routes/_admin/admin/enquete/index.tsx")).toContain('createFileRoute("/_admin/admin/enquete/")');
  });

  it("la migration ferme les tables et a son contrat de production", () => {
    const sql = read("drizzle/migrations/0248_enq4_enquete_publique_et_resultats.sql");
    expect(sql).toContain("REVOKE ALL ON TABLE public.public_survey_answers FROM PUBLIC, anon, authenticated;");
    expect(sql).not.toMatch(/GRANT (SELECT|INSERT|UPDATE|DELETE|ALL)[^;]*TO (anon|authenticated)/);
    expect(sql).toContain("RAISE EXCEPTION 'ADMIN_ONLY'");
    const contracts = JSON.parse(read("scripts/db/production-contracts.json")).contracts as Array<{ migration: string }>;
    expect(contracts.some((c) => c.migration === "0248_enq4_enquete_publique_et_resultats.sql")).toBe(true);
  });
});
