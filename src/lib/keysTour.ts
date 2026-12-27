/**
 * Lot LANC1 (13/12/2026, maquettes « Lancement du 13/12 » du canevas
 * https://claude.ai/artifact/HPTAbXTZHBwaj1A5VYftdR, « Ok go » de Jérémie) :
 * visite guidée du centre de récompenses, commentée par Alma.
 * Une étape dont le bloc est absent se saute toute seule.
 */
export const TOUR_PARAM = "visite";
export const TOUR_PATH = "/recompenses";
export const TOUR_HREF = `${TOUR_PATH}?${TOUR_PARAM}=1`;

export interface TourStep {
  key: string;
  /** Sélecteurs essayés dans l'ordre, le premier présent sert de cible. */
  targets: string[];
  title: string;
  text: string;
}

/** Les étapes, dans l'ordre de la page. Le défi du coin se montre quand il a démarré. */
export function tourSteps(level: number): TourStep[] {
  const first = (level || 1) <= 1;
  return [
    first
      ? { key: "cle", targets: ['[data-tour="grade"]'], title: "Votre clé", text: "Elle se complète sous vos yeux : la clé, le ruban, puis votre nom. Votre premier geste confirmé inscrit votre nom." }
      : { key: "cle", targets: ['[data-tour="grade"]'], title: "Votre grade", text: "Il s'affiche à côté de votre prénom : sur votre profil, vos annonces et vos candidatures. Les barres montrent le chemin vers la clé suivante." },
    {
      key: "prochain-pas",
      targets: ['[data-testid="next-step"]'],
      title: "Votre prochain pas",
      text: "Un seul geste à la fois, choisi pour vous, avec ses points. Un bouton, et vous y êtes.",
    },
    {
      key: "six-cles",
      targets: ['[data-testid="six-cles"]'],
      title: "Les six clés",
      text: "De Nouvelle tête à Maire de cœur, et ce que chacune demande. La vôtre est signalée.",
    },
    {
      key: "cartes",
      targets: ['[data-testid="cards-section"]'],
      title: "Vos cartes",
      text: "Une carte pour chaque première fois. Vous en choisissez trois à montrer sur votre profil.",
    },
    {
      key: "coin",
      targets: ['[data-testid="rewards-row-coin"]'],
      title: "Le défi du coin",
      text: "Un objectif à plusieurs, à 15 km autour de vous. Quand le coin l'atteint, chaque participant reçoit 20 points et le timbre de la saison.",
    },
    {
      key: "collection",
      targets: ['[data-tour="collection"]'],
      title: "Votre collection",
      text: "Vos animaux gardés, vos communes et le guide des points. Touchez une ligne pour l'ouvrir.",
    },
  ];
}

/** Garde les étapes dont la cible existe dans la page. */
export function presentSteps(steps: TourStep[], has: (selector: string) => boolean): Array<TourStep & { target: string }> {
  const out: Array<TourStep & { target: string }> = [];
  for (const s of steps) {
    const target = s.targets.find((t) => has(t));
    if (target) out.push({ ...s, target });
  }
  return out;
}

export const TOUR_EYEBROW = (i: number, n: number) => `Alma vous fait visiter · ${i} sur ${n}`;
export const TOUR_NEXT = "Suivant";
export const TOUR_DONE = "Terminer";
export const TOUR_BACK = "Retour";
export const TOUR_SKIP = "Passer la visite";
export const TOUR_END_TITLE = "Vous savez tout";
export const TOUR_END_TEXT = "Votre centre de récompenses vous attend dans le menu, près de votre photo. La visite se relance depuis le bas de la page.";
export const TOUR_END_STAY = "Rester sur la page";
export const TOUR_RELAUNCH = "Revoir la visite avec Alma";

/** Bouton de fin : le prochain pas du membre. */
export const TOUR_END_ACTION = { label: "Voir mon prochain pas", target: '[data-testid="next-step"]' };

/**
 * Zone éclairée : la cible, rognée pour laisser la place à la bulle.
 * Au téléphone la bulle occupe le bas de l'écran.
 */
export function spotlightRect(
  r: { top: number; left: number; width: number; height: number },
  vw: number,
  vh: number,
  bubbleH: number,
  mobile: boolean,
): { top: number; left: number; width: number; height: number } {
  const pad = 6;
  const top = Math.max(8, r.top - pad);
  const left = Math.max(4, r.left - pad);
  const width = Math.min(vw - left - 4, r.width + pad * 2);
  const floor = mobile ? vh - bubbleH - 12 : vh - 8;
  const height = Math.max(40, Math.min(r.height + pad * 2, floor - top));
  return { top, left, width, height };
}

/** Place de la bulle à l'ordinateur : sous la zone si la place suffit, au-dessus sinon, sinon à droite. */
export function bubblePlacement(
  s: { top: number; left: number; width: number; height: number },
  vw: number,
  vh: number,
  bw: number,
  bh: number,
): { top: number; left: number; side: "below" | "above" | "inside" } {
  const left = Math.min(Math.max(16, s.left + 24), vw - bw - 16);
  if (s.top + s.height + 16 + bh <= vh - 8) return { top: s.top + s.height + 16, left, side: "below" };
  if (s.top - 16 - bh >= 8) return { top: s.top - 16 - bh, left, side: "above" };
  return { top: Math.max(8, vh - bh - 24), left: Math.max(16, vw - bw - 32), side: "inside" };
}
