import { supabase } from "@/integrations/supabase/client";
import { displayName } from "@/lib/socialProofDisplay";

/** Lot AVIS2 (27/12/2026) : une garde de l'accueil, racontée par les deux personnes. Anonyme, sauf accord des deux personnes. */
export interface HomeReviewPair {
  /** « En Occitanie » ; la commune quand la garde est nominative. */
  place: string;
  days: number;
  season: "hiver" | "printemps" | "ete" | "automne";
  season_year: number;
  owner_text: string;
  owner_label: string;
  sitter_text: string;
  sitter_label: string;
  /** Lot AVIS3 : remplis tous les trois quand les deux personnes ont donné leur accord, ou aucun. */
  title?: string | null;
  owner_name?: string | null;
  sitter_name?: string | null;
}

/** Une lecture en échec rend une liste vide : l'accueil montre alors les six avis récents. */
export async function getHomeReviewPairs(): Promise<HomeReviewPair[]> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).rpc("home_review_pairs_public");
    return error ? [] : ((data ?? []) as HomeReviewPair[]);
  } catch {
    return [];
  }
}

export const HOME_REVIEW_PAIRS_MIN = 2;

const WORDS = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze"];
const word = (n: number, feminine = false) => (n === 1 && feminine ? "une" : WORDS[n] ?? String(n));

/** Durée arrondie : « onze jours », « deux semaines », « plus de cinq semaines ». */
export function roundedStay(days: number): string {
  if (days < 12) return `${word(days)} jour${days > 1 ? "s" : ""}`;
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  if (rest === 6) return `${word(weeks + 1)} semaines`;
  const base = `${word(weeks, true)} semaine${weeks > 1 ? "s" : ""}`;
  return rest <= 1 ? base : `plus de ${base.replace(/^une semaine$/, "dix jours")}`;
}

const SEASONS = { hiver: "à l'hiver", printemps: "au printemps", ete: "à l'été", automne: "à l'automne" } as const;

/** « En Occitanie, à l'automne 2026 » : la saison, jamais une date exacte. */
export const stayWhere = (pair: Pick<HomeReviewPair, "place" | "season" | "season_year">) =>
  `${pair.place}, ${SEASONS[pair.season]} ${pair.season_year}`;

export const stayTitle = (days: number) => {
  const text = roundedStay(days);
  return text.charAt(0).toLocaleUpperCase("fr") + text.slice(1);
};

/** Lot HOME17 : l'échange le plus court passe en grand, les autres gardent l'ordre choisi en base. */
export function bigPairFirst(pairs: readonly HomeReviewPair[]): HomeReviewPair[] {
  const size = (p: HomeReviewPair) => p.owner_text.length + p.sitter_text.length;
  const big = pairs.reduce((best, p) => (size(p) < size(best) ? p : best), pairs[0]);
  return [big, ...pairs.filter((p) => p !== big)];
}

export interface HomeReviewScore { count: number; allFive: boolean }

/** Les avis publiés, lus tels qu'un visiteur peut les lire. */
export async function getHomeReviewScore(): Promise<HomeReviewScore | null> {
  const { data, error } = await supabase.from("reviews").select("overall_rating").eq("published", true).eq("moderation_status", "valide").limit(1000);
  if (error || !data) return null;
  return { count: data.length, allFive: data.every((r) => Number(r.overall_rating) === 5) };
}

/** « 11 avis publiés, tous à 5 sur 5. » ; dès qu'une note est plus basse, le nombre seul. */
export const reviewScoreLine = (score: HomeReviewScore | null): string | null =>
  !score || score.count < 2 || score.count >= 1000 ? null : `${score.count} avis publiés${score.allFive ? ", tous à 5\u00a0sur\u00a05" : ""}.`;

/** Titre et ligne de lieu : la durée en titre, ou le nom des animaux quand la garde est nominative. */
export const pairHeading = (pair: HomeReviewPair) =>
  pair.title
    ? { title: pair.title, where: `${pair.place}, ${roundedStay(pair.days)} ${SEASONS[pair.season]} ${pair.season_year}` }
    : { title: stayTitle(pair.days), where: stayWhere(pair) };

/** « La propriétaire », ou « Christine, la propriétaire ». */
export const voiceSignature = (label: string, name?: string | null) =>
  name ? `${displayName(name)}, ${label.charAt(0).toLocaleLowerCase("fr")}${label.slice(1)}` : label;

/** Un extrait pris en cours de phrase le dit, et finit par un point. */
export const shownExcerpt = (text: string) => {
  const closed = /[.!?…]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;
  return /^\p{Ll}/u.test(closed) ? `(…) ${closed}` : closed;
};
