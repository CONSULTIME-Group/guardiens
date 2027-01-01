/**
 * Lot RACE10 : choix de la page Wikipédia dont on reprend la photo.
 *
 * Constat du 01/01/2027 : « Terre-Neuve » rendait l'île, « Bombay » la ville,
 * « Norvégien » la carte de la langue. Deux règles :
 *   1. le titre précisé (« Terre-Neuve (chien) ») se lit avant le titre nu ;
 *   2. une page n'est retenue que si sa description ou ses catégories parlent
 *      de l'espèce attendue. Dans le doute, aucune photo : la carte de repli
 *      vaut mieux qu'une image hors sujet.
 */
import { normalizeBreedName } from "./breedFicheMatch.ts";

/** Précision entre parenthèses employée par Wikipédia pour les homonymes. */
const TITLE_SUFFIX: Record<string, string> = { dog: "chien", cat: "chat", horse: "cheval", bird: "oiseau" };

/** Mots attendus dans la description ou les catégories (texte sans accents). */
const SPECIES_WORDS: Record<string, RegExp> = {
  dog: /\b(chiens?|canine?s?)\b/,
  cat: /\b(chats?|feline?s?)\b/,
  horse: /\b(cheval|chevaux|equine?s?|poneys?|anes?|asine?s?|mules?)\b/,
  bird: /\b(oiseaux?|perroquets?|perruches?|psittac\w*|canaris?)\b/,
  rodent: /\b(rongeurs?|rats?|souris|hamsters?|gerbilles?|octodons?)\b/,
  farm_animal: /\b(moutons?|ovine?s?|brebis|poules?|poulets?|volailles?|canards?|oies?|chevres?|caprine?s?|vaches?|bovine?s?|porcs?|porcine?s?|cochons?|lapins?|alpagas?|lamas?)\b/,
  nac: /\b(lapins?|lagomorphes?|rongeurs?|cochons? d'inde|furets?|reptiles?|tortues?|serpents?|lezards?|mammiferes?|oiseaux?|poissons?)\b/,
};

/** Cartes, drapeaux, blasons et logos, reconnus au nom du fichier. */
const NOT_A_PHOTO = /(^|[^a-z])(maps?|cartes?|location|locator|flag|drapeau|blason|coat of arms|logo)([^a-z]|$)|\.svg/;

export interface WikiPage {
  title?: string;
  description?: string;
  pageimage?: string;
  categories?: { title: string }[];
  thumbnail?: { source: string };
  original?: { source: string };
}

/** Titres à essayer, du plus précis au plus large. */
export const wikiTitleCandidates = (species: string, breed: string): string[] => {
  const cap = (s: string) => s.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  const b = breed.trim();
  const first = b.charAt(0).toUpperCase() + b.slice(1);
  // Lot OUT4 : petits mots en minuscules, noms propres en capitales (« Griffon bleu de Gascogne »).
  const last = b.replace(/(\S+)$/, (w) => w.charAt(0).toUpperCase() + w.slice(1));
  const small = cap(b).replace(/ (De|Du|Des|La|Le|Les|Et|D'|L')(?=\s|$)/g, (w) => w.toLowerCase());
  const suffix = TITLE_SUFFIX[species];
  const precise = suffix ? [`${first} (${suffix})`, `${cap(b)} (${suffix})`] : [];
  return [...new Set([...precise, cap(b), b, small, last, b.replace(/[éè]/g, "e")])];
};

/** Adresse de la photo si la page parle bien de l'espèce, sinon null. */
export const wikiPageImage = (species: string, page: WikiPage): string | null => {
  const words = SPECIES_WORDS[species];
  const src = page.thumbnail?.source ?? page.original?.source;
  if (!words || !src || !/\.(jpg|jpeg|png|webp)/i.test(src)) return null;
  const file = normalizeBreedName((page.pageimage ?? "").replace(/_/g, " "));
  if (NOT_A_PHOTO.test(file)) return null;
  const about = [page.description ?? "", ...(page.categories ?? []).map((c) => c.title)].map(normalizeBreedName);
  return about.some((t) => words.test(t)) ? src : null;
};

export interface WikiAnswer {
  query?: {
    pages?: Record<string, WikiPage>;
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string }[];
  };
}

/**
 * Première photo valable, dans l'ordre des titres demandés. Wikipédia rend les
 * pages dans le désordre et sous leur titre final : on suit ses renvois.
 */
export const pickWikiImage = (species: string, titles: string[], answer: WikiAnswer): { url: string; title: string } | null => {
  const q = answer.query ?? {};
  const next = new Map([...(q.normalized ?? []), ...(q.redirects ?? [])].map((r) => [r.from, r.to]));
  const byTitle = new Map(Object.values(q.pages ?? {}).map((p) => [p.title ?? "", p]));
  for (const asked of titles) {
    let title = asked;
    for (let i = 0; i < 4 && !byTitle.has(title) && next.has(title); i++) title = next.get(title)!;
    const page = byTitle.get(title);
    const url = page ? wikiPageImage(species, page) : null;
    if (url) return { url, title };
  }
  return null;
};
