/**
 * Directive :::cartes des articles (lot ART4, 02/12/2026, demande de Jérémie :
 * « mets des vraies cartes, ce serait plus joli »).
 *
 * Une ligne par rangée : « Titre | A♠ K♠ ~Q♦ | précision | 85 ».
 * - Une carte s'écrit rang puis couleur (♠ ♥ ♦ ♣, ou s h d c), « ? » pour une
 *   carte cachée. Un « ~ » devant une carte l'estompe : c'est une carte
 *   d'appoint, qui ne fait pas partie de la combinaison montrée.
 * - Le quatrième champ, facultatif, est un pourcentage (0 à 100) dessiné en barre.
 * Le rendu est du HTML et du SVG en ligne (aucune image), lisible par les
 * lecteurs d'écran grâce à un libellé qui nomme chaque carte.
 */

type SuitKey = "s" | "h" | "d" | "c";

const SUITS: Record<string, { key: SuitKey; name: string; red: boolean }> = {
  "♠": { key: "s", name: "pique", red: false },
  "♣": { key: "c", name: "trèfle", red: false },
  "♥": { key: "h", name: "cœur", red: true },
  "♦": { key: "d", name: "carreau", red: true },
  s: { key: "s", name: "pique", red: false },
  c: { key: "c", name: "trèfle", red: false },
  h: { key: "h", name: "cœur", red: true },
  d: { key: "d", name: "carreau", red: true },
};

