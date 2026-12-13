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

const FIRST_GESTURE: TourStep = {
  key: "premier-geste",
  targets: ['[data-testid="first-gesture"]'],
  title: "Votre premier geste confirmé",
  text: "Le chemin le plus court vers votre première clé, choisi pour vous. Un geste confirmé, et vous devenez Visage connu.",
};

const NEXT_KEY: TourStep = {
  key: "cle-suivante",
  targets: ['[data-testid="grade-criteria"]'],
  title: "Ce qui vous manque pour la clé suivante",
  text: "Des points et des gestes confirmés. Chaque ligne se remplit au fil de vos gardes, coups de main, sorties et balades.",
};

/** Les sept étapes, dans l'ordre de la page. Au grade 1, l'étape 2 regarde le premier geste. */
export function tourSteps(level: number): TourStep[] {
  return [
    {
      key: "grade",
      targets: ['[data-tour="grade"]', '[data-testid="grade-card"]'],
      title: "Votre grade",
      text: "Il s'affiche à côté de votre prénom : sur votre profil, vos annonces et vos candidatures. Il monte avec vos points et vos gestes confirmés.",
    },
    (level || 1) <= 1 ? FIRST_GESTURE : NEXT_KEY,
    {
      key: "semaine",
      targets: ['[data-testid="carnet-week"]', '[data-testid="rewards-week"]'],
      title: "Cette semaine",
      text: "Chaque lundi, des gestes choisis près de chez vous, avec leurs points. Un bouton, et vous y êtes.",
    },
    {
      key: "coin",
      targets: ['[data-testid="carnet-coin"]'],
      title: "Le défi du coin",
      text: "Un objectif à plusieurs, à 15 km autour de vous. Quand le coin l'atteint, chaque participant reçoit 20 points et le timbre de la saison.",
    },
    {
      key: "collection",
      targets: ['[data-tour="collection"]', '[data-testid="rewards-album"]'],
      title: "Votre collection",
      text: "Chaque animal gardé, chaque commune, chaque première fois. Votre collection se remplit toute seule, au fil de vos gestes.",
    },
    {
      key: "trousseau",
      targets: ['[data-testid="trousseau"]'],
      title: "Le trousseau",
      text: "Les six clés, de Nouvelle tête à Maire de cœur, et ce que chacune demande. La vôtre est surlignée.",
    },
    {
      key: "recompenses",
      targets: ['[data-testid="rewards-soon"]'],
      title: "De vraies récompenses arrivent",
      text: "Nous préparons des récompenses pour les membres engagés. Vos points comptent dès aujourd'hui.",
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
export const TOUR_END_TEXT = "Votre centre de récompenses vous attend dans le menu, près de votre photo. La visite se relance depuis le haut de la page.";
export const TOUR_END_STAY = "Rester sur la page";
export const TOUR_RELAUNCH = "Revoir la visite avec Alma";

/** Bouton de fin : au grade 1, le premier geste ; ensuite, la semaine. */
export function tourEndAction(level: number): { label: string; target: string } {
  return (level || 1) <= 1
    ? { label: "Choisir mon premier geste", target: '[data-testid="first-gesture"]' }
    : { label: "Voir les gestes de la semaine", target: '[data-testid="rewards-week"]' };
}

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
