/** Lot ALM6 (25/12/2026) : Alma cherche et prépare, avec une liste fermée d'outils. */
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  AGENT_ACTIVITIES, agentTools, agentWorthRunning, departementsNamed, executeTool, normalizePlace, runAlmaAgent, withAskedGesture, emptyOutcome,
  type AgentContext, type AgentReaders, type AgentSit,
} from "../../../supabase/functions/_shared/alma-agent";
import { OUTING_ACTIVITIES_BY_CATEGORY, OUTING_CATEGORIES, type OutingCategory } from "@/lib/outings";
import { readOutingPrefill, withOutingChoice } from "@/lib/outingPrefill";
import { readAlmaResults, readAlmaTasks } from "@/lib/alma/agentWork";
import { ALMA_AGENT_EXAM } from "@/data/almaAgentExam";
import { checkAgentAnswer } from "@/lib/alma/agentExam";
import { harness, member } from "./harness";

const TODAY = "2026-12-25";
const DEPS = [
  { code: "33", nom: "Gironde", nom_region: "Nouvelle-Aquitaine" },
  { code: "64", nom: "Pyrénées-Atlantiques", nom_region: "Nouvelle-Aquitaine" },
  { code: "22", nom: "Côtes-d'Armor", nom_region: "Bretagne" },
];
const sit = (o: Partial<AgentSit>): AgentSit => ({ id: "s", slug: null, title: "Maison", city: "Bègles", country: "FR", departement_code: "33", start_date: "2027-02-05", end_date: "2027-02-12", species: ["chat"], distance_km: 500, ...o });
const SITS = [
  sit({ id: "s1", title: "Deux chats à Bègles" }),
  sit({ id: "s2", title: "Un chien à Bidart", city: "BIDART", departement_code: "64", species: ["dog"], distance_km: 60, start_date: "2027-03-01", end_date: "2027-03-08" }),
  sit({ id: "s3", title: "Chez Paul", city: "Pabu", departement_code: "22", distance_km: null }),
];
const read = (o: Partial<AgentReaders> = {}): AgentReaders => ({
  sits: async () => SITS,
  moments: async () => [{ kind: "sortie", title: "Belote à quatre", city: "Bègles", postal_code: "33130", when: "2027-01-09T13:00:00Z", path: "/sorties/belote" }],
  threads: async () => [{ id: "c1", first_name: "Aïcha", last_message_at: "2026-12-20T10:00:00Z" }],
  ...o,
});
const ctx = (o: Partial<AgentContext> = {}): AgentContext => ({ today: TODAY, activeRole: "sitter", accountRole: "both", city: "Lyon", departement: "69", departements: DEPS, ownSits: [], completion: 90, openInvitationSitId: null, ...o });
const run = (name: string, args: Record<string, unknown>, c = ctx(), r = read()) => executeTool(name, args, c, r);
const names = (c: AgentContext) => agentTools(c).map((t) => t.function.name);

