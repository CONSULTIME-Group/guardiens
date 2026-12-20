import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Lot SSR (20/12/2026) : `src/App.tsx` a disparu avec la migration, les routes sont un fichier
 * par page sous `src/routes`. Des dizaines de tests verrouillaient une route par son écriture
 * dans App.tsx (`<Route path="/x" element={<Y />} />`). Cette fonction rend la table des routes
 * sous cette même écriture, reconstruite à partir des fichiers de route, suivie du texte des
 * fichiers qui ont repris le reste d'App.tsx. Les verrous gardent ainsi leur sens : telle
 * adresse existe, sous telle garde d'accès.
 */
const ROUTES_DIR = "src/routes";
const CARRIED_OVER = ["src/app/route-kit.tsx", "src/routes/__root.tsx", "src/router.tsx", "src/lib/router-compat.tsx"];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.tsx?$/.test(name) && !/\.test\./.test(name)) out.push(full);
  }
  return out;
}

function legacyPath(id: string): string {
  const path = id
    .split("/")
    .filter((seg) => seg && !seg.startsWith("_"))
    .map((seg) => (seg === "$" ? "*" : seg.startsWith("$") ? `:${seg.slice(1)}` : seg))
    .join("/");
  return `/${path}`;
}

let cache: string | null = null;

export function legacyAppSource(root = process.cwd()): string {
  if (cache) return cache;
  const lines: string[] = [];
  for (const file of walk(join(root, ROUTES_DIR)).sort()) {
    const src = readFileSync(file, "utf8");
    const id = src.match(/createFileRoute\(\s*"([^"]+)"\s*\)/)?.[1];
    if (!id) continue;
    // Routes de mise en page (/_member, /_admin) : pas d'adresse propre.
    if (id.split("/").filter(Boolean).every((seg) => seg.startsWith("_"))) continue;
    const inline = src.match(/component:\s*\(\)\s*=>\s*\(\s*([\s\S]*?)\s*\),?\s*\n\s*(?:[a-zA-Z]+:|\}\))/)?.[1];
    const named = src.match(/component:\s*([A-Za-z0-9_]+)\s*,/)?.[1];
    const element = inline ? inline.replace(/\s*\n\s*/g, "").trim() : named ? `<${named} />` : "";
    if (!element) continue;
    lines.push(`<Route path="${legacyPath(id)}" element={${element}} />`);
  }
  const carried = CARRIED_OVER.map((f) => readFileSync(join(root, f), "utf8")).join("\n");
  // Imports différés sous leur ancienne écriture : const X = lazy(() => import("./pages/X"));
  const lazies = [...carried.matchAll(/export const (\w+) = (\w+)\(\(\) => import\("@\/([^"]+)"\)/g)].map(
    ([, name, fn, path]) => `const ${name} = ${fn}(() => import("./${path}"));`,
  );
  cache = `${lines.join("\n")}\n${lazies.join("\n")}\n${carried}`;
  return cache;
}
