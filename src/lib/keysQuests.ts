/**
 * Lot CLE3 (08/12/2026, maquette Claude Design « CLE3 Quêtes » validée le
 * 08/12) : quêtes de la semaine du jeu « Les clés ».
 *
 * La base attribue trois quêtes par membre et par semaine de Paris
 * (keys_my_quests, migration 0207) ; ce module ne fait que les mettre en mots :
 * lien de la quête (repères {sit_id}, {mission_id}, {outing_slug},
 * {property_id} remplis par le contexte), phrase propre à la quête quand le
 * contexte la donne, ligne de série et date des prochaines quêtes.
 */

export type QuestStatus = "open" | "done";

export interface QuestContext {
  sit_id?: string;
  sit_title?: string;
  count?: number;
  city?: string;
  start_date?: string;
  end_date?: string;
  distance_km?: number;
  mission_id?: string;
  title?: string;
  outing_slug?: string;
  outing_id?: string;
  property_id?: string;
  invitation_id?: string;
  owner_first_name?: string;
  /** Lot QDC1 : question du coin à laquelle répondre. */
  question_id?: string;
  /** Lot CLE5b2b : guide de la ville où partager sa balade. */
  guide_slug?: string;
}

export interface MemberQuest {
  id: string;
  code: string;
  rank: number;
  status: QuestStatus;
  title: string;
  why: string;
  points: number;
  cta_label: string;
  cta_href: string;
  context: QuestContext | null;
}

export interface MyQuests {
  week_start: string;
  next_week: string;
  series: number;
  quests: MemberQuest[];
}

/** Nombre de semaines d'affilée que la série vise (Figure du quartier, lot CLE2c). */
export const SERIES_TARGET = 4;

const PLACEHOLDER = /\{([a-z_]+)\}/g;

/** Lien de la quête ; un repère sans valeur rend null (la quête s'affiche sans bouton). */
export function questHref(quest: Pick<MemberQuest, "cta_href" | "context">): string | null {
  const ctx = (quest.context ?? {}) as Record<string, unknown>;
  let missing = false;
  const href = quest.cta_href.replace(PLACEHOLDER, (_m, key: string) => {
    const v = ctx[key];
    if (typeof v !== "string" || !v) {
      missing = true;
      return "";
    }
    return encodeURIComponent(v);
  });
  return missing ? null : href;
}

const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

function parseDay(iso: string | undefined): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** « 26 décembre », « 1er janvier ». */
export function dayMonth(iso: string | undefined): string | null {
  const d = parseDay(iso);
  if (!d) return null;
  const n = d.getUTCDate();
  return `${n === 1 ? "1er" : n} ${MONTHS[d.getUTCMonth()]}`;
}

/** « lundi 21 décembre ». */
export function weekdayDayMonth(iso: string | undefined): string | null {
  const d = parseDay(iso);
  if (!d) return null;
  return `${DAYS[d.getUTCDay()]} ${dayMonth(iso)}`;
}

/** « du 26 au 30 décembre », « du 28 décembre au 3 janvier ». */
export function periodLabel(start?: string, end?: string): string | null {
  const s = parseDay(start);
  const e = parseDay(end);
  if (!s || !e) return null;
  if (s.getUTCMonth() === e.getUTCMonth() && s.getUTCFullYear() === e.getUTCFullYear()) {
    const n = s.getUTCDate();
    return `du ${n === 1 ? "1er" : n} au ${dayMonth(end)}`;
  }
  return `du ${dayMonth(start)} au ${dayMonth(end)}`;
}

function cityName(raw: string | undefined): string | null {
  const c = (raw ?? "").trim();
  if (!c) return null;
  // Ville saisie en minuscules ou en capitales : casse de titre.
  if (c === c.toLowerCase() || c === c.toUpperCase()) {
    return c.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
  }
  return c;
}

/** Phrase de la quête : propre au contexte quand il le permet, sinon celle du catalogue. */
export function questWhy(quest: Pick<MemberQuest, "code" | "why" | "context">): string {
  const ctx = quest.context ?? {};
  const city = cityName(ctx.city);
  switch (quest.code) {
    case "postuler": {
      const period = periodLabel(ctx.start_date, ctx.end_date);
      if (!city) break;
      const where = typeof ctx.distance_km === "number" && ctx.distance_km >= 1
        ? `Une garde à ${city}, à ${ctx.distance_km} km de chez vous`
        : `Une garde à ${city}, tout près de chez vous`;
      return period ? `${where}, ${period}.` : `${where}.`;
    }
    case "repondre_candidats": {
      const n = typeof ctx.count === "number" && ctx.count > 0 ? ctx.count : null;
      if (!n) break;
      const head = n > 1 ? `${n} candidatures attendent votre réponse` : "Une candidature attend votre réponse";
      return `${head}. Une réponse sous 72 heures rassure les gardiens qui ont postulé.`;
    }
    case "repondre_question": {
      const title = (ctx.title ?? "").trim();
      if (!title) break;
      return city ? `« ${title} », une question posée à ${city}.` : `« ${title} », une question posée près de chez vous.`;
    }
    case "repondre_besoin": {
      const title = (ctx.title ?? "").trim();
      if (!title) break;
      return city ? `« ${title} », à ${city}.` : `« ${title} ».`;
    }
    case "repondre_invitation": {
      const who = (ctx.owner_first_name ?? "").trim();
      if (!who) break;
      return city
        ? `${who} vous invite à candidater pour sa garde à ${city}. Postulez, ou dites que vous n'êtes pas disponible.`
        : `${who} vous invite à candidater pour sa garde. Postulez, ou dites que vous n'êtes pas disponible.`;
    }
    case "mener_coup_de_main": {
      const title = (ctx.title ?? "").trim();
      if (!title) break;
      return `« ${title} » : une fois le coup de main fait, l'auteur du besoin le marque terminé et il compte pour vous deux.`;
    }
    case "partager_balade": {
      if (!city) break;
      return `Le parcours que vous aimez faire avec un chien rejoint le guide de ${city}, après relecture.`;
    }
    case "rejoindre_sortie": {
      const title = (ctx.title ?? "").trim();
      if (!title) break;
      return city ? `« ${title} », à ${city}.` : `« ${title} ».`;
    }
    default:
      break;
  }
  return quest.why;
}

/** « Série : 3 semaines sur 4 », puis « Série : 6 semaines d'affilée ». */
export function seriesLine(series: number): string {
  const n = Math.max(0, Math.floor(series || 0));
  if (n >= SERIES_TARGET) return `Série : ${n} semaines d'affilée`;
  return `Série : ${n} semaine${n > 1 ? "s" : ""} sur ${SERIES_TARGET}`;
}

/** « Nouvelles quêtes lundi 21 décembre. » */
export function nextQuestsLine(nextWeek: string): string {
  const label = weekdayDayMonth(nextWeek);
  return label ? `Nouvelles quêtes ${label}.` : "Nouvelles quêtes lundi.";
}

/** Les quêtes sont attribuées : elles remplacent « Votre prochain geste » de « Vos clés ». */
export function hasQuests(data: MyQuests | null | undefined): boolean {
  return !!data && Array.isArray(data.quests) && data.quests.length > 0;
}
