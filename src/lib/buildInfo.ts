// Version affichée, lue dans la page : src/app/buildStamp.ts la pose, src/routes/__root.tsx l'écrit.
const stamp = (): string[] => {
  if (typeof document === "undefined") return [];
  return (document.querySelector('meta[name="guardiens-version"]')?.getAttribute("content") ?? "").split("|");
};

/** Numéro de la version affichée, « dev » hors publication. */
export const getBuildId = (): string => stamp()[0] || "dev";

/** Heure de préparation de la version affichée, ou null. */
export const getBuildTime = (): Date | null => {
  const at = new Date(stamp()[1] ?? "");
  return Number.isNaN(at.getTime()) ? null : at;
};

/**
 * Extract the hash from the currently loaded main JS bundle.
 * Reads <script src="/assets/index-XXXXX.js"> from the document.
 * Returns null in dev (no hashed bundle).
 */
export function getCurrentBundleHash(): string | null {
  if (typeof document === "undefined") return null;
  const scripts = Array.from(document.querySelectorAll<HTMLScriptElement>("script[src]"));
  for (const s of scripts) {
    const m = s.src.match(/\/assets\/index-([A-Za-z0-9_-]+)\.js/);
    if (m) return m[1];
  }
  return null;
}
