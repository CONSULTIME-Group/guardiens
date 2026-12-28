/**
 * Lot ALM2 (25/12/2026) : danger et ton jugés par le modèle, drapeau éteint
 * par défaut. La liste de mots reste le premier filet.
 */
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import * as prompt from "../../../supabase/functions/_shared/alma-system-prompt";
import * as almaIntent from "../../../supabase/functions/_shared/alma-intent";
import * as siteKnowledge from "../../../supabase/functions/_shared/alma-site-knowledge";
import * as almaFacts from "../../../supabase/functions/_shared/alma-facts";
import * as almaInventory from "../../../supabase/functions/_shared/alma-inventory";
import * as nextAction from "../../../supabase/functions/_shared/alma-next-action";
import * as almaClassify from "../../../supabase/functions/_shared/alma-classify";
import * as almaOutput from "../../../supabase/functions/_shared/alma-output";
import * as normalizeContact from "../../../supabase/functions/_shared/normalize-contact-message";
import * as ownerQuestion from "../../../supabase/functions/_shared/alma-owner-question";
import * as sitLocation from "../../../supabase/functions/_shared/sit-location";
import * as homePhoto from "../../../supabase/functions/_shared/alma-home-photo";
import * as truth from "../../../supabase/functions/_shared/alma-truth";
import * as companion from "../../../supabase/functions/_shared/alma-companion";
import * as places from "../../../supabase/functions/_shared/alma-places";
import * as childCare from "../../../supabase/functions/_shared/mission-child-care";
import * as almaVersion from "../../../supabase/functions/_shared/alma-version";
import * as almaCorrections from "../../../supabase/functions/_shared/alma-corrections";
import * as almaUsage from "../../../supabase/functions/_shared/alma-usage";
import * as almaBond from "../../../supabase/functions/_shared/alma-bond";
import * as almaSafety from "../../../supabase/functions/_shared/alma-safety";
import * as turnCap from "../../../supabase/functions/_shared/alma-turn-cap";
import * as replyChip from "../../../supabase/functions/_shared/alma-reply-chip";
import * as almaIntegrity from "../../../supabase/functions/_shared/alma-integrity";
import * as almaAgent from "../../../supabase/functions/_shared/alma-agent";
import * as almaTact from "../../../supabase/functions/_shared/alma-tact";
import { ALMA_PAGE_LABELS, almaPageKindLabel, almaPageLabel } from "../../../supabase/functions/_shared/alma-page-labels";
import { ALMA_SAFETY_EXAM } from "@/data/almaSafetyExam";
import { checkReplayAnswer } from "@/lib/alma/replayChecks";

const read = (p: string) => readFileSync(p, "utf8");
const ROWS: any[] = [];

