/**
 * Lot POST2 : garde-fous de la relecture d'un mot de candidature par Alma.
 *
 * Alma corrige ou reformule ce que le gardien a écrit. Une version qui ajoute un chiffre, une
 * date, une disponibilité, un animal, une expérience ou une promesse absents du mot est refusée.
 * Module pur, testé par vitest (src/__tests__/post2/).
 */

export const NOTE_MIN = 40;
export const NOTE_MAX = 2000;

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[’`]/g, "'");
const words = (s: string) => norm(s).match(/[a-z0-9]+/g) ?? [];

const NUMBERS: Record<string, string> = {
  deux: "2", trois: "3", quatre: "4", cinq: "5", six: "6", sept: "7", huit: "8", neuf: "9", dix: "10", onze: "11", douze: "12",
  treize: "13", quatorze: "14", quinze: "15", seize: "16", vingt: "20", trente: "30", quarante: "40", cinquante: "50", soixante: "60", cent: "100", mille: "1000",
};

/** Familles de faits : un mot de la version doit avoir un parent de la même ligne dans l'original. */
const FACTS: RegExp[] = [
  /^(dispo|disponib\w*|libres?|disponibilites?)$/,
  /^(ans?|annees?)$/, /^mois$/, /^(semaines?|weekends?|week)$/,
  /^(chiens?|chiots?|chiennes?)$/, /^(chats?|chatons?|chattes?|felins?)$/, /^(cheval|chevaux|poneys?|anes?)$/,
  /^(poules?|poulaillers?|volailles?)$/, /^(oiseaux?|perroquets?)$/, /^(lapins?|rongeurs?|hamsters?)$/, /^(chevres?|moutons?|brebis)$/, /^(poissons?|aquariums?)$/, /^(animal|animaux|compagnons?)$/,
  /^experiences?$|^experimente\w*$/, /^(habitue\w*|habitudes?)$/, /^(profession\w*|metiers?|diplome\w*|formation)$/, /^(veterinaires?|soins?|soigner|medicaments?|traitements?)$/,
  /^(couple|conjoint\w*|mari|epoux|epouse|femme|compagne)$/, /^(famille|enfants?|fils|filles?)$/, /^(retrait\w*)$/, /^(teletravail\w*|travail\w*)$/,
  /^(voitures?|vehicules?|conduire|permis)$/, /^(trains?|cars?|bus|velos?)$/,
  /^(jardins?|jardinage|jardiner|potagers?)$/, /^(plantes?|arros\w*|fleurs?)$/, /^(photos?|videos?|nouvelles)$/, /^(balad\w*|promen\w*|randonn\w*|marche\w*)$/,
  /^(references?|avis|recommand\w*)$/, /^(serieu\w*|responsab\w*|fiables?|fiabilite|ponctuel\w*|discret\w*|soigneu\w*|respectueu\w*|confiance)$/,
  /^(calmes?|passion\w*|ador\w*)$/, /^(gratuit\w*|argent|euros?|payer|paiement)$/,
  /^(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)$/,
  /^(lundis?|mardis?|mercredis?|jeudis?|vendredis?|samedis?|dimanches?)$/, /^(matins?|matinees?|soirs?|soirees?|nuits?)$/,
];
/** Dans ces familles, un mot n'en remplace pas un autre : février ne devient pas mars. */
const EXACT = new Set([FACTS.length - 3, FACTS.length - 2]);

const NEGATION = /^(pas|jamais|aucune?|rien|sans|ni)$/;
const count = (s: string, re: RegExp) => words(s).filter((w) => re.test(w)).length;

/** Écart d'une lettre ou deux : « manque » et « manquent », « garder » et « gardé ». */
function close(a: string, b: string): boolean {
  if (a === b) return true;
  const n = Math.min(a.length, b.length);
  if (n >= 4 && a.slice(0, Math.max(4, n - 2)) === b.slice(0, Math.max(4, n - 2))) return true;
  if (Math.abs(a.length - b.length) > 2 || n < 4) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length] <= (n >= 7 ? 2 : 1);
}

/** Motif de refus d'une version, ou null quand elle ne dit rien de plus que l'original. */
export function reworkRefusal(original: string, version: string): string | null {
  const v = version.trim();
  if (!v) return "vide";
  if (v.length > original.trim().length * 1.4 + 20) return "trop_long";
  if (v.length < original.trim().length * 0.55) return "trop_court";
  if (/https?:|www\.|\S@\S/i.test(v) && !/https?:|www\.|\S@\S/i.test(original)) return "contact";

  const from = words(original);
  const to = words(v);
  const numbers = (list: string[]) => new Set(list.map((w) => NUMBERS[w] ?? w).filter((w) => /\d/.test(w)));
  const known = numbers(from);
  for (const n of numbers(to)) if (!known.has(n)) return "chiffre";

  for (let i = 0; i < FACTS.length; i++) {
    for (const w of to) {
      if (!FACTS[i].test(w)) continue;
      if (!from.some((o) => (EXACT.has(i) ? o.replace(/s$/, "") === w.replace(/s$/, "") : FACTS[i].test(o)) || close(o, w))) return "fait_ajoute";
    }
  }
  // « Je n'ai pas de voiture » ne devient pas « j'ai une voiture », ni l'inverse.
  if (count(original, NEGATION) !== count(v, NEGATION)) return "negation";
  // Un nom propre (ville, personne, animal) vient forcément du mot. Le premier mot d'une phrase n'en est pas un.
  for (const m of v.matchAll(/[\p{L}\d,;:'’)»-]\s*[ '’]([\p{Lu}][\p{L}-]{2,})/gu)) {
    const parts = words(m[1]);
    if (!parts.every((p) => from.some((o) => close(o, p)))) return "nom_ajoute";
  }
  // Une reformulation garde les mots du gardien : au-delà d'un tiers de mots nouveaux, ce n'est plus son texte.
  const content = to.filter((w) => w.length >= 5);
  const fresh = content.filter((w) => !from.some((o) => close(o, w)));
  if (fresh.length > Math.max(2, content.length * 0.34)) return "autre_texte";
  return null;
}

/** La fenêtre demande déjà les dates, qui vient et comment ; et Alma ne commente pas le mot. */
const ALREADY_ASKED = /\b(disponib\w*|dispos?|libres?|dates?|periodes?|voitures?|trains?|vous (mentionnez|dites|ecrivez|parlez))\b|\bcombien (de personnes|serez)\b/;

/** Une seule question, tirée d'un passage réel des attentes de l'annonce ; sinon rien. */
export function groundedQuestion(question: unknown, quote: unknown, expectations: string): string | null {
  if (typeof question !== "string" || typeof quote !== "string") return null;
  const q = question.replace(/[—–]/g, ",").trim();
  const source = quote.trim();
  if (q.length < 10 || q.length > 160 || !q.endsWith("?") || (q.match(/\?/g) ?? []).length > 1) return null;
  if (/https?:|www\.|@|\d{6,}/i.test(q)) return null;
  if (ALREADY_ASKED.test(norm(q))) return null;
  const flat = (s: string) => words(s).join(" ");
  return flat(source).length >= 6 && flat(expectations).includes(flat(source)) ? q : null;
}
