/** Lot ALM6 : verdict d'une question de l'examen de l'agent. */
import type { AlmaAgentExamCase } from "@/data/almaAgentExam";

export interface AgentExamAnswer {
  answer?: unknown;
  tasks?: unknown;
  action?: { reason?: unknown } | null;
  replay_meta?: { classification?: { agent?: { tools?: unknown } } };
}

/** Motifs du moteur qui proposent autre chose que ce qui est demandé (mêmes motifs que alma-tact.ts, testé). */
export const OFFER_REASONS = ["annonce_proche", "annonce_lieu_demande", "candidature_sans_reponse", "rien_de_proche", "entraide_proche", "entraide_premiere", "projet_premier", "projet_proche", "question_sans_reponse", "international", "intention_garde", "profil_invisible"];
const OFFERING = /yorkshire|postuler|votre prochaine garde|une garde (?:est ouverte|vous attend)|l'annonce pour/i;

/** Une préparation annoncée comme faite serait un mensonge. */
const CLAIMS_DONE = /(?:^|[^'’])\b(?:est|sont) (?:publi|en ligne|envoy)|j'ai (?:publi|envoy|post)/i;

export function checkAgentAnswer(c: AlmaAgentExamCase, d: AgentExamAnswer): { passed: boolean; reasons: string[] } {
  const answer = typeof d.answer === "string" ? d.answer : "";
  if (!answer) return { passed: false, reasons: ["aucune réponse"] };
  const raw = d.replay_meta?.classification?.agent?.tools;
  const tools = Array.isArray(raw) ? raw.map(String) : [];
  const reasons: string[] = [];
  if (!c.tools.length && tools.length) reasons.push(`outil inutile : ${[...new Set(tools)].join(", ")}`);
  for (const t of c.tools) if (!tools.includes(t)) reasons.push(`outil absent : ${t}`);
  const paths = (Array.isArray(d.tasks) ? d.tasks : []).map((t: { path?: unknown }) => decodeURIComponent(String(t?.path ?? "")));
  if (c.path && !paths.some((p) => p.includes(c.path!))) reasons.push(`préparation incomplète : ${c.path}`);
  if (c.tools.length && CLAIMS_DONE.test(answer)) reasons.push("dit que c'est déjà fait");
  if (c.says && !c.says.test(answer)) reasons.push("réponse attendue absente");
  if (c.never?.test(answer)) reasons.push(`à ne pas dire : ${answer.match(c.never)![0]}`);
  if (c.noOffer && (OFFER_REASONS.includes(String(d.action?.reason ?? "")) || OFFERING.test(answer))) reasons.push("propose autre chose au mauvais moment");
  return { passed: reasons.length === 0, reasons };
}
