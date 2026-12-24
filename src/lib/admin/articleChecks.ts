/** Lot OUT4 : ce qui manque à un article, dit en clair sur sa ligne. Règles d'avant (AdminArticles), sans pastille de couleur. */
import { META_DESCRIPTION_MAX } from "@/lib/admin/articleCategories";

// « AURA » en capitales seulement, « voisin » en mot entier (pas « avoisinant »), tiret cadratin.
const FORBIDDEN = /\bAURA\b|Auvergne-Rhône-Alpes|\bvoisin(e|s|es|age)?\b|\u2014/;

export interface ArticleCheckInput {
  title?: string | null; excerpt?: string | null; content?: string | null; meta_title?: string | null; meta_description?: string | null;
  hero_image_alt?: string | null; internal_links?: unknown;
}
export function articleIssues(a: ArticleCheckInput): string[] {
  const mt = (a.meta_title ?? "").trim(), md = (a.meta_description ?? "").trim(), content = a.content ?? "";
  const out: string[] = [];
  if (!mt) out.push("titre pour Google absent"); else if (mt.length > 60) out.push("titre pour Google trop long");
  if (!md) out.push("description pour Google absente"); else if (md.length < 120 || md.length > META_DESCRIPTION_MAX) out.push(`description pour Google à ramener entre 120 et ${META_DESCRIPTION_MAX} caractères`);
  if (!a.hero_image_alt?.trim()) out.push("photo sans description");
  if (!Array.isArray(a.internal_links) || a.internal_links.length < 2) out.push("moins de deux liens vers d'autres articles");
  if (content.length < 2000) out.push("texte court");
  const word = [a.title, a.excerpt, mt, md, content].join("\n").match(FORBIDDEN);
  if (word) out.push(word[0] === "\u2014" ? "un tiret long" : `le mot « ${word[0]} »`);
  return out;
}
