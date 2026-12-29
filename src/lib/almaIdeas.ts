/**
 * Lot ALM7 (25/12/2026, maquette https://claude.ai/artifact/5gkYzjwTEPsQodL4t4fDU6,
 * « Ok go » de Jérémie) : Alma propose. Une idée à la fois, choisie par la
 * météo, la saison et le jour ; rien n'est publié sans relecture.
 */
import { OUTING_FORM_PATH } from "@/lib/outingPrefill";
import { TASTE_OUTINGS, nextOutingSunday, tasteOutingUrl } from "@/lib/tastes";
import arrivee from "@/assets/aquarelles/final-arrivee-450.webp";
import spotBienetre from "@/assets/missions/spot-bienetre-480.webp";
import spotBricolage from "@/assets/missions/spot-bricolage-480.webp";
import spotChien from "@/assets/missions/spot-chien-480.webp";
import spotJeux from "@/assets/missions/spot-jeux-480.webp";

export type AlmaIdeaId = "gout" | "belote" | "randonnee" | "balade" | "poussette" | "jeu" | "coup_de_main" | "maison";
export interface AlmaIdea {
  id: AlmaIdeaId;
  eyebrow: string;
  art: string;
  title: string;
  text: string;
  cta: string;
  /** Formulaire prérempli, relu par le membre. */
  path: string;
}

const TASTE_IDEA_ART: Partial<Record<string, string>> = { jeux: spotJeux, chiens: spotChien, balades: spotChien, ateliers: spotBricolage };
const outing = (p: Record<string, string>) => `${OUTING_FORM_PATH}?${new URLSearchParams({ ...p, via: "alma" }).toString()}`;
const COLD_MONTHS = [10, 11, 0, 1, 2];
const WET = ["pluie", "neige", "vent", "froid"];

export function isIndoorTime(weather: string | null, now: Date): boolean {
  return weather ? WET.includes(weather) : COLD_MONTHS.includes(now.getMonth());
}

function weatherLine(weather: string | null, city: string | null): string | null {
  const where = city ? ` sur ${city}` : "";
  if (weather === "pluie") return `Il pleut${where}`;
  if (weather === "neige") return `Il neige${where}`;
  if (weather === "clair") return `Ciel dégagé${where}`;
  return null;
}

/** Les idées, la plus à propos d'abord. L'ordre avance d'un jour à l'autre. `home` : la maison du gardien aussi (lot ALP1). */
export function almaIdeas(i: { weather: string | null; city: string | null; now: Date; home?: boolean; taste?: { name: string; count: number | null } | null }): AlmaIdea[] {
  const cold = COLD_MONTHS.includes(i.now.getMonth());
  const indoor = isIndoorTime(i.weather, i.now);
  const sky = weatherLine(i.weather, i.city);
  const snow = i.weather === "neige";
  const all: Record<Exclude<AlmaIdeaId, "gout">, AlmaIdea> = {
    belote: {
      id: "belote", eyebrow: indoor && sky ? sky : "Une partie de cartes", art: spotJeux,
      title: "Un temps à sortir les cartes.",
      text: `Une belote ${cold ? "au chaud, un thé" : "à l'ombre, un verre frais"}, trois personnes à rencontrer.`,
      cta: "Préparer la partie",
      path: outing({ categorie: "jeux", activite: "belote", titre: cold ? "Une belote au chaud" : "Une belote entre membres", description: "Il nous manque des joueurs pour une belote. Débutants bienvenus, je fournis les cartes." }),
    },
    randonnee: {
      id: "randonnee", eyebrow: !indoor && sky ? sky : "Prendre l'air", art: cold ? "/saison/hiver-balade.webp" : spotChien,
      title: "Et si vous partiez en randonnée à plusieurs\u00a0?",
      text: "Vous choisissez le départ et le rythme, les autres apportent la bonne humeur.",
      cta: "Préparer la randonnée",
      path: outing({ categorie: "balades", activite: "randonnee", titre: "Une randonnée à plusieurs", description: "Une randonnée à un rythme tranquille, pour marcher et faire connaissance. Bonnes chaussures conseillées.", lieu: "public" }),
    },
    balade: {
      id: "balade", eyebrow: "Une heure devant vous", art: spotChien,
      title: "Une simple balade, juste pour marcher.",
      text: "Le tour du parc, avec ou sans chien. Quelqu'un en a peut-être envie aussi.",
      cta: "Proposer une balade",
      path: outing({ categorie: "balades", activite: "marche", titre: "Une balade à plusieurs", description: "Une petite balade pour prendre l'air et discuter, avec ou sans chien.", lieu: "public" }),
    },
    poussette: {
      id: "poussette", eyebrow: "Entre parents", art: spotBienetre,
      title: "Un tour en poussette, et un café au bout\u00a0?",
      text: "À deux ou trois poussettes, la promenade passe plus vite.",
      cta: "Proposer le tour",
      path: outing({ categorie: "balades", activite: "marche", titre: "Un tour en poussette entre parents", description: "Une promenade entre parents, chacun avec sa poussette, et un café au bout pour ceux qui veulent.", lieu: "public" }),
    },
    jeu: {
      id: "jeu", eyebrow: cold ? "Soirée d'hiver" : "Une soirée à partager", art: spotJeux,
      title: "Un jeu de société dort dans votre placard\u00a0?",
      text: "Ouvrez la boîte à quatre. Il se passe toujours quelque chose d'inattendu.",
      cta: "Préparer la soirée",
      path: outing({ categorie: "jeux", activite: "jeux_societe", titre: "Une soirée jeux de société", description: "J'ouvre mes jeux de société, apportez les vôtres si vous voulez. Les règles s'expliquent sur place." }),
    },
    coup_de_main: {
      id: "coup_de_main", eyebrow: "Un coup de main", art: spotBricolage,
      title: "Quelque chose attend depuis des semaines\u00a0?",
      text: "Une étagère à monter, un trajet, une haie. Demandez : c'est souvent là que l'on fait connaissance.",
      cta: "Demander un coup de main",
      path: "/petites-missions/creer?via=alma",
    },
    maison: {
      id: "maison", eyebrow: "Et chez vous\u00a0?", art: arrivee,
      title: "Vous gardez chez les autres. Et votre maison\u00a0?",
      text: "Quand vous partez, quelqu'un peut veiller sur elle à son tour, avec ou sans animaux. Vous choisissez la personne.",
      cta: "Confier ma maison",
      path: "/sits/create?via=alma",
    },
  };
  type Fixed = Exclude<AlmaIdeaId, "gout">;
  const fit: Fixed[] = indoor ? ["belote", "jeu", "coup_de_main"] : ["randonnee", "balade", "poussette", "coup_de_main"];
  if (i.home) fit.push("maison");
  const rest = (Object.keys(all) as Fixed[]).filter((id) => !fit.includes(id) && id !== "maison" && !(id === "poussette" && (snow || i.weather === "pluie")));
  const day = Math.floor(i.now.getTime() / 86_400_000);
  const turn = <T,>(l: T[]) => l.map((_, k) => l[(k + day) % l.length]);
  const base = [...turn(fit), ...turn(rest)].map((id) => all[id]);
  const own = i.taste ? tasteIdea(i.taste.name, i.taste.count, i.now) : null;
  return own ? [own, ...base] : base;
}

