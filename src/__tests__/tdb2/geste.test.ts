/** Lot TDB2d (26/12/2026) : le geste de la semaine et les points au même endroit, sans promesse fausse. */
import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { gestureProgress, onlyConfirmedMissing, pickWeekGesture } from "@/lib/weekGesture";

const act = (code: string, points: number) => ({ code, points, cap_count: null, cap_period: null, active: true });
const ACTIONS = [act("candidature", 2), act("reponse_72h", 5), act("reponse_tardive", 2), act("premiere_annonce", 40), act("annonce_publiee", 15), act("balade_publiee", 10)];
const grade = (points: number, extra = {}) => ({ level: 1, points, facts: 0, families: 0, published: false, owner_sits: 0, commune: "Annecy", active_weeks: 1, ...extra }) as any;
const q = (code: string, rank: number, points: number, extra = {}) => ({ id: code, code, rank, status: "open", title: code, why: "", points, cta_label: "Voir", cta_href: "/x", context: {}, ...extra }) as any;
const week = (...quests: any[]) => ({ week_start: "2026-12-28", next_week: "2027-01-04", series: 1, quests });

describe("choix du geste", () => {
  it("celui que l'écran propose déjà passe devant, sans seconde porte", () => {
    const g = pickWeekGesture(week(q("identite", 1, 15), q("hiver_postuler", 2, 15)), grade(38), "opening", ACTIONS)!;
    expect(g.quest.code).toBe("hiver_postuler");
    expect(g.same).toBe(true);
    expect(g.gain).toBe(17);
  });
  it("points réunis, un geste confirmé manque : la balade passe devant", () => {
    const w = week(q("poser_question", 1, 10), q("partager_balade", 3, 10));
    expect(onlyConfirmedMissing(grade(64))).toBe(true);
    expect(pickWeekGesture(w, grade(64), "discover", ACTIONS)!.quest.code).toBe("partager_balade");
    expect(pickWeekGesture(w, grade(38), "discover", ACTIONS)!.quest.code).toBe("poser_question");
  });
  it("bonus plus points habituels, délai et première annonce compris", () => {
    const rep = week(q("repondre_candidats", 1, 20));
    expect(pickWeekGesture(rep, grade(38), "candidates", ACTIONS)!.gain).toBe(25);
    expect(pickWeekGesture(rep, grade(38), "candidates", ACTIONS, true)!.gain).toBe(22);
    const pub = week(q("hiver_publier", 1, 30));
    expect(pickWeekGesture(pub, grade(38), "start", ACTIONS)!.gain).toBe(70);
    expect(pickWeekGesture(pub, grade(38, { published: true }), "start", ACTIONS)!.gain).toBe(45);
  });
  it("un geste fait clôt la semaine ; sans geste, rien", () => {
    expect(pickWeekGesture(week(q("postuler", 1, 10, { status: "done" }), q("lancer", 3, 20)), grade(38), "opening", ACTIONS)!.done).toBe(true);
    expect(pickWeekGesture(null, grade(38), "opening", ACTIONS)).toBeNull();
    expect(pickWeekGesture(week(q("x", 1, 10, { cta_href: "/sits/{sit_id}" })), grade(38), "opening", ACTIONS)).toBeNull();
  });
});

describe("phrase de progression", () => {
  const g = (points: number, w: any, mode: any = "opening") => { const x = grade(points); return gestureProgress(x, pickWeekGesture(w, x, mode, ACTIONS)); };
  it("dit ce qui restera, même quand les points y sont", () => {
    expect(g(38, week(q("postuler", 1, 15))).text).toBe("De 38 à 55 points. Il restera un geste confirmé pour devenir Visage connu.");
    expect(g(64, week(q("partager_balade", 1, 10)), "discover").text).toBe("Vous avez les points. C'est le geste qui manque pour devenir Visage connu.");
    expect(g(20, week(q("postuler", 1, 10))).text).toBe("De 20 à 32 points. Visage connu est à 50.");
  });
  it("devient la clé seulement quand toutes les conditions sont là", () => {
    const x = grade(40, { facts: 1 });
    expect(gestureProgress(x, pickWeekGesture(week(q("postuler", 1, 10)), x, "opening", ACTIONS)).text).toBe("De 40 à 52 points : vous devenez Visage connu.");
  });
  it("aucun tiret long", () => expect(g(38, week(q("postuler", 1, 15))).text).not.toMatch(/[—–]/));
});
