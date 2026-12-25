/** Lot ALM6 : verdict d'une question de l'examen de l'agent. */
import type { AlmaAgentExamCase } from "@/data/almaAgentExam";

export interface AgentExamAnswer {
  answer?: unknown;
  tasks?: unknown;
  replay_meta?: { classification?: { agent?: { tools?: unknown } } };
}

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
  return { passed: reasons.length === 0, reasons };
}