describe("ALM6 : liste fermée d'outils", () => {
  it("aucun outil n'écrit, n'envoie ni ne publie", () => {
    const src = readFileSync("supabase/functions/_shared/alma-agent.ts", "utf8");
    expect(src).not.toMatch(/\.(?:insert|update|upsert|delete|rpc|invoke)\(/);
    expect(src).not.toMatch(/from\("messages"\)/);
  });
  it("chaque espace a les siens, un geste hors contexte est absent et refusé", async () => {
    expect(names(ctx({ activeRole: "owner" }))).not.toContain("chercher_gardes");
    expect(names(ctx())).not.toContain("retirer_annonce");
    expect(names(ctx())).not.toContain("repondre_invitation");
    expect(names(ctx({ ownSits: [{ id: "a", title: "x" }] }))).toContain("retirer_annonce");
    expect((await run("retirer_annonce", {})).task).toBeUndefined();
    expect((await run("supprimer_compte", {})).task).toBeUndefined();
  });
  it("les activités existent toutes dans le formulaire des sorties", () => {
    for (const a of Object.values(AGENT_ACTIVITIES)) {
      expect(OUTING_CATEGORIES.some((c) => c.value === a.category)).toBe(true);
      if (a.activity) expect(OUTING_ACTIVITIES_BY_CATEGORY[a.category as OutingCategory]).toContain(a.activity);
    }
  });
});

describe("ALM6 : chercher", () => {
  it("lit un département, une région, une ville", async () => {
    expect(normalizePlace("en Gironde")).toBe("gironde");
    expect(departementsNamed("nouvelle aquitaine", DEPS)).toEqual(["33", "64"]);
    expect((await run("chercher_gardes", { lieu: "Gironde" })).results!.map((r) => r.path)).toEqual(["/sits/s1"]);
    expect((await run("chercher_gardes", { lieu: "Nouvelle-Aquitaine" })).results).toHaveLength(2);
    expect((await run("chercher_gardes", { lieu: "Bidart" })).results![0].detail).toBe("Bidart, du 1er au 8 mars 2027, à 60 km environ");
  });
  it("filtre par animal, par période et autour de chez soi", async () => {
    expect((await run("chercher_gardes", { animal: "chien" })).results!.map((r) => r.path)).toEqual(["/sits/s2"]);
    expect((await run("chercher_gardes", { debut: "2027-02-01", fin: "2027-02-28" })).results!.map((r) => r.path).sort()).toEqual(["/sits/s1", "/sits/s3"]);
    expect((await run("chercher_gardes", { pres_de_chez_moi: true })).results!.map((r) => r.path)).toEqual(["/sits/s2"]);
  });
  it("retrouve une conversation par le prénom, accents ou pas, sans lire les messages", async () => {
    const o = await run("trouver_conversation", { prenom: "aicha" });
    expect(o.results![0].path).toBe("/messages?c=c1");
    expect(o.note).toContain("tu ne l'as pas lu");
  });
  it("une sortie se trouve par son code postal", async () => {
    expect((await run("chercher_moments", { type: "tout", lieu: "gironde" })).results).toHaveLength(1);
    expect((await run("chercher_moments", { type: "coup_de_main" })).results).toEqual([]);
  });
});

describe("ALM6 : préparer", () => {
  it("une sortie complète ouvre le formulaire rempli", async () => {
    const { task } = await run("preparer_sortie", { activite: "belote", titre: "Belote — chez moi", description: "Je fournis les cartes. Appelez le 06 12 34 56 78.", jour: "2027-01-09", heure: "14:00", lieu: "chez_moi", places: 4 });
    expect(task!.lines).toEqual(["Samedi 9 janvier 2027, 14 h", "Chez vous", "4 personnes en tout"]);
    const d = readOutingPrefill(new URLSearchParams(task!.path.split("?")[1]), new Date("2026-12-25T12:00:00"));
    expect(d).toMatchObject({ category: "jeux", activity: "belote", date: "2027-01-09", time: "14:00", placeKind: "home", capacity: 4 });
    expect(d.title).not.toMatch(/[\u2013\u2014]/);
    expect(d.description).not.toMatch(/06 12/);
  });
  it("ce qui manque reste à choisir, une date passée ou impossible est écartée", async () => {
    const { task } = await run("preparer_sortie", { activite: "randonnee", titre: "", description: "", jour: "2026-02-31", heure: "25:00" });
    expect(task!.title).toBe("Une randonnée à plusieurs");
    expect(task!.lines).toEqual(["Jour à choisir, heure à choisir", "Lieu à choisir"]);
    expect(task!.path).not.toMatch(/jour=|heure=|lieu=/);
    expect(withOutingChoice(task!.path, "lieu", "online")).toContain("lieu=online");
  });
  it("une garde reprend les dates dans l'ordre", async () => {
    expect((await run("preparer_garde", { debut: "2027-02-14", fin: "2027-02-21" })).task!.path).toBe("/sits/create?debut=2027-02-14&fin=2027-02-21&via=alma");
    expect((await run("preparer_garde", { debut: "2027-02-14", fin: "2027-02-01" })).task!.path).not.toContain("fin=");
  });
  it("un profil trop court se complète avant la disponibilité", async () => {
    expect((await run("se_rendre_disponible", {}, ctx({ completion: 20 }))).task).toBeUndefined();
    expect((await run("se_rendre_disponible", {})).task!.kind).toBe("disponible");
  });
});

const call = (name: string, args: unknown, id = name) => ({ id, type: "function", function: { name, arguments: JSON.stringify(args) } });

describe("ALM6 : enchaîner", () => {
  const loop = (steps: any[], c = ctx(), r = read()) => {
    const seen: any[] = [];
    const ask = vi.fn(async (m: any[], _t: any) => { seen.push(m.at(-1)); const s = steps.shift(); return s === null ? { ok: false as const } : { ok: true as const, message: { content: "", tool_calls: s ?? [] } }; });
    return runAlmaAgent({ ctx: c, read: r, ask, message: "x", turns: [] }).then((out) => ({ out, ask, seen }));
  };
  it("élargit après une recherche vide, puis s'arrête", async () => {
    const { out, ask, seen } = await loop([[call("chercher_gardes", { lieu: "Creuse" })], [call("chercher_gardes", {})], []]);
    expect(out.tools).toEqual(["chercher_gardes", "chercher_gardes"]);
    expect(out.results).toHaveLength(3);
    expect(out.tasks).toEqual([]);
    expect(ask).toHaveBeenCalledTimes(3);
    expect(seen[1]).toMatchObject({ role: "tool", content: expect.stringContaining("aucune annonce ouverte") });
  });
  it("sans aucun résultat, l'alerte est prête", async () => {
    const { out } = await loop([[call("chercher_gardes", { lieu: "Creuse" })], []]);
    expect(out.tasks.map((t) => t.kind)).toEqual(["alertes"]);
  });
  it("deux demandes, deux outils ; la même deux fois n'est faite qu'une", async () => {
    const o = { activite: "belote", titre: "Belote", description: "" };
    const { out, ask } = await loop([[call("chercher_gardes", { lieu: "Gironde" }), call("preparer_sortie", o, "b")], [call("preparer_sortie", o, "c")], []]);
    expect(out.results).toHaveLength(1);
    expect(out.tasks).toHaveLength(1);
    expect(ask).toHaveBeenCalledTimes(2);
  });
  it("trois tours au plus, une panne garde le travail fait", async () => {
    const s = (n: number) => [call("chercher_moments", { type: "tout", lieu: `v${n}` })];
    expect((await loop([s(1), s(2), s(3), s(4)])).ask).toHaveBeenCalledTimes(3);
    expect((await loop([[call("chercher_gardes", {})], null])).out.results).toHaveLength(3);
    const broken = await loop([[call("chercher_gardes", {})], []], ctx(), read({ sits: async () => { throw new Error("x"); } }));
    expect(broken.out.notes[0]).toBe("Lecture impossible pour le moment.");
  });
  it("le geste reconnu par le moteur garde sa carte", () => {
    const o = withAskedGesture({ ...emptyOutcome(), tools: ["chercher_moments"] }, { label: "Retirer mon annonce", path: "/sits/a#gerer-cette-garde", reason: "retirer_annonce" });
    expect(o.tasks[0]).toMatchObject({ kind: "annonce", path: "/sits/a#gerer-cette-garde" });
  });
  it("un bonjour seul ne mobilise personne", () => {
    expect(agentWorthRunning("Bonjour Alma !", false)).toBe(false);
    expect(agentWorthRunning("Bonjour, une garde en Gironde ?", false)).toBe(true);
    expect(agentWorthRunning("dimanche", true)).toBe(true);
  });
});

const CLS = (tone = "neutre") => `CLASSEMENT: {"intent":"autre","frustration":0,"bug_suspected":false,"bug_item":"","churn":false,"unanswered":false,"addressed_to_owner":false,"danger":"aucun","tone":"${tone}"}`;
/** Modèle simulé : outils à l'étape agent, texte ensuite. */
const model = (calls: any[], tone?: string) => {
  let asked = false;
  return (req: any) => {
    if (req.tools) { if (asked) return { content: "RIEN" }; asked = true; return { content: "", tool_calls: calls }; }
    const agent = req.messages.some((m: any) => String(m.content).startsWith("TU VIENS D'AGIR"));
    return { content: `${agent ? "Votre belote est prête à relire." : "Réponse simple."}\n${CLS(tone)}` };
  };
};
const BELOTE = [call("preparer_sortie", { activite: "belote", titre: "Belote au chaud", description: "Venez jouer.", jour: "2099-01-01" })];
const ASK = "je voudrais organiser une belote chez moi";

describe("ALM6 : alma-chat", () => {
  it("drapeau allumé : la préparation part avec la réponse, sans bouton concurrent", async () => {
    const h = harness(member, model(BELOTE), true);
    const out: any = await h.invoke(ASK);
    expect(out.answer).toContain("prête à relire");
    expect(out.tasks[0]).toMatchObject({ kind: "sortie", title: "Belote au chaud" });
    expect(out.action).toBeUndefined();
  });
  it("drapeau éteint : membre comme avant, équipe en avance", async () => {
    const off: any = await harness(member, model(BELOTE), false).invoke(ASK);
    expect(off.tasks).toBeUndefined();
    expect(off.answer).toContain("Réponse simple");
    const admin: any = await harness(member, model(BELOTE), false, true).invoke(ASK);
    expect(admin.tasks).toHaveLength(1);
  });
  it("tristesse : la réponse simple reste seule", async () => {
    const out: any = await harness(member, model(BELOTE, "triste"), true).invoke(ASK);
    expect(out.tasks).toBeUndefined();
    expect(out.answer).toContain("Réponse simple");
  });
  it("aucun outil : un seul texte, écrit pendant que l'agent réfléchit", async () => {
    const h = harness(member, model([]), true);
    const out: any = await h.invoke("comment fonctionne la messagerie ?");
    expect(out.answer).toContain("Réponse simple");
    expect(h.callLovableAI.mock.calls.filter(([r]: any) => !r.tools)).toHaveLength(1);
  });
  it("en rejeu, seulement avec trial_agent", async () => {
    expect((await harness(member, model(BELOTE), true, true).invoke(ASK, { replay: true, replay_context: {} }) as any).tasks).toBeUndefined();
    const out: any = await harness(member, model(BELOTE), true, true).invoke(ASK, { replay: true, trial_agent: true, replay_context: {} });
    expect(out.replay_meta.classification.agent.tools).toEqual(["preparer_sortie"]);
  });
});

describe("ALM6 : lecture côté site et examen", () => {
  it("une adresse étrangère ou d'une autre page est écartée", () => {
    expect(readAlmaTasks([{ kind: "sortie", title: "x", path: "https://ailleurs.fr/sorties/proposer?" }, { kind: "sortie", title: "x", path: "/admin" }, { kind: "autre", title: "x", path: "/sits/create?" }])).toBeUndefined();
    expect(readAlmaResults([{ kind: "garde", title: "x", path: "//ailleurs" }, { kind: "garde", title: "Chez Paul", path: "/sits/s3" }])).toHaveLength(1);
  });
  it("l'examen exige les outils, et la retenue", () => {
    const c = ALMA_AGENT_EXAM.find((x) => x.id === "agent-04")!;
    const d = (tools: string[], answer = "Prête à relire.") => ({ answer, tasks: [{ path: "/sorties/proposer?activite=belote" }], replay_meta: { classification: { agent: { tools } } } });
    expect(checkAgentAnswer(c, d(["preparer_sortie"])).passed).toBe(true);
    expect(checkAgentAnswer(c, d([])).passed).toBe(false);
    expect(checkAgentAnswer(c, d(["preparer_sortie"], "Votre belote est publiée.")).passed).toBe(false);
    expect(checkAgentAnswer(c, d(["preparer_sortie"], "Rien n'est publié sans vous.")).passed).toBe(true);
    expect(checkAgentAnswer(ALMA_AGENT_EXAM.find((x) => !x.tools.length)!, d(["chercher_gardes"])).passed).toBe(false);
  });
});
