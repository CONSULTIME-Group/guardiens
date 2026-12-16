/**
 * Lot FICHE1 (15/12/2026, audit claude/lots/audit-fiche-annonce-gardien-15-decembre-2026.md,
 * maquettes « v8 · La fiche d'une annonce, vue par un gardien » du canevas
 * https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « ok go » de Jérémie).
 *
 * Une seule fiche pour une annonce : un gardien connecté qui n'a ni candidature,
 * ni invitation sur la garde, et dont le profil permet de postuler, lit la fiche
 * publique (/annonces/:id, structure LIS8) au lieu de l'ancienne fiche à onglets
 * (/sits/:id). Les autres états (candidature envoyée, gardien retenu, garde
 * confirmée, invitation, profil à compléter) restent sur /sits/:id.
 *
 * Interrupteur FICHE1_LIVE fermé : la fiche unique sert les admins (Jérémie et
 * Elisa) et l'aperçu ?fiche=1 ; ?fiche=off la retire pour l'onglet. Pour l'ouvrir
 * à tous, FICHE1_LIVE à vrai.
 */
export const FICHE1_LIVE = true;

export const FICHE1_PREVIEW_KEY = "guardiens_fiche1_preview";
export type Fiche1Preview = "on" | "off";

export function readFiche1Preview(): Fiche1Preview | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const param = new URLSearchParams(window.location.search).get("fiche");
    if (param !== null) {
      const value: Fiche1Preview = param === "off" || param === "0" ? "off" : "on";
      window.sessionStorage.setItem(FICHE1_PREVIEW_KEY, value);
    }
    const stored = window.sessionStorage.getItem(FICHE1_PREVIEW_KEY);
    if (stored === "on" || stored === "off") return stored;
  } catch {
    /* stockage indisponible : l'interrupteur décide */
  }
  return undefined;
}

export function fiche1Active(
  isAdmin: boolean,
  live: boolean = FICHE1_LIVE,
  preview: Fiche1Preview | undefined = readFiche1Preview(),
): boolean {
  if (preview === "on") return true;
  if (preview === "off") return false;
  return live || isAdmin;
}

/** Paramètres d'adresse qui demandent un geste propre à l'ancienne fiche. */
export const FICHE1_KEEP_PARAMS = ["postuler", "invitation", "view"] as const;

export function hasFiche1KeepParam(search: string): boolean {
  try {
    const params = new URLSearchParams(search);
    return FICHE1_KEEP_PARAMS.some((p) => params.has(p));
  } catch {
    return false;
  }
}

export interface Fiche1ViewerState {
  active: boolean;
  isOwner: boolean;
  sitStatus: string | null | undefined;
  hasApplication: boolean;
  hasInvitation: boolean;
  canApply: boolean;
  keepParam: boolean;
}

/** Vrai quand ce membre lit la fiche unique plutôt que l'ancienne fiche. */
export function fiche1UsesPublicSheet(s: Fiche1ViewerState): boolean {
  return (
    s.active &&
    !s.isOwner &&
    s.sitStatus === "published" &&
    !s.hasApplication &&
    !s.hasInvitation &&
    s.canApply &&
    !s.keepParam
  );
}

/* ── « À voir avec {prénom} » ─────────────────────────────────────────── */

const PLURAL: Record<string, string> = {
  dog: "chiens",
  cat: "chats",
  horse: "chevaux",
  bird: "oiseaux",
  rodent: "rongeurs",
  fish: "poissons",
  reptile: "reptiles",
  farm_animal: "animaux de ferme",
  nac: "animaux",
};
const SINGULAR: Record<string, string> = {
  dog: "chien",
  cat: "chat",
  horse: "cheval",
  bird: "oiseau",
  rodent: "rongeur",
  fish: "poisson",
  reptile: "reptile",
  farm_animal: "animal",
  nac: "animal",
};

/** « chats », « chien », « animaux » : le mot des animaux de l'annonce. */
export function petsWord(species: (string | null | undefined)[]): string {
  const list = species.filter((s): s is string => !!s);
  if (list.length === 0) return "animaux";
  const kinds = Array.from(new Set(list));
  if (kinds.length > 1) return "animaux";
  return list.length > 1 ? PLURAL[kinds[0]] ?? "animaux" : SINGULAR[kinds[0]] ?? "animal";
}

export interface SitAsk {
  /** Ligne affichée sur la fiche. */
  label: string;
  /** Morceau de phrase repris dans le mot de candidature. */
  phrase: string;
}

/**
 * Ce que le gardien gagne à demander au propriétaire, d'après ce que l'annonce
 * ne dit pas encore. Rien quand l'annonce décrit déjà le quotidien et le
 * logement : le bloc ne s'affiche pas.
 */
/** Logements au féminin (FICHE1b : « Le maison en détail » vu en ligne le 15/12). */
const FEMININE_HOUSES = new Set(["maison", "ferme", "villa", "péniche", "longère", "cabane", "roulotte"]);

/** Le nom du logement en minuscules ; « Autre » ou vide donne « logement ». */
export function houseNoun(word?: string | null): string {
  const w = (word ?? "").trim().toLocaleLowerCase("fr");
  return !w || w === "autre" ? "logement" : w;
}

