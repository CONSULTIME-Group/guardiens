/**
 * Lot CLE4d (09/12/2026, maquettes « Récompenses » et « Profil public, cartes
 * et timbres » du canevas CLE4 et CLE5, GO de Jérémie du 09/12) : carte de
 * France des timbres. Même projection que scripts/illustrations-cles/carte-france.mjs.
 */
import { FRANCE_BOUNDS, FRANCE_VIEWBOX } from "@/data/franceOutline";

const K = Math.cos((46.5 * Math.PI) / 180);
const S = FRANCE_VIEWBOX.width / ((FRANCE_BOUNDS.east - FRANCE_BOUNDS.west) * K);

export interface MapStamp { commune: string; lat: number | null; lng: number | null }

/** Point de la carte, ou null hors de la métropole (outre-mer, étranger, coordonnées absentes). */
export function franceMapPoint(lat: number | null | undefined, lng: number | null | undefined): { x: number; y: number } | null {
  if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lng < FRANCE_BOUNDS.west || lng > FRANCE_BOUNDS.east || lat < FRANCE_BOUNDS.south || lat > FRANCE_BOUNDS.north) return null;
  return { x: (lng - FRANCE_BOUNDS.west) * K * S, y: (FRANCE_BOUNDS.north - lat) * S };
}

/** Timbres posés sur la carte, et ceux qui restent hors de la métropole. */
export function splitMapStamps<T extends MapStamp>(stamps: T[]): { onMap: (T & { x: number; y: number })[]; elsewhere: T[] } {
  const onMap: (T & { x: number; y: number })[] = [];
  const elsewhere: T[] = [];
  for (const s of stamps) {
    const p = franceMapPoint(s.lat, s.lng);
    if (p) onMap.push({ ...s, ...p });
    else elsewhere.push(s);
  }
  return { onMap, elsewhere };
}

/** « Carte de France avec 3 communes marquées : Lyon, Écully, Annecy. » */
export function franceMapLabel(communes: string[]): string {
  if (communes.length === 0) return "Carte de France, aucune commune marquée pour l'instant.";
  const n = communes.length;
  return `Carte de France avec ${n} commune${n > 1 ? "s" : ""} marquée${n > 1 ? "s" : ""} : ${communes.join(", ")}.`;
}

/** « Et 1 commune hors de la métropole : Papeete. » */
export function elsewhereLine(communes: string[]): string | null {
  if (communes.length === 0) return null;
  const n = communes.length;
  return `Et ${n} commune${n > 1 ? "s" : ""} hors de la métropole : ${communes.join(", ")}.`;
}
