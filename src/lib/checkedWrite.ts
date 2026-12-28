import { reportError } from "@/lib/errorLogger";

/**
 * Lot HYG4 (24/12/2026) : Supabase ne lève pas d'exception, une écriture refusée passait donc
 * pour une réussite. Deux façons d'écrire, selon que la personne attend un résultat ou pas.
 */
type WriteResult = { error?: { message?: string; code?: string } | null } | null | undefined | void;

export const SAVE_FAILED = "Modification non enregistrée. Réessayez dans un instant.";

async function run(write: PromiseLike<WriteResult>, label: string): Promise<boolean> {
  let error: unknown;
  try {
    error = (await write)?.error;
  } catch (thrown) {
    error = thrown ?? new Error("inconnue");
  }
  if (!error) return true;
  const { message, code } = error as { message?: string; code?: string };
  reportError(new Error(`Écriture refusée (${label}) : ${message ?? "sans détail"}`), { source: "checked-write", label, code: code ?? null }, { fingerprintKey: `checked-write:${label}:${code ?? ""}` });
  return false;
}

/** La personne attend ce résultat : un échec s'affiche. Rend vrai si c'est enregistré. */
export async function saveOrWarn(write: PromiseLike<WriteResult>, label: string, message: string = SAVE_FAILED): Promise<boolean> {
  const ok = await run(write, label);
  if (!ok) await import("sonner").then((m) => m.toast.error(message, { id: `save-${label}` })).catch(() => {});
  return ok;
}

/** Écriture d'accompagnement (repère, date) : un échec va au journal d'erreurs, l'écran continue. */
export function saveQuietly(write: PromiseLike<WriteResult>, label: string): Promise<boolean> {
  return run(write, label);
}