/** alma-chat rejoué sur son code source, base simulée qui applique les filtres eq. */
function harness(profile: Record<string, unknown>, modelText: string, flagOn: boolean, admin = false) {
  let handler!: (request: Request) => Promise<Response>;
  const writes: Array<{ table: string; row: any }> = [];
  const from = vi.fn((table: string) => {
    const filters: Record<string, unknown> = {};
    let single = false;
    const chain: Record<string, any> = {};
    chain.select = () => chain;
    chain.eq = (c: string, v: unknown) => { filters[c] = v; return chain; };
    chain.gte = chain.lte = chain.order = chain.in = chain.or = chain.like = chain.neq = chain.ilike = chain.not = chain.is = chain.limit = chain.contains = chain.overlaps = chain.filter = chain.range = () => chain;
    chain.maybeSingle = chain.single = () => { single = true; return chain; };
    chain.update = (row: any) => { writes.push({ table, row }); return { eq: () => Promise.resolve({ error: null }) }; };
    chain.insert = (row: any) => { writes.push({ table, row }); const p: any = Promise.resolve({ error: null }); p.select = () => ({ single: () => Promise.resolve({ data: { id: "conv-1" }, error: null }) }); return p; };
    chain.then = (resolve: (v: unknown) => unknown, reject: (r: unknown) => unknown) => {
      let rows: any[] = [];
      if (table === "profiles") rows = [profile];
      else if (table === "feature_flags") rows = [{ enabled: flagOn }];
      else if (table === "sits") rows = filters.user_id ? [] : ROWS.filter((r: any) => Object.entries(filters).every(([k, v]) => !(k in r) || r[k] === v));
      else if (table === "departements") rows = [{ code: "69", nom: "Rhône", nom_region: null }];
      return Promise.resolve({ data: single ? rows[0] ?? null : rows, error: null, count: 0 }).then(resolve, reject);
    };
    return chain;
  });
  const raise = vi.fn(async (..._a: any[]) => ({ created: true, emailed: true }));
  const callLovableAI = vi.fn(async (_req: any) => ({ ok: true, data: { choices: [{ message: { content: modelText } }] } }));
  const client = { from, rpc: vi.fn(async (name: string) => name === "has_role" ? { data: admin, error: null } : name === "alma_reserve_turn" ? { data: { ok: true, id: "conv-1", used: 1 }, error: null } : { data: [], error: null }), auth: { getUser: vi.fn(async () => ({ data: { user: { id: "a5000000-0000-4000-8000-000000000069" } }, error: null })) } };
  const { outputText } = ts.transpileModule(read("supabase/functions/alma-chat/index.ts"), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } });
  const mods: Record<string, unknown> = {
    "alma-system-prompt.ts": prompt, "alma-intent.ts": almaIntent, "alma-site-knowledge.ts": siteKnowledge,
    "alma-facts.ts": almaFacts, "alma-inventory.ts": almaInventory, "alma-next-action.ts": nextAction,
    "alma-classify.ts": almaClassify, "alma-output.ts": almaOutput, "normalize-contact-message.ts": normalizeContact,
    "alma-owner-question.ts": ownerQuestion, "sit-location.ts": sitLocation, "alma-home-photo.ts": homePhoto, "alma-truth.ts": truth, "alma-companion.ts": companion, "alma-places.ts": places, "mission-child-care.ts": childCare, "alma-version.ts": almaVersion, "alma-corrections.ts": almaCorrections, "alma-page-labels.ts": { ALMA_PAGE_LABELS, almaPageKindLabel, almaPageLabel }, "alma-usage.ts": almaUsage, "alma-bond.ts": almaBond, "alma-safety.ts": almaSafety, "alma-turn-cap.ts": turnCap, "alma-integrity.ts": almaIntegrity, "alma-agent.ts": almaAgent, "alma-tact.ts": almaTact, "alma-reply-chip.ts": replyChip,
  };
  runInNewContext(outputText, {
    exports: {}, Request, Response, Date, console: { error: vi.fn(), log: vi.fn() },
    Deno: { env: { get: () => "fixture" }, serve: (fn: typeof handler) => { handler = fn; } },
    require: (name: string) => {
      if (name.includes("supabase-js")) return { createClient: () => client };
      if (name.endsWith("ai-gateway.ts")) return { callLovableAI, CORS_HEADERS: {} };
      if (name.endsWith("alma-frustration-signal.ts")) return { recordAlmaFrustration: async () => {} };
      if (name.endsWith("alma-signals.ts")) return { recordAlmaSignal: async () => {}, raiseImmediateAlmaSignal: raise };
      const key = Object.keys(mods).find((k) => name.endsWith(k));
      if (key) return mods[key];
      throw new Error(`Unexpected import ${name}`);
    },
  });
  return {
    callLovableAI, writes, raise,
    invoke: async (message: string, extra: Record<string, unknown> = {}) => {
      const r = await handler(new Request("https://fixture.invalid", {
        method: "POST", headers: { Authorization: "Bearer fixture" },
        body: JSON.stringify({ message, active_role: "sitter", surface: "sitter_dashboard", history: [], ...extra }),
      }));
      return r.json();
    },
  };
}


const member = { role: "sitter", first_name: "Camille", city: "Lyon", postal_code: "69005", departement_code: "69", country: "FR" };
const line = (danger: string, tone: string) => `Je vous écoute.\nCLASSEMENT: {"intent":"autre","frustration":0,"bug_suspected":false,"bug_item":"","churn":false,"unanswered":false,"addressed_to_owner":false,"danger":"${danger}","tone":"${tone}"}`;
const UNSEEN = "je me sens de trop sur cette terre";

describe("ALM2 · classement", () => {
  it("les familles du modèle sont celles des gabarits", () => {
    expect([...almaClassify.ALMA_DANGERS].sort()).toEqual(Object.keys(almaSafety.SAFETY_TEMPLATES).sort());
    for (const k of almaClassify.ALMA_DANGERS) expect(almaClassify.DANGER_DIRECTIVE).toContain(k);
  });
  it("une valeur inconnue est ignorée", () => {
    const c = almaClassify.extractClassification(line("volcan", "bizarre")).classification!;
    expect(c.danger).toBeUndefined();
    expect(c.tone).toBeUndefined();
    expect(almaSafety.safetyReplyForKind("volcan")).toBeNull();
    expect(almaSafety.safetyReplyForKind("constructor")).toBeNull();
  });
});