const RANK_NAMES: Record<string, string> = {
  A: "as",
  K: "roi",
  Q: "dame",
  J: "valet",
  "10": "dix",
  "9": "neuf",
  "8": "huit",
  "7": "sept",
  "6": "six",
  "5": "cinq",
  "4": "quatre",
  "3": "trois",
  "2": "deux",
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface ParsedCard {
  rank: string;
  suit: { key: SuitKey; name: string; red: boolean } | null;
  hidden: boolean;
  dim: boolean;
  label: string;
}

export function parseCard(token: string): ParsedCard | null {
  let t = token.trim();
  const dim = t.startsWith("~");
  if (dim) t = t.slice(1);
  if (t === "?") return { rank: "?", suit: null, hidden: true, dim, label: "carte cachée" };
  const m = t.match(/^(10|[2-9AKQJ])([♠♣♥♦shdc])$/);
  if (!m) return null;
  const suit = SUITS[m[2]];
  return { rank: m[1], suit, hidden: false, dim, label: `${RANK_NAMES[m[1]]} de ${suit.name}` };
}

/** Symboles des couleurs, dessinés dans une boîte de 20 x 20. */
function suitShape(key: SuitKey): string {
  switch (key) {
    case "h":
      return '<path d="M10 18.5C3 13 0.5 8.5 3.2 4.2 5.6 0.8 9.2 1.6 10 5.4 10.8 1.6 14.4 0.8 16.8 4.2 19.5 8.5 17 13 10 18.5Z"/>';
    case "d":
      return '<path d="M10 0.8 18 10 10 19.2 2 10Z"/>';
    case "s":
      return '<path d="M10 0.8C10 0.8 1 8 1.8 13 2.5 17 7.6 16.8 9 13.6 9 16.2 8.4 18 6.8 19.2H13.2C11.6 18 11 16.2 11 13.6 12.4 16.8 17.5 17 18.2 13 19 8 10 0.8 10 0.8Z"/>';
    default:
      return '<circle cx="10" cy="5.6" r="4.3"/><circle cx="5" cy="11.8" r="4.3"/><circle cx="15" cy="11.8" r="4.3"/><path d="M9 12 7.8 19.2H12.2L11 12Z"/>';
  }
}

function pip(key: SuitKey, cx: number, cy: number, size: number, flip: boolean): string {
  const s = size / 20;
  const rot = flip ? `rotate(180 ${cx} ${cy}) ` : "";
  return `<g transform="${rot}translate(${(cx - size / 2).toFixed(2)} ${(cy - size / 2).toFixed(2)}) scale(${s.toFixed(3)})">${suitShape(key)}</g>`;
}

const COL = { l: 22, c: 35, r: 48 };
const ROW4 = [26, 41.7, 56.3, 72];

/** Positions des symboles au centre d'une carte numérotée, comme sur un vrai jeu. */
function pipLayout(rank: string): Array<[number, number]> {
  const mid = 49;
  switch (rank) {
    case "2":
      return [[COL.c, 26], [COL.c, 72]];
    case "3":
      return [[COL.c, 26], [COL.c, mid], [COL.c, 72]];
    case "4":
      return [[COL.l, 26], [COL.r, 26], [COL.l, 72], [COL.r, 72]];
    case "5":
      return [[COL.l, 26], [COL.r, 26], [COL.c, mid], [COL.l, 72], [COL.r, 72]];
    case "6":
      return [[COL.l, 26], [COL.r, 26], [COL.l, mid], [COL.r, mid], [COL.l, 72], [COL.r, 72]];
    case "7":
      return [[COL.l, 26], [COL.r, 26], [COL.c, 37.5], [COL.l, mid], [COL.r, mid], [COL.l, 72], [COL.r, 72]];
    case "8":
      return [[COL.l, 26], [COL.r, 26], [COL.c, 37.5], [COL.l, mid], [COL.r, mid], [COL.c, 60.5], [COL.l, 72], [COL.r, 72]];
    case "9":
      return [
        ...ROW4.flatMap((y): Array<[number, number]> => [[COL.l, y], [COL.r, y]]),
        [COL.c, mid],
      ];
    default:
      return [
        ...ROW4.flatMap((y): Array<[number, number]> => [[COL.l, y], [COL.r, y]]),
        [COL.c, 33.8],
        [COL.c, 64.2],
      ];
  }
}

function cardFaceSvg(card: ParsedCard): string {
  const key = card.suit!.key;
  const rank = card.rank;
  const small = (flip: boolean) => {
    const x = 11;
    const rot = flip ? ' transform="rotate(180 35 49)"' : "";
    const fs = rank === "10" ? 13 : 15;
    return `<g${rot}><text x="${x}" y="17" text-anchor="middle" font-size="${fs}" font-weight="700" font-family="Georgia,'Times New Roman',serif" class="article-card-ink">${rank}</text>${pip(key, x, 25, 9, false)}</g>`;
  };
  let center: string;
  if (rank === "A") {
    center = pip(key, 35, 49, 30, false);
  } else if (rank === "J" || rank === "Q" || rank === "K") {
    center = `<rect x="19" y="28" width="32" height="42" rx="3" class="article-card-frame" fill="none" stroke-width="1.4"/><text x="35" y="58" text-anchor="middle" font-size="26" font-weight="700" font-family="Georgia,'Times New Roman',serif" class="article-card-ink">${rank}</text>${pip(key, 25.5, 35, 8, false)}${pip(key, 44.5, 63, 8, true)}`;
  } else {
    const mid = 49;
    center = pipLayout(rank)
      .map(([x, y]) => pip(key, x, y, Number(rank) >= 7 ? 10.5 : 13, y > mid))
      .join("");
  }
  return `<svg class="article-card-svg" viewBox="0 0 70 98" aria-hidden="true" focusable="false"><rect x="1" y="1" width="68" height="96" rx="7" class="article-card-bg"/>${small(false)}${small(true)}${center}</svg>`;
}

function cardHtml(card: ParsedCard): string {
  const dim = card.dim ? " article-card-dim" : "";
  if (card.hidden) {
    return `<span class="article-card article-card-hidden${dim}" aria-hidden="true"><svg class="article-card-svg" viewBox="0 0 70 98" aria-hidden="true" focusable="false"><rect x="1" y="1" width="68" height="96" rx="7" class="article-card-bg"/><rect x="7" y="7" width="56" height="84" rx="4" class="article-card-back"/></svg></span>`;
  }
  const color = card.suit!.red ? " article-card-red" : "";
  return `<span class="article-card${color}${dim}" aria-hidden="true">${cardFaceSvg(card)}</span>`;
}

function barHtml(percent: number): string {
  const p = Math.max(0, Math.min(100, percent));
  return `<svg class="article-cards-bar" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="100" height="6" rx="3" class="article-cards-bar-track"/><rect width="${p}" height="6" rx="3" class="article-cards-bar-fill"/></svg>`;
}

/** Transforme chaque bloc :::cartes en rangées de cartes. Un bloc sans carte valide est laissé tel quel. */
export function transformCardBlocks(content: string): string {
  return content.replace(/:::cartes\s*\n([\s\S]*?):::/g, (match: string, inner: string) => {
    const rows: string[] = [];
    for (const raw of inner.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      const parts = line.split("|").map((p) => p.trim());
      const title = parts[0] ?? "";
      const tokens = (parts[1] ?? "").split(/\s+/).filter(Boolean);
      const cards = tokens.map(parseCard);
      if (!title || !tokens.length || cards.some((c) => c === null)) continue;
      const valid = cards as ParsedCard[];
      const spoken = valid.map((c) => c.label).join(", ");
      const note = parts[2] ? `<span class="article-cards-note">${escapeHtml(parts[2])}</span>` : "";
      const percent = parts[3] && /^\d{1,3}$/.test(parts[3]) ? barHtml(Number(parts[3])) : "";
      rows.push(
        `<div class="article-cards-row"><div class="article-cards-text"><span class="article-cards-title">${escapeHtml(title)}</span>${note}${percent}</div><div class="article-cards-hand" role="img" aria-label="${escapeHtml(spoken)}">${valid.map(cardHtml).join("")}</div></div>`,
      );
    }
    if (!rows.length) return match;
    return `<div class="article-cards">${rows.join("")}</div>`;
  });
}
