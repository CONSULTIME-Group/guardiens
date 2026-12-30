/**
 * Lot CLE6 (09/12/2026, maquette « Le coin et la saison » validée par Jérémie
 * le 09/12) : chiffres du coin d'un guide (gestes à 15 km sur 90 jours, calcul
 * de nuit, vue public_coin_stats) et saison (objectif = gestes des 3 mois
 * d'avant + 2, 3 au moins). Le mot « tampon » reste hors des textes (décision
 * du 09/12) : on parle de gestes, les cercles encrés le montrent.
 */
import { cityOf } from "@/lib/cityGrammar";

export const COIN_RADIUS_KM = 15;
/** En dessous, l'invitation remplace les chiffres. */
export const COIN_MIN_GESTURES = 3;
/** Au-delà, les cercles laissent la place à « N sur M ». */
export const COIN_MAX_CIRCLES = 12;

export interface CoinStats {
  guide_slug: string;
  city: string;
  region: string;
  window_from: string;
  window_to: string;
  gardes: number;
  coups_de_main: number;
  sorties: number;
  balades: number;
  questions: number;
  nouveaux: number;
  gestes: number;
  season_start: string;
  season_target: number;
  season_done: number;
  season_reached: boolean;
}

export interface MyCoin {
  guide_slug: string;
  city: string;
  region: string;
  season_start: string;
  season_target: number;
  season_done: number;
  season_reached: boolean;
  mine: number;
  season_stamp: boolean;
}

export const COIN_COLUMNS =
  "guide_slug,city,region,window_from,window_to,gardes,coups_de_main,sorties,balades,questions,nouveaux,gestes,season_start,season_target,season_done,season_reached";

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

function parts(iso: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  if (!m) return null;
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
}

function dayLabel(p: { y: number; m: number; d: number }, withYear: boolean): string {
  const day = p.d === 1 ? "1er" : String(p.d);
  return `${day} ${MONTHS[p.m - 1]}${withYear ? ` ${p.y}` : ""}`;
}

/** « du 10 septembre au 9 décembre 2026 » (l'année du début seulement si elle diffère). */
export function coinDateLine(from: string, to: string): string {
  const a = parts(from);
  const b = parts(to);
  if (!a || !b) return "";
  return `du ${dayLabel(a, a.y !== b.y)} au ${dayLabel(b, true)}`;
}

/** Nom de la saison : « hiver 2026-2027 », « printemps 2027 ». */
export function seasonName(seasonStart: string): string {
  const p = parts(seasonStart);
  if (!p) return "";
  if (p.m === 12) return `hiver ${p.y}-${p.y + 1}`;
  if (p.m === 3) return `printemps ${p.y}`;
  if (p.m === 6) return `été ${p.y}`;
  return `automne ${p.y}`;
}

/** « Cet hiver », « Ce printemps », « Cet été », « Cet automne ». */
export function seasonThis(seasonStart: string): string {
  const name = seasonName(seasonStart).split(" ")[0];
  return name === "printemps" ? "Ce printemps" : `Cet ${name}`;
}

/** Cachet court de la saison : « HIVER 26-27 », « ÉTÉ 27 ». */
export function seasonPostmark(seasonStart: string): string {
  const p = parts(seasonStart);
  if (!p) return "";
  const yy = (y: number) => String(y).slice(2);
  const name = seasonName(seasonStart).split(" ")[0].toUpperCase();
  return p.m === 12 ? `${name} ${yy(p.y)}-${yy(p.y + 1)}` : `${name} ${yy(p.y)}`;
}

const plural = (n: number, one: string, many: string) => (n > 1 ? many : one);

