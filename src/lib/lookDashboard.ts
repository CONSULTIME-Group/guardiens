import { formatFirstName } from "@/lib/formatFirstName";

/**
 * Lot LIS3 (13/12/2026, maquettes « Tableau de bord v4 » propriétaire et gardien, « ok c mieux je valide go »
 * de Jérémie) : lignes illustrées « Aussi pour vous » sous la carte d'accueil, au téléphone, allure « pinceau ».
 * Une ligne par porte, jamais deux portes pour la même action : Messages vit dans la barre du bas,
 * la ligne de la recherche donne un chiffre que l'onglet ne donne pas.
 */

export type AussiArt = "bonjour" | "chat" | "depart" | "coup" | "lettre" | "gardes" | "ensemble";

export interface AussiRow {
  key: string;
  label: string;
  sub?: string;
  to: string;
  count?: number;
  art?: AussiArt;
}

export interface LookTodo {
  key: string;
  label: string;
  to: string;
  count?: number;
}

const TODO_ART: Record<string, AussiArt> = { helps: "coup", postal: "bonjour" };
/** Lot LIS3b : une ligne de contexte pour chaque tâche, comme les autres lignes. */
const TODO_SUB: Record<string, string> = {
  helps: "Dites en une ligne ce que vous aimez faire pour les autres",
  postal: "Pour voir les gardes et les gardiens près de chez vous",
};

/** Tâches du récit, sans les messages (onglet de la barre du bas). */
function todoRows(todos: LookTodo[]): AussiRow[] {
  return todos
    .filter((t) => t.key !== "messages")
    .map((t) => ({ key: t.key, label: t.label, sub: TODO_SUB[t.key], to: t.to, count: t.count, art: TODO_ART[t.key] ?? "lettre" }));
}

/** « 90 personnes prêtes à aider », ou une phrase d'usage quand le compte est inconnu. */
export function helpersSub(helpersCount: number): string {
  return helpersCount > 0
    ? `${helpersCount} ${helpersCount > 1 ? "personnes prêtes" : "personne prête"} à aider`
    : "Jardin, courses, trajets : près de chez vous";
}

/** Prénoms des animaux : « Rex et Resa », « Rex, Resa et Filou », trois au plus puis « et N autres ». */
export function petNamesLine(names: string[]): string {
  const clean = names.map((n) => formatFirstName((n || "").trim())).filter(Boolean);
  if (clean.length === 0) return "";
  const shown = clean.slice(0, 3);
  const rest = clean.length - shown.length;
  if (rest > 0) return `${shown.join(", ")} et ${rest} ${rest > 1 ? "autres" : "autre"}`;
  if (shown.length === 1) return shown[0];
  return `${shown.slice(0, -1).join(", ")} et ${shown[shown.length - 1]}`;
}

/** Lot LIS6 : « Vos animaux » ouvre la rubrique Animaux ; « Compléter mon profil » ouvre le sommaire, qui marque la rubrique à compléter. */
export const OWNER_ANIMALS_PATH = "/owner-profile?section=animals";
export const OWNER_PROFILE_PATH = "/owner-profile";

export function ownerLookRows(i: {
  todos: LookTodo[];
  completionScore: number | null;
  missingCount: number;
  petNames: string[];
  nearbySitters: number;
  nearbyRadiusKm: number | null;
  helpersCount: number;
  hasActiveMission: boolean;
}): AussiRow[] {
  const rows = todoRows(i.todos);
  if (typeof i.completionScore === "number" && i.completionScore < 100) {
    const steps = Math.max(1, i.missingCount);
    rows.push({
      key: "profil",
      label: "Compléter mon profil",
      sub: `Encore ${steps > 1 ? `${steps} étapes` : "une étape"} · ${Math.round(i.completionScore)} %`,
      to: OWNER_PROFILE_PATH,
      art: "bonjour",
    });
  }
  const pets = petNamesLine(i.petNames);
  rows.push(
    pets
      ? { key: "animaux", label: "Vos animaux", sub: pets, to: OWNER_ANIMALS_PATH, art: "chat" }
      : { key: "animaux", label: "Ajouter vos animaux", sub: "Les gardiens aiment savoir qui ils gardent", to: OWNER_ANIMALS_PATH, art: "chat" },
  );
  if (i.nearbySitters > 0) {
    rows.push({
      key: "gardiens",
      label: `${i.nearbySitters} ${i.nearbySitters > 1 ? "gardiens" : "gardien"} à proximité`,
      sub: i.nearbyRadiusKm ? `À moins de ${i.nearbyRadiusKm} km` : "Près de chez vous",
      to: "/search?role=sitter",
      art: "depart",
    });
  }
  if (!i.hasActiveMission) {
    rows.push({ key: "coup-de-main", label: "Demander un coup de main", sub: helpersSub(i.helpersCount), to: "/petites-missions/creer", art: "coup" });
  }
  return rows;
}

export function sitterLookRows(i: {
  todos: LookTodo[];
  pendingApps: number;
  openCount: number;
  nearestKm: number | null;
  nearbyMissions: number;
  outingsOpen: boolean;
  applicationsPath: string;
}): AussiRow[] {
  const rows = todoRows(i.todos);
  rows.push({
    key: "candidatures",
    label: "Mes candidatures",
    sub: i.pendingApps > 0 ? `${i.pendingApps} en attente de réponse` : "Vos candidatures et vos gardes à venir",
    to: i.applicationsPath,
    art: "lettre",
  });
  if (i.openCount > 0) {
    rows.push({
      key: "gardes",
      label: `${i.openCount} ${i.openCount > 1 ? "gardes ouvertes" : "garde ouverte"}`,
      sub: i.nearestKm != null ? `La plus proche à ${Math.max(1, Math.round(i.nearestKm))} km` : "Partout en France",
      to: "/search",
      art: "gardes",
    });
  }
  rows.push({
    key: "aide",
    label: "Proposer mon aide",
    sub: i.nearbyMissions > 0
      ? `${i.nearbyMissions} ${i.nearbyMissions > 1 ? "demandes" : "demande"} près de chez vous`
      : "Jardin, courses, trajets : près de chez vous",
    to: "/petites-missions",
    art: "coup",
  });
  if (i.outingsOpen) {
    rows.push({ key: "sorties", label: "Sorties près de chez vous", sub: "Jeux, balades, repas partagés", to: "/sorties", art: "ensemble" });
  }
  return rows;
}

export const VOIR_PLUS_LABEL = "Voir plus";
export const VOIR_PLUS_HINT = "lectures, conseils, historique";
export const VOIR_MOINS_LABEL = "Voir moins";
