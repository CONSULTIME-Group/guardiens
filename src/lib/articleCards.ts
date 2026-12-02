/**
 * Directive :::cartes des articles (lot ART4, 02/12/2026, demande de Jérémie :
 * « ça aurait été plus joli d'avoir les cartes en visuel »).
 *
 * Une ligne par rangée : « Titre | A♠ K♠ Q♠ J♠ 10♠ | précision facultative ».
 * Une carte s'écrit rang puis couleur (♠ ♥ ♦ ♣, ou s h d c), « ? » pour une
 * carte cachée. Le rendu est du HTML simple (aucune image), lisible par les
 * lecteurs d'écran grâce à un texte masqué qui nomme chaque carte.
 */

const SUITS: Record<string, { symbol: string; name: string; red: boolean }> = {
  "♠": { symbol: "♠", name: "pique", red: false },
  "♣": { symbol: "♣", name: "trèfle", red: false },
  "♥": { symbol: "♥", name: "cœur", red: true },
  "♦": { symbol: "♦", name: "carreau", red: true },
  s: { symbol: "♠", name: "pique", red: false },
  c: { symbol: "♣", name: "trèfle", red: false },
  h: { symbol: "♥", name: "cœur", red: true },
  d: { symbol: "♦", name: "carreau", red: true },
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
  suit: { symbol: string; name: string; red: boolean } | null;
  hidden: boolean;
  label: string;
}

export function parseCard(token: string): ParsedCard | null {
  const t = token.trim();
  if (t === "?") return { rank: "?", suit: null, hidden: true, label: "carte cachée" };
  const m = t.match(/^(10|[2-9AKQJ])([♠♣♥♦shdc])$/);
  if (!m) return null;
  const suit = SUITS[m[2]];
  return { rank: m[1], suit, hidden: false, label: `${RANK_NAMES[m[1]]} de ${suit.name}` };
}

function cardHtml(card: ParsedCard): string {
  if (card.hidden) return '<span class="article-card article-card-hidden" aria-hidden="true"></span>';
  const color = card.suit!.red ? " article-card-red" : "";
  return `<span class="article-card${color}" aria-hidden="true"><span class="article-card-rank">${card.rank}</span><span class="article-card-suit">${card.suit!.symbol}</span></span>`;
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
      rows.push(
        `<div class="article-cards-row"><div class="article-cards-text"><span class="article-cards-title">${escapeHtml(title)}</span>${note}</div><div class="article-cards-hand" role="img" aria-label="${escapeHtml(spoken)}">${valid.map(cardHtml).join("")}</div></div>`,
      );
    }
    if (!rows.length) return match;
    return `<div class="article-cards">${rows.join("")}</div>`;
  });
}
