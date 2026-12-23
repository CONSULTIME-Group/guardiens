import { foldText } from "./alma-site-knowledge.ts";
import { ALMA_PAGE_LABELS } from "./alma-page-labels.ts";
import type { AlmaAction } from "./alma-next-action.ts";

/**
 * Lot ALM1 (23/12/2026) : les corrections écrites par l'équipe dans l'admin
 * (table alma_corrections). Alma les lit avant de répondre. Le 07/12, une
 * gardienne a demandé deux fois comment se rendre disponible et reçu deux
 * fois « aucun bouton », alors que l'interrupteur existe.
 */
export interface AlmaCorrection {
  question: string;
  triggers: string[];
  answer: string;
  path: string | null;
}

/** Pages qu'une correction peut ouvrir, dans l'ordre de la liste de l'admin. */
export const CORRECTION_PATHS = [
  "/profile", "/owner-profile", "/settings", "/mon-secteur", "/messages", "/annonces", "/recherche-gardiens",
  "/sits", "/sits/create", "/mes-candidatures", "/petites-missions", "/sorties", "/contact", "/faq",
] as const;

/** Mots vides : ils ne disent pas de quoi parle la question. */
const EMPTY_WORDS = new Set(("mes mon ma me moi nos nous vos vous ses les des une aux sur sous dans par pour avec que qui quoi est suis etre avoir fait faire "
  + "comment pourquoi quand cette ces mettre peut peux puis dois veux").split(" "));
const NEGATION = /\b(ne|n'|pas|plus|jamais|aucune?|sans)\b|\bn'/;

const words = (s: string): string[] => foldText(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 3);

/** Même mot à la terminaison près : « disponible » et « disponibilité », « photo » et « photos ». */
function sameWord(a: string, b: string): boolean {
  if (a === b) return true;
  const n = Math.min(a.length, b.length);
  if (n <= 5) return n >= 4 && a.slice(0, n) === b.slice(0, n) && Math.abs(a.length - b.length) <= 1;
  const k = Math.max(5, Math.min(8, n - 2));
  return a.slice(0, k) === b.slice(0, k);
}

/**
 * Une formulation convient quand tous ses mots pleins sont dans la question.
 * Une question à la forme négative (« je ne suis pas disponible ») dit le
 * contraire : elle attend une formulation négative elle aussi.
 */
export function correctionMatches(question: string, trigger: string): boolean {
  const wanted = words(trigger).filter((w) => !EMPTY_WORDS.has(w));
  if (!wanted.length) return false;
  if (NEGATION.test(foldText(question)) && !NEGATION.test(foldText(trigger))) return false;
  const asked = words(question);
  return wanted.every((w) => asked.some((a) => sameWord(a, w)));
}

/** La correction la plus précise d'abord : celle dont la formulation a le plus de mots. */
export function pickCorrection(question: string, list: AlmaCorrection[]): AlmaCorrection | null {
  let best: { c: AlmaCorrection; n: number } | null = null;
  for (const c of list) {
    for (const t of c.triggers) {
      if (!correctionMatches(question, t)) continue;
      const n = words(t).length;
      if (!best || n > best.n) best = { c, n };
    }
  }
  return best?.c ?? null;
}

export function correctionDirective(c: AlmaCorrection): string {
  return [
    "RÉPONSE VÉRIFIÉE PAR L'ÉQUIPE pour cette question. Elle prime sur toutes les autres consignes, sur la carte du site et sur les sources.",
    `« ${c.answer} »`,
    "Donne cette information en premier, avec tes mots, sans rien y ajouter sur le fonctionnement du site et sans la contredire.",
  ].join("\n");
}

export function correctionAction(c: AlmaCorrection): AlmaAction | null {
  if (!c.path || !(CORRECTION_PATHS as readonly string[]).includes(c.path)) return null;
  return { label: `Ouvrir : ${ALMA_PAGE_LABELS[c.path] ?? c.path}`, path: c.path, reason: "correction_equipe" };
}

/** Correction lue dans un corps de requête (essai depuis l'admin), null si elle est incomplète. */
export function parseCorrection(raw: unknown): AlmaCorrection | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const answer = typeof r.answer === "string" ? r.answer.trim().slice(0, 1200) : "";
  const triggers = Array.isArray(r.triggers)
    ? r.triggers.filter((t): t is string => typeof t === "string" && t.trim().length > 0).map((t) => t.trim().slice(0, 120)).slice(0, 20)
    : [];
  if (!answer || !triggers.length) return null;
  return {
    question: typeof r.question === "string" ? r.question.slice(0, 300) : "",
    triggers,
    answer,
    path: typeof r.path === "string" && r.path ? r.path : null,
  };
}

/** Corrections actives. Une lecture en échec laisse Alma répondre comme avant. */
// deno-lint-ignore no-explicit-any
export async function loadCorrections(client: any): Promise<AlmaCorrection[]> {
  try {
    const { data, error } = await client.from("alma_corrections").select("question, triggers, answer, path").eq("active", true).limit(200);
    if (error) throw error;
    return ((data ?? []) as unknown[]).map(parseCorrection).filter((c): c is AlmaCorrection => c !== null);
  } catch (e) {
    console.error("alma-chat corrections failed", e);
    return [];
  }
}