export function sitAsks(input: {
  petSpecies: (string | null | undefined)[];
  hasRoutine: boolean;
  hasHouseDescription: boolean;
  houseWord?: string | null;
}): SitAsk[] {
  if (input.hasRoutine && input.hasHouseDescription) return [];
  const asks: SitAsk[] = [];
  if (!input.hasRoutine && input.petSpecies.length > 0) {
    const word = petsWord(input.petSpecies);
    const single = input.petSpecies.length === 1;
    const of = single ? `du ${word}` : `des ${word}`;
    asks.push({
      label: `Le quotidien ${of} : repas, soins, habitudes`,
      phrase: `le quotidien ${single ? "de votre " : "de vos "}${word} (repas, soins, habitudes)`,
    });
  }
  asks.push({ label: "L'arrivée et la remise des clés", phrase: "la remise des clés à l'arrivée" });
  if (!input.hasHouseDescription) {
    const house = houseNoun(input.houseWord);
    const article = /^[aeiouyhéè]/i.test(house) ? "L'" : FEMININE_HOUSES.has(house) ? "La " : "Le ";
    asks.push({
      label: `${article}${house} en détail`,
      phrase: `${article.toLocaleLowerCase("fr")}${house}`,
    });
  }
  return asks;
}

/** « J'aimerais aussi en savoir plus sur a, b et c. » */
export function asksSentence(phrases: string[]): string {
  const list = phrases.map((p) => p.trim()).filter(Boolean);
  if (list.length === 0) return "";
  const joined = list.length === 1 ? list[0] : `${list.slice(0, -1).join(", ")} et ${list[list.length - 1]}`;
  return `J'aimerais aussi en savoir plus sur ${joined}.`;
}

/**
 * Lot FICHE1d (16/12/2026, annonce riche : Marlhes, 115 + 1 218 signes et
 * 12 animaux au 16/12) : au téléphone, le mot du propriétaire reste entier,
 * ses consignes s'arrêtent vers 400 signes en fin de phrase avec « Lire la
 * suite » qui déplie sur place ; au-delà de 4 animaux, un rond « +N ».
 */
export const EXPECTATIONS_HEAD_MAX = 400;
/** Une suite plus courte que ce seuil s'affiche d'emblée (couper 60 signes n'aide pas). */
export const EXPECTATIONS_MIN_REST = 120;
/** FICHE1e : cinq vignettes et le rond « +N » remplissent deux rangées de trois à 390 px. */
export const PETS_VISIBLE = 5;

/** Coupe un texte vers `max` signes, en fin de phrase (sinon en fin de mot) ; rest vide = rien à déplier. */
export function clipAtSentence(text: string, max: number = EXPECTATIONS_HEAD_MAX, minRest: number = EXPECTATIONS_MIN_REST): { head: string; rest: string } {
  const t = text.trim();
  if (t.length <= max + minRest) return { head: t, rest: "" };
  const window = t.slice(0, max + 1);
  let cut = -1;
  const re = /[.!?…»)](?=\s)|\n/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(window))) {
    if (m.index >= max * 0.5) cut = m.index + 1;
  }
  if (cut < 0) {
    // Pas de fin de phrase : après la dernière virgule ou le dernier point-virgule, sinon en fin de mot.
    const comma = Math.max(window.lastIndexOf(", "), window.lastIndexOf("; "));
    const sp = window.lastIndexOf(" ");
    cut = comma > max * 0.5 ? comma + 1 : sp > max * 0.5 ? sp : max;
  }
  const head = t.slice(0, cut).trimEnd();
  const rest = t.slice(cut).trimStart();
  if (rest.length < minRest) return { head: t, rest: "" };
  return { head, rest };
}

/** Animaux affichés et nombre replié derrière « +N ». */
export function petsShown<T>(pets: T[], expanded: boolean, visible: number = PETS_VISIBLE): { shown: T[]; hidden: number } {
  // Un seul animal de plus que la limite s'affiche plutôt qu'un « +1 ».
  if (expanded || pets.length <= visible + 1) return { shown: pets, hidden: 0 };
  return { shown: pets.slice(0, visible), hidden: pets.length - visible };
}

/**
 * Lot FICHE1f (16/12/2026, recette de FICHE1e : carte de Siros à 990 px, mot de
 * 690 signes entier et consignes de 417 signes sous le seuil) : un seul plafond
 * pour le mot et les consignes ensemble, coupé en fin de phrase.
 */
export const OWNER_TEXT_BUDGET = 500;
/** Sous ce nombre de signes restants, les consignes ne commencent pas : elles attendent « Lire la suite ». */
const EXPECTATIONS_MIN_HEAD = 120;

export interface OwnerTextClip {
  /** Mot du propriétaire affiché replié (entier ou coupé). */
  owner: string;
  ownerCut: boolean;
  /** Consignes affichées repliées : "" si elles attendent « Lire la suite ». */
  expectations: string;
  expectationsCut: boolean;
  hasMore: boolean;
}

export function clipOwnerTexts(ownerText: string, expectationsText: string, budget: number = OWNER_TEXT_BUDGET, minRest: number = EXPECTATIONS_MIN_REST): OwnerTextClip {
  const o = ownerText.trim();
  const e = expectationsText.trim();
  if (o.length + e.length <= budget + minRest) {
    return { owner: o, ownerCut: false, expectations: e, expectationsCut: false, hasMore: false };
  }
  if (o.length >= budget - EXPECTATIONS_MIN_HEAD) {
    const { head, rest } = clipAtSentence(o, budget, minRest);
    const ownerCut = rest.length > 0;
    return { owner: head, ownerCut, expectations: "", expectationsCut: e.length > 0, hasMore: ownerCut || e.length > 0 };
  }
  const { head, rest } = clipAtSentence(e, budget - o.length, minRest);
  return { owner: o, ownerCut: false, expectations: head, expectationsCut: rest.length > 0, hasMore: rest.length > 0 };
}
