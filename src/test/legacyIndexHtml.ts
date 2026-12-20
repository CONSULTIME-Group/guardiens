import { Route as RootRoute } from "@/routes/__root";
import { BOOT_HERO_SCRIPT, NOSCRIPT_HTML } from "@/app/head-inline";

/**
 * Lot SSR (20/12/2026) : `index.html` a disparu avec la migration, la tête du document est
 * déclarée dans `src/routes/__root.tsx` (balises, liens, scripts et styles en ligne). Cette
 * fonction rend cette tête sous l'écriture de l'ancien fichier (`<meta name="…" content="…" />`),
 * pour les tests qui verrouillaient une balise du document servi au premier octet.
 */
type Attrs = Record<string, unknown>;

const ATTR_NAMES: Record<string, string> = { charSet: "charset", crossOrigin: "crossorigin", httpEquiv: "http-equiv", fetchPriority: "fetchpriority" };

function attrs(tag: Attrs, skip: string[] = []): string {
  return Object.entries(tag)
    .filter(([k, v]) => !skip.includes(k) && v !== undefined && v !== null && v !== false)
    .map(([k, v]) => (v === true ? ATTR_NAMES[k] ?? k : `${ATTR_NAMES[k] ?? k}="${String(v).replace(/"/g, "&quot;")}"`))
    .join(" ");
}

let cache: string | null = null;

export function legacyIndexHtml(): string {
  if (cache) return cache;
  const head = (RootRoute.options as unknown as { head: (ctx: unknown) => Record<string, Attrs[]> }).head({ matches: [{ pathname: "/" }] });
  const lines: string[] = [];
  for (const m of head.meta ?? []) {
    if ("title" in m) lines.push(`<title>${String(m.title)}</title>`);
    else lines.push(`<meta ${attrs(m)} />`);
  }
  for (const l of head.links ?? []) lines.push(`<link ${attrs(l)} />`);
  for (const s of head.styles ?? []) lines.push(`<style${attrs(s, ["children"]) ? " " + attrs(s, ["children"]) : ""}>${String(s.children ?? "")}</style>`);
  for (const s of head.scripts ?? []) lines.push(`<script${attrs(s, ["children"]) ? " " + attrs(s, ["children"]) : ""}>${String(s.children ?? "")}</script>`);
  cache = `<!doctype html>\n<html lang="fr" translate="no">\n<head>\n${lines.join("\n")}\n</head>\n<body>\n    <div id="root"></div>\n    <div id="boot-hero" aria-hidden="true"><div></div></div>\n    <script>${BOOT_HERO_SCRIPT}</script>\n    <noscript>${NOSCRIPT_HTML}</noscript>\n</body>\n</html>\n`;
  return cache;
}
