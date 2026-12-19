/**
 * Assainisseur HTML du rendu serveur (lot SSR-B).
 *
 * DOMPurify a besoin d'un DOM et ne tourne que dans le navigateur. Sur le serveur, le meme
 * HTML (articles, pages ville) passe par une liste blanche de balises et d'attributs : tout
 * script, gestionnaire d'evenement ou adresse javascript: est retire. Ce fichier n'est importe
 * que par src/server.ts, il ne part donc jamais dans le code envoye au navigateur.
 */
import xssDefault from "xss";
import type * as XssModule from "xss";

// Paquet CommonJS : la classe et la liste blanche sont portees par l'export par defaut.
const { FilterXSS, getDefaultWhiteList } = xssDefault as unknown as typeof XssModule;

const GLOBAL_ATTRS = new Set([
  "class",
  "id",
  "title",
  "lang",
  "role",
  "tabindex",
  "target",
  "rel",
  "loading",
  "decoding",
  "width",
  "height",
  "colspan",
  "rowspan",
  "scope",
  "open",
]);

const whiteList = getDefaultWhiteList();
whiteList.picture = [];
whiteList.source = ["src", "srcset", "type", "media", "sizes"];
whiteList.img = [...(whiteList.img ?? []), "srcset", "sizes"];
whiteList.button = ["type"];
whiteList.figure = whiteList.figure ?? [];
whiteList.figcaption = whiteList.figcaption ?? [];

const filter = new FilterXSS({
  whiteList,
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style", "iframe", "object", "embed"],
  onIgnoreTagAttr(_tag: string, name: string, value: string) {
    const attr = name.toLowerCase();
    if (attr.startsWith("on")) return "";
    if (GLOBAL_ATTRS.has(attr) || attr.startsWith("data-") || attr.startsWith("aria-")) {
      return `${attr}="${value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"`;
    }
    return "";
  },
});

export function sanitizeHtmlOnServer(html: string): string {
  return filter.process(html);
}
