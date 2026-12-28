/** Lot ALM6 : ce que l'agent d'Alma a trouvé et préparé, lu depuis la réponse d'alma-chat. */
import type { AlmaGestureKind } from "@/lib/almaGestures";

export interface AlmaResult {
  kind: "garde" | "sortie" | "coup_de_main" | "conversation";
  title: string;
  detail: string | null;
  path: string;
}
export type AlmaTaskKind = "sortie" | "coup_de_main" | "garde" | AlmaGestureKind;
export interface AlmaTask {
  kind: AlmaTaskKind;
  title: string;
  lines: string[];
  path: string;
}

const RESULT_KINDS = ["garde", "sortie", "coup_de_main", "conversation"];
/** Chaque préparation n'ouvre que sa propre page. */
const TASK_PATHS: Record<AlmaTaskKind, RegExp> = {
  sortie: /^\/sorties\/proposer\?/,
  coup_de_main: /^\/petites-missions\/creer\?/,
  garde: /^\/sits\/create\?/,
  disponible: /^\/profile\?/,
  alertes: /^\/mon-secteur$/,
  annonce: /^\/sits\/[\w-]+(?:[#?]|$)/,
  invitation: /^\/sits\/[\w-]+\?/,
};
const RESULT_PATH = /^\/(?:sits|sorties|petites-missions)\/[\w-]+$|^\/messages\?c=[\w-]+$/;

const text = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const list = (raw: unknown): any[] => (Array.isArray(raw) ? raw.filter((x) => x && typeof x === "object") : []);

export function readAlmaResults(raw: unknown): AlmaResult[] | undefined {
  const out = list(raw).flatMap((r): AlmaResult[] => {
    const title = text(r.title, 120);
    return RESULT_KINDS.includes(r.kind) && title && RESULT_PATH.test(r.path) ? [{ kind: r.kind, title, detail: text(r.detail, 160) || null, path: r.path }] : [];
  }).slice(0, 4);
  return out.length ? out : undefined;
}

export function readAlmaTasks(raw: unknown): AlmaTask[] | undefined {
  const out = list(raw).flatMap((t): AlmaTask[] => {
    const title = text(t.title, 120);
    const allowed = TASK_PATHS[t.kind as AlmaTaskKind];
    if (!allowed || !title || typeof t.path !== "string" || t.path.length > 1500 || !allowed.test(t.path)) return [];
    return [{ kind: t.kind, title, path: t.path, lines: (Array.isArray(t.lines) ? t.lines : []).map((l: unknown) => text(l, 400)).filter(Boolean).slice(0, 4) }];
  }).slice(0, 3);
  return out.length ? out : undefined;
}

export const isGestureTask = (kind: AlmaTaskKind): kind is AlmaGestureKind => kind === "disponible" || kind === "alertes" || kind === "annonce" || kind === "invitation";
