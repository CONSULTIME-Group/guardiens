/**
 * Lot HOME1 (29/11/2026) : affichage des avis de la home (« Ils l'ont vécu »).
 * Le texte des avis reste celui du membre ; seuls la longueur, les espaces,
 * et la casse des prénoms et des villes sont mis en forme à l'affichage.
 */

/** Longueur maximale d'un avis sur une carte de la home. */
export const PROOF_EXCERPT_MAX = 320;

const tidy = (text: string) =>
  text
    .replace(/\s+/g, " ")
    // « stressés.Christophe » : espace après un point collé à une majuscule.
    .replace(/([.!?])(\p{Lu})/gu, "$1 $2")
    .trim();

/**
 * Raccourcit un avis de plus de `max` caractères : il s'arrête sur la dernière
 * phrase complète quand elle tient dans la seconde moitié de l'extrait, sinon
 * au dernier mot entier, suivi de « … ». Un avis plus court est rendu tel
 * quel, espaces resserrés.
 */
export function proofExcerpt(text: string, max: number = PROOF_EXCERPT_MAX): string {
  const clean = tidy(text ?? "");
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max + 1);
  const sentenceEnds = [...cut.matchAll(/[.!?](?= )/g)].map((m) => (m.index ?? 0) + 1);
  const lastSentence = sentenceEnds.length ? sentenceEnds[sentenceEnds.length - 1] : 0;
  if (lastSentence >= max * 0.5) return cut.slice(0, lastSentence);
  const lastSpace = cut.lastIndexOf(" ");
  const base = (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : clean.slice(0, max)).replace(/[\s,;:.!?…(«»"'-]+$/u, "");
  return `${base}…`;
}

/** Petits mots qui restent en minuscules au milieu d'un nom de lieu ou d'un couple de prénoms. */
const PARTICLES = new Set(["de", "du", "des", "la", "le", "les", "sur", "sous", "en", "et", "lès", "aux", "au"]);

const capitalize = (word: string) => word.charAt(0).toLocaleUpperCase("fr") + word.slice(1).toLocaleLowerCase("fr");

/**
 * Remet en forme un prénom ou une ville saisis tout en minuscules ou tout en
 * capitales (« cécile », « CARHAIX PLOUGUER », « Saint vulbas »). Un mot déjà
 * en casse mixte (« McDonald ») est laissé tel quel.
 */
export function displayName(value: string | null | undefined): string {
  const clean = (value ?? "").replace(/\s+/g, " ").trim();
  let index = 0;
  return clean.replace(/[\p{L}']+/gu, (word) => {
    const first = index === 0;
    index += 1;
    const lower = word.toLocaleLowerCase("fr");
    const upper = word.toLocaleUpperCase("fr");
    const uniform = word === lower || word === upper;
    if (!uniform) return word;
    if (!first && PARTICLES.has(lower)) return lower;
    return capitalize(word);
  });
}
