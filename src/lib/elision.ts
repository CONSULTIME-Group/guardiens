/** « que Pascal », « qu'Aurélie » : élision devant une voyelle (prénoms, textes du site). */
const VOWEL_START = /^[aeiouyàâäéèêëîïôöùûüœæ]/i;
export function queElide(word: string): string {
  const w = (word ?? "").trim();
  return VOWEL_START.test(w) ? `qu'${w}` : `que ${w}`;
}