/** Lot ACC1 : l'idée tirée d'un goût coché. Le nombre se donne à partir de dix personnes (décision du 29/12/2026). */
export function tasteIdea(taste: string, count: number | null, now: Date): AlmaIdea | null {
  const o = TASTE_OUTINGS[taste];
  if (!o) return null;
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return {
    id: "gout", eyebrow: `Vous aimez ${o.noun}`, art: TASTE_IDEA_ART[o.category] ?? spotBienetre,
    title: count ? `${count} membres aiment aussi ${o.noun}, à moins de 30 km de chez vous.` : `${o.title}, et si vous la proposiez\u00a0?`.replace("la proposiez", /^Un /.test(o.title) ? "le proposiez" : "la proposiez"),
    text: "Le jour, l'heure et le mot sont déjà écrits. Vous changez ce que vous voulez.",
    cta: o.cta, path: `${tasteOutingUrl(taste, nextOutingSunday(day))}&via=alma`,
  };
}

/** « Plus tard » : une semaine de silence sur cet appareil. */
export const IDEA_SNOOZE_DAYS = 7;
const ideaKey = (userId: string) => `guardiens:alma-idee-plus-tard:${userId}`;
export function isIdeaSnoozed(userId: string, now = Date.now()): boolean {
  try {
    const at = Number(localStorage.getItem(ideaKey(userId)));
    return at > 0 && now - at < IDEA_SNOOZE_DAYS * 86_400_000;
  } catch { return true; }
}
export function snoozeIdea(userId: string, now = Date.now()): void {
  try { localStorage.setItem(ideaKey(userId), String(now)); } catch { /* facultatif */ }
}

/* ------------------------------- Le cercle ------------------------------- */

/** Il faut le temps de trouver quelqu'un. */
export const CIRCLE_MIN_DAYS = 7;
export interface CircleGuard { id: string; start_date?: string | null; end_date?: string | null; city?: string | null }

const circleKey = (userId: string, sitId: string) => `guardiens:alma-cercle-non:${userId}:${sitId}`;
export function isCircleClosed(userId: string, sitId: string): boolean {
  try { return localStorage.getItem(circleKey(userId, sitId)) === "1"; } catch { return true; }
}
export function closeCircle(userId: string, sitId: string): void {
  try { localStorage.setItem(circleKey(userId, sitId), "1"); } catch { /* facultatif */ }
}

export function circleFits(guard: CircleGuard | null | undefined, today: string): guard is CircleGuard & { start_date: string; end_date: string } {
  if (!guard?.start_date || !guard.end_date || guard.end_date < guard.start_date) return false;
  return (Date.parse(guard.start_date) - Date.parse(today)) / 86_400_000 >= CIRCLE_MIN_DAYS;
}
export const circlePath = (g: { start_date: string; end_date: string }): string =>
  `/sits/create?${new URLSearchParams({ debut: g.start_date.slice(0, 10), fin: g.end_date.slice(0, 10), via: "alma" }).toString()}`;