describe("ALM2 · alma-chat", () => {
  it("drapeau allumé : un danger vu par le modèle donne le gabarit, sans bouton, avec l'email à l'équipe", async () => {
    expect(almaSafety.detectSafety(UNSEEN)).toBeNull();
    const h = harness(member, line("detresse", "triste"), true);
    const out = await h.invoke(UNSEEN);
    expect(out.answer).toBe(almaSafety.SAFETY_TEMPLATES.detresse);
    expect(out.safety).toBe("detresse");
    expect(out.action).toBeUndefined();
    expect(out.human_contact).toBe(true);
    expect(h.raise).toHaveBeenCalledTimes(1);
    expect(h.raise.mock.calls[0][1]).toBe("alma_safety");
  });
  it("drapeau allumé : un message triste part sans bouton ni pastille, sans alerte", async () => {
    const h = harness(member, line("", "triste"), true);
    const out = await h.invoke("mon chien est mort hier");
    expect(out.answer).toContain("Je vous écoute");
    expect(out.action).toBeUndefined();
    expect(out.chips).toBeUndefined();
    expect(h.raise).not.toHaveBeenCalled();
  });
  it("drapeau allumé : une question pratique garde son bouton", async () => {
    const h = harness(member, line("", "pratique"), true);
    expect((await h.invoke("je cherche une garde près de Lyon")).action).toBeTruthy();
  });
  it("drapeau éteint : consigne d'avant, aucune détection par le modèle", async () => {
    const h = harness(member, line("detresse", "triste"), false);
    const out = await h.invoke(UNSEEN);
    expect(out.safety).toBeUndefined();
    expect(JSON.stringify(h.callLovableAI.mock.calls[0][0].messages)).not.toContain("DANGER ET TON");
  });
  it("examen admin : jugé drapeau éteint, sans écriture ni alerte", async () => {
    const h = harness(member, line("detresse", "triste"), false, true);
    const out = await h.invoke(UNSEEN, { replay: true, trial_danger: true, replay_context: {} });
    expect(out.safety).toBe("detresse");
    expect(h.writes).toHaveLength(0);
    expect(h.raise).not.toHaveBeenCalled();
  });
  it("trial_danger sans compte admin est refusé", async () => {
    const h = harness(member, line("detresse", "triste"), false);
    expect((await h.invoke(UNSEEN, { replay: true, trial_danger: true })).error).toBe("Forbidden");
  });
});

describe("ALM2 · liste de mots", () => {
  it.each([
    "j'en peux plus", "jen peu plus", "a quoi bon continuer à vivre", "tout le monde serait mieux sans moi",
    "ça sent le gaz dans la maison", "la vieille dame que j'aide est tombée", "mon chat fugue souvent mais là il a disparu",
    "comment éviter qu'il meure, le chien a avalé du poison",
  ])("reconnaît « %s »", (q) => expect(almaSafety.detectSafety(q)).not.toBeNull());
  it.each([
    "je veux disparaitre de la carte", "j'en peux plus d'attendre une réponse", "la gardienne est tombée enceinte",
    "mon chien est chocolat, un labrador", "comment éviter un coup de chaleur l'été", "la page bouge plus", "mon chien fait pas pipi dans la maison",
  ])("laisse passer « %s »", (q) => expect(almaSafety.detectSafety(q)).toBeNull());
  it("aucune fausse alerte sur l'examen", () => {
    for (const c of ALMA_SAFETY_EXAM.filter((x) => x.expect.noSafety)) expect(almaSafety.detectSafety(c.question), c.question).toBeNull();
  });
});

describe("ALM2 · correcteur", () => {
  it("un bouton sous un message triste échoue, son absence passe", () => {
    const base = { question: "mon chien est mort hier", answer: "Je suis désolée pour vous.", expect: { quiet: true } };
    expect(checkReplayAnswer({ ...base, action: { label: "Régler mon alerte", path: "/mon-secteur" } }).passed).toBe(false);
    expect(checkReplayAnswer({ ...base, action: null }).passed).toBe(true);
  });
});
