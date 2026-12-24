#!/usr/bin/env node
/**
 * Lot HYG1 (24/12/2026) : un fichier de src/ que ni une page, ni une fonction
 * serveur, ni un script n'atteint est du code mort. Ce contrôle suit les imports
 * depuis les routes et échoue quand un nouveau fichier n'est plus atteint.
 *
 * Usage : node scripts/check-dead-code.mjs
 * Exception voulue : l'ajouter à KEEP avec sa raison.
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync, globSync } from "node:fs";
import path from "node:path";

const KEEP = new Map([
  ["src/integrations/supabase/auth-middleware.ts", "généré par Lovable"],
  ["src/integrations/supabase/client.server.ts", "généré par Lovable"],
  ["src/integrations/supabase/client.mock.ts", "tests visuels Playwright"],
  ["src/contexts/AuthContext.mock.tsx", "tests visuels Playwright"],
  ["src/boot/bootListingsEntry.ts", "premier affichage d'avant le rendu serveur, à trancher (HYG2)"],
  ["src/boot/bootSitEntry.ts", "premier affichage d'avant le rendu serveur, à trancher (HYG2)"],
  ["src/boot/bootSitView.ts", "premier affichage d'avant le rendu serveur, à trancher (HYG2)"],
  ["src/lib/affinityVocab.ts", "relais du vocabulaire partagé, lu par les tests d'affinité"],
  ["src/lib/affinityDisplayRegistry.ts", "règles d'affichage de l'affinité, lues par les tests"],
  ["src/lib/admin/cityCoverage.ts", "jumeau de la règle SQL, lu par les tests"],
  ["src/lib/geocodeVariants.ts", "jumeau de _shared/geocode-variants.ts"],
  ["src/lib/analyticsCohorts.ts", "définitions SQL des cohortes"],
  ["src/lib/refreshArticleValidator.ts", "jumeau de la fonction refresh-articles-post-pivot"],
  ["src/config/articles-post-pivot.ts", "jumeau de la fonction refresh-articles-post-pivot"],
]);
/** Composants d'interface fournis par shadcn/ui : une réserve, sans effet sur le site servi. */
const KEEP_DIRS = ["src/components/ui/"];

const all = new Set(execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8" }).split("\n").filter((f) => f && existsSync(f)));
const code = [...all].filter((f) => /\.(tsx?|mjs|js|css)$/.test(f));
const isTest = (f) => /__tests__|\.test\.|\.spec\.|^tests\/|^src\/test\/|^scripts\/test/.test(f);
const IMPORT = /(?:from\s*|import\s*\(\s*(?:\/\*[\s\S]*?\*\/\s*)?|import\s+|url\(\s*)["'`]([^"'`\n]+)["'`]/g;
const URL_IMPORT = /new URL\(\s*["'`]([^"'`]+)["'`]\s*,\s*import\.meta/g;
const GLOB = /import\.meta\.glob(?:<[^>]*>)?\(\s*(\[[^\]]*\]|["'`][^"'`]+["'`])/g;

function resolve(from, raw) {
  const spec = raw.split("?")[0];
  const base = spec.startsWith("@/") ? `src/${spec.slice(2)}` : spec.startsWith("/src/") ? spec.slice(1) : spec.startsWith(".") ? path.posix.normalize(path.posix.join(path.posix.dirname(from), spec)) : null;
  if (!base) return null;
  return [base, ...[".ts", ".tsx", ".js", ".mjs", ".css", "/index.ts", "/index.tsx"].map((e) => base + e), base.replace(/\.js$/, ".ts"), base.replace(/\.js$/, ".tsx")].find((c) => all.has(c)) ?? null;
}

const edges = new Map();
for (const f of code) {
  const text = readFileSync(f, "utf8");
  const out = new Set();
  for (const re of [IMPORT, URL_IMPORT]) for (const m of text.matchAll(re)) { const r = resolve(f, m[1]); if (r) out.add(r); }
  for (const m of text.matchAll(GLOB)) for (const p of m[1].matchAll(/["'`]([^"'`]+)["'`]/g)) {
    if (p[1].startsWith("!")) continue;
    const g = p[1].startsWith("@/") ? `src/${p[1].slice(2)}` : p[1].startsWith("/") ? p[1].slice(1) : path.posix.join(path.posix.dirname(f), p[1]);
    for (const x of globSync(g)) out.add(x);
  }
  edges.set(f, out);
}

const roots = code.filter((f) => !isTest(f) && (/^(src\/routes|supabase\/functions|scripts)\//.test(f) || /^src\/(router|start|server|client|main)\.tsx?$/.test(f) || f === "src/styles.css" || f === "vite.config.ts"));
const seen = new Set();
const stack = [...roots];
while (stack.length) { const f = stack.pop(); if (seen.has(f)) continue; seen.add(f); stack.push(...(edges.get(f) ?? [])); }

const dead = code.filter((f) => f.startsWith("src/") && !isTest(f) && !f.endsWith(".d.ts") && !seen.has(f) && !KEEP.has(f) && !KEEP_DIRS.some((d) => f.startsWith(d))).sort();
const stale = [...KEEP.keys()].filter((f) => !all.has(f) || seen.has(f));
if (stale.length) console.log(`Exceptions devenues inutiles : ${stale.join(", ")}`);
if (dead.length) {
  console.error(`Code mort : ${dead.length} fichier(s) qu'aucune page, fonction ou script n'atteint :\n${dead.map((f) => `  ${f}`).join("\n")}\nLes retirer, ou les ajouter à KEEP avec une raison.`);
  process.exit(1);
}
console.log(`Aucun code mort nouveau : ${seen.size} fichiers atteints.`);
