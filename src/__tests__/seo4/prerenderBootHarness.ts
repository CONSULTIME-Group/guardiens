import { readFileSync } from "node:fs";

// Lot SSR (20/12/2026) : le démarrage navigateur a quitté src/main.tsx pour src/app/client-boot.ts.
const source = () => readFileSync("src/app/client-boot.ts", "utf8");

/** Exécute le vrai repli du démarrage, sans monter l'application entière. */
export function productionFallback(): () => void {
  const code = source().match(/const markPrerenderReady = (\(\) => \{[\s\S]*?\n {2}\});/)?.[1];
  if (!code) throw new Error("Repli de démarrage introuvable");
  return new Function("window", `return ${code};`)(window);
}

/** Exécute le verrou réel posé au démarrage, avant le premier rendu. */
export function bootState(pathname: string): { prerenderMetaPending?: boolean; prerenderReady?: boolean } {
  const code = source();
  const regex = code.match(/const LATE_META_PATH = [^\n]+;/)?.[0];
  const lock = code.match(/ {2}if \(LATE_META_PATH\.test\(window\.location\.pathname\)\) \{[\s\S]*?\n {2}\}/)?.[0];
  if (!regex || !lock) throw new Error("Verrou de démarrage introuvable");
  const state: { location: { pathname: string }; prerenderMetaPending?: boolean; prerenderReady?: boolean } = { location: { pathname } };
  new Function("window", `${regex}\n${lock}`)(state);
  const { location: _location, ...flags } = state;
  return flags;
}
