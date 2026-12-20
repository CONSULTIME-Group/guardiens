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
  const pub: string[] = [];
  const admin: string[] = [];
  const shortLinks: string[] = [];
  const found: { id: string; path: string; element: string }[] = [];
  for (const file of walk(join(root, ROUTES_DIR))) {
    const src = readFileSync(file, "utf8");
    const id = src.match(/createFileRoute\(\s*"([^"]+)"\s*\)/)?.[1];
    if (!id) continue;
    // Routes de mise en page (/_member, /_admin) : pas d'adresse propre.
    if (id.split("/").filter(Boolean).every((seg) => seg.startsWith("_"))) continue;
    const inline = src.match(/component:\s*\(\)\s*=>\s*\(\s*([\s\S]*?)\s*\),?\s*\n\s*(?:[a-zA-Z]+:|\}\))/)?.[1];
    const named = src.match(/component:\s*([A-Za-z0-9_]+)\s*,/)?.[1];
    const element = inline ? inline.replace(/\s*\n\s*/g, "").trim() : named ? `<${named} />` : "";
    if (!element) continue;
    found.push({ id, path: legacyPath(id), element });
  }
  // Ordre de résolution du routeur : à profondeur égale, un segment fixe passe avant un
  // paramètre, lui-même avant le joker. C'est l'ordre que l'ancien fichier écrivait à la main.
  const rank = (seg: string) => (seg === "*" ? 2 : seg.startsWith(":") ? 1 : 0);
  found.sort((a, b) => {
    const sa = a.path.split("/"), sb = b.path.split("/");
    for (let i = 0; i < Math.min(sa.length, sb.length); i++) {
      if (sa[i] === sb[i]) continue;
      if (rank(sa[i]) !== rank(sb[i])) return rank(sa[i]) - rank(sb[i]);
      return sa[i] < sb[i] ? -1 : 1;
    }
    return sa.length - sb.length;
  });
  for (const r of found) {
    const short = r.element.match(/^<ShortLinkRedirect slug="([^"]+)" \/>$/)?.[1];
    if (short) { shortLinks.push(short); continue; }
    (r.id.startsWith("/_admin/") ? admin : pub).push(`<Route path="${r.path}" element={${r.element}} />`);
  }
  const lines = [...pub];
  // Liens courts : une route par clé de SHORT_LINKS, écrite d'un seul tenant dans l'ancien
  // fichier. Rendue sous cette écriture seulement si chaque clé a bien son fichier de route.
  const keys = [...readFileSync(join(root, "src/lib/shortLinks.ts"), "utf8").matchAll(/^\s{2}(\w+):\s*\{/gm)].map((m) => m[1]);
  if (keys.length > 0 && keys.every((k) => shortLinks.includes(k)) && shortLinks.every((k) => keys.includes(k))) {
    lines.push(`{Object.keys(SHORT_LINKS).map((slug) => (<Route key={slug} path={\`/\${slug}\`} element={<ShortLinkRedirect slug={slug} />} />))}`);
  } else {
    for (const k of shortLinks) lines.push(`<Route path="/${k}" element={<ShortLinkRedirect slug="${k}" />} />`);
  }
  lines.push("<Route element={<AdminLayout />}>", ...admin, "</Route>", "{/* App routes */}");
  const carried = CARRIED_OVER.map((f) => readFileSync(join(root, f), "utf8")).join("\n");
  // Imports différés sous leur ancienne écriture : const X = lazy(() => import("./pages/X"));
  const lazies = [...carried.matchAll(/export const (\w+) = (\w+)\(\(\) => import\("@\/([^"]+)"\)/g)].map(
    ([, name, fn, path]) => `const ${name} = ${fn}(() => import("./${path}"));`,
  );
  // Imports directs de pages (hors chargement différé), sous leur ancienne écriture.
  const direct = [...carried.matchAll(/^import (\w+) from "@\/(pages\/[^"]+)";/gm)].map(
    ([, name, path]) => `import ${name} from "./${path}";`,
  );
  cache = `${direct.join("\n")}\n${lines.join("\n")}\n${lazies.join("\n")}\n${carried}`;
  return cache;
}