/** Chiffres à afficher, dans l'ordre de la maquette, sans les zéros. */
export function coinFigures(s: Pick<CoinStats, "gardes" | "coups_de_main" | "sorties" | "balades" | "questions" | "nouveaux">): Array<{ key: string; n: number; label: string }> {
  return [
    { key: "gardes", n: s.gardes, label: plural(s.gardes, "garde", "gardes") },
    { key: "coups_de_main", n: s.coups_de_main, label: plural(s.coups_de_main, "coup de main", "coups de main") },
    { key: "sorties", n: s.sorties, label: plural(s.sorties, "sortie", "sorties") },
    { key: "balades", n: s.balades, label: plural(s.balades, "balade", "balades") },
    { key: "questions", n: s.questions, label: plural(s.questions, "question", "questions") },
    { key: "nouveaux", n: s.nouveaux, label: plural(s.nouveaux, "nouveau membre", "nouveaux membres") },
  ].filter((f) => f.n > 0);
}

export function coinShown(s: Pick<CoinStats, "gestes"> | null | undefined): boolean {
  return !!s && s.gestes >= COIN_MIN_GESTURES;
}

/** Phrase lue par les robots et les lecteurs d'écran, datée. */
export function coinSentence(s: CoinStats): string {
  const figs = coinFigures(s).map((f) => `${f.n} ${f.label}`);
  const list = figs.length > 1 ? `${figs.slice(0, -1).join(", ")} et ${figs[figs.length - 1]}` : figs[0] ?? "";
  return `${coinDateLine(s.window_from, s.window_to).replace(/^du/, "Du")}, à ${COIN_RADIUS_KM} km ${cityOf(s.city)} : ${list}.`;
}

const SEASON_ARTICLE: Record<string, { le: string; du: string }> = {
  hiver: { le: "l'hiver", du: "de l'hiver" },
  printemps: { le: "le printemps", du: "du printemps" },
  été: { le: "l'été", du: "de l'été" },
  automne: { le: "l'automne", du: "de l'automne" },
};

export function seasonTitle(s: Pick<CoinStats, "season_start" | "season_target">): string {
  // Lot GUIDE2 : le titre dit que c'est un objectif, et qu'il se fait à plusieurs.
  const season = seasonName(s.season_start).split(" ")[0];
  const art = SEASON_ARTICLE[season] ?? SEASON_ARTICLE.hiver;
  return `Objectif ${art.du} : ${s.season_target} gestes à plusieurs`;
}

export const SEASON_HOW =
  "Une annonce, un coup de main, une sortie ou une balade à moins de 15 km : un cercle se remplit. Objectif atteint : 20 points et le timbre de la saison pour chaque membre qui a participé.";


/** Phrase en italique sous les cercles. */
export function seasonWhisper(s: Pick<CoinStats, "season_start" | "season_target" | "season_done" | "season_reached" | "city">): string {
  const season = seasonName(s.season_start).split(" ")[0];
  const art = SEASON_ARTICLE[season] ?? SEASON_ARTICLE.hiver;
  if (s.season_reached || s.season_done >= s.season_target) return `Le coin ${cityOf(s.city)} a fait son ${season}.`;
  if (s.season_done === 0) return `Le premier geste ${art.du} attend quelqu'un.`;
  const left = s.season_target - s.season_done;
  return `Encore ${left} ${plural(left, "geste", "gestes")} pour boucler ${art.le}.`;
}

/** Phrase du tableau de bord quand le membre a déjà compté. */
export function myCoinLine(c: MyCoin): string | null {
  if (c.season_stamp) {
    return `+20 points et le timbre « ${c.city}, ${seasonName(c.season_start)} » sont à vous.`;
  }
  if (c.mine > 0) {
    return c.mine > 1 ? `${c.mine} de ces gestes sont les vôtres.` : "Un de ces gestes est le vôtre.";
  }
  return null;
}

export function seasonCircles(target: number, done: number): { total: number; filled: number } | null {
  if (target > COIN_MAX_CIRCLES || target <= 0) return null;
  return { total: target, filled: Math.max(0, Math.min(done, target)) };
}

export function shareWalkHref(guideSlug: string): string {
  return `/balades/partager?ville=${encodeURIComponent(guideSlug)}`;
}

export const PROPOSE_OUTING_HREF = "/sorties/proposer";
