/**
 * Logique pure de la fiche /races/:slug (lot RACE1, audit du 29/11/2026).
 *
 * - H1 neutre en genre et en nombre : « Poules marans », « Écaille de
 *   tortue » ou « Akita inu » se lisent tous correctement.
 * - Meta description écrite, jamais un extrait coupé de sitter_tips (qui
 *   donnait « Chien de race Berger créole… » coupé en plein mot, ou du gras
 *   markdown).
 * - Le corps markdown ne porte jamais son propre H1 : la page a déjà le sien.
 *
 * Testé dans src/__tests__/race1/breed-page-model.test.ts.
 */

export const BREED_META_MAX = 155;

/** « Berger créole » : majuscule initiale, le reste tel quel. */
export const capitalizeBreed = (breed: string): string => {
  const trimmed = breed.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

/** H1 de la fiche, nom de la race en tête (c'est ce que les gens tapent). */
export const buildBreedH1 = (breedCap: string): string =>
  `${breedCap} : guide de garde à domicile`;

/**
 * Meta description, neutre en genre et en nombre, toujours sous 155
 * caractères. Forme courte quand le nom de race est long.
 */
export const buildBreedMetaDescription = (breedCap: string): string => {
  const long = `${breedCap} : caractère, besoins, santé et conseils de garde à domicile, pour les propriétaires comme pour les gardiens.`;
  if (long.length <= BREED_META_MAX) return long;
  const short = `${breedCap} : caractère, besoins, santé et conseils de garde à domicile.`;
  if (short.length <= BREED_META_MAX) return short;
  return `${breedCap} : conseils de garde à domicile.`.slice(0, BREED_META_MAX);
};

/**
 * Retire un titre de niveau 1 en tête du markdown (3 fiches générées en
 * portaient un, d'où deux H1 dans la page). Les H1 plus bas sont rétrogradés
 * en H2 pour la même raison.
 */
export const stripMarkdownH1 = (markdown: string): string =>
  markdown
    .replace(/^\s*#[ \t]+[^\n]*\n+/, "")
    .replace(/^#[ \t]+/gm, "## ");

/** Date ISO fiable ou null, pour datePublished et dateModified. */
export const toIsoDate = (value: string | null | undefined): string | null => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

/**
 * Lot RACE6 : coupe le corps de la fiche juste avant « Erreurs classiques à
 * éviter », pour y glisser l'appel à publier après les conseils pratiques.
 * Rend null quand le titre manque : l'appel reste alors seulement en bas.
 */
export const splitBeforeMistakes = (markdown: string): [string, string] | null => {
  // Lot RACE2 : les fiches réécrites n'ont plus « Erreurs classiques » ;
  // l'appel se place alors avant la FAQ.
  const m =
    /\n##[ \t]+Erreurs classiques/i.exec(markdown) ??
    /\n##[ \t]+Questions fréquentes/i.exec(markdown);
  if (!m || m.index < 200) return null;
  return [markdown.slice(0, m.index), markdown.slice(m.index + 1)];
};

/**
 * Lot RACE2 : un bloc « :::faq … ::: » s'affiche en questions lisibles
 * (titres de niveau 3), même format que les articles du journal ; le
 * JSON-LD FAQPage se lit sur le texte brut par parseFaqFromMarkdown.
 */
export const renderFaqBlocks = (markdown: string): string =>
  markdown.replace(/:::faq[^\n]*\n([\s\S]*?):::/g, (_all, body: string) =>
    body
      .split("\n")
      .map((line) => {
        const q = line.trim().match(/^\*\*(.+?)\*\*\s*$/);
        return q ? `### ${q[1].trim()}` : line;
      })
      .join("\n"),
  );
