import { useEffect, useState } from "react";
import { fetchOutingReach } from "@/lib/outingsData";
import type { OutingDraft } from "@/lib/outings";

interface Home { latitude?: number | null; longitude?: number | null; postal_code?: string | null }

/** Point lu par l'alerte : le lieu choisi, sinon la position du membre chez lui ou dans sa commune. */
export function reachPoint(draft: Pick<OutingDraft, "placeKind" | "placeLat" | "placeLng" | "postalCode">, home: Home | null | undefined) {
  if (draft.placeKind === "online") return null;
  const postal = draft.postalCode.trim();
  if (draft.placeKind === "public" && draft.placeLat !== null && draft.placeLng !== null) return { lat: draft.placeLat, lng: draft.placeLng, postal };
  const hasHome = typeof home?.latitude === "number" && typeof home?.longitude === "number";
  if (hasHome && (draft.placeKind !== "public" || !postal || postal === home?.postal_code)) {
    return { lat: home!.latitude as number, lng: home!.longitude as number, postal: postal || home?.postal_code || "" };
  }
  return postal.length >= 5 ? { lat: null, lng: null, postal } : null;
}

/** Lot SORT15 : membres que l'alerte préviendra, et à quelle distance ; null tant que rien n'est lu. */
export function useOutingReach(draft: Pick<OutingDraft, "placeKind" | "placeLat" | "placeLng" | "postalCode">, home: Home | null | undefined) {
  const [reach, setReach] = useState<{ members: number; radiusKm: number } | null>(null);
  const point = reachPoint(draft, home);
  const key = point ? `${point.lat},${point.lng},${point.postal}` : "";
  useEffect(() => {
    if (!point) { setReach(null); return; }
    let cancelled = false;
    const timer = setTimeout(() => {
      fetchOutingReach(point.lat, point.lng, point.postal).then((r) => { if (!cancelled) setReach(r); }, () => {});
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return reach;
}
