// Lot OUT3 (23/12/2026) : destinataires d'un envoi groupé autour d'une commune.
import { haversineKm } from "./far-listing.ts";

export interface NearPlace { lat: number; lng: number; km: number }

/** Cadre latitude et longitude. Un lieu demandé mais illisible lève une erreur : jamais toute la base par défaut. */
export function nearBox(near: NearPlace | null | undefined): { south: number; north: number; west: number; east: number } | null {
  if (!near) return null;
  const { lat, lng, km } = near;
  if (![lat, lng, km].every((v) => typeof v === "number" && Number.isFinite(v)) || Math.abs(lat) > 85 || Math.abs(lng) > 180 || km <= 0 || km > 1000) {
    throw new Error("Lieu ou distance illisible");
  }
  const dLat = km / 111;
  const dLng = km / (111 * Math.cos((lat * Math.PI) / 180));
  return { south: lat - dLat, north: lat + dLat, west: lng - dLng, east: lng + dLng };
}

export const isNear = (near: NearPlace, lat: number | null, lng: number | null): boolean =>
  typeof lat === "number" && typeof lng === "number" && haversineKm(near.lat, near.lng, lat, lng) <= near.km;
