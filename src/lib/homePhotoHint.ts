/**
 * Lot TDB2c (26/12/2026) : la photo de tête du nouvel accueil n'est connue qu'après le profil, les annonces
 * et leur classement. D'une visite à l'autre c'est presque toujours la même : on retient son adresse publique
 * sur l'appareil et le navigateur la demande dès le démarrage, pendant que l'application se charge.
 * Si la photo a changé, la demande en trop coûte une image ; l'affichage, lui, suit toujours les données du jour.
 */
import { isHomeV2On } from "@/lib/homeV2Switch";

export const PHOTO_HINT_KEY = "guardiens_home2_photo";
const PUBLIC_IMAGE = /^https:\/\/[^\s"]+\/storage\/v1\/render\/image\/public\/[^\s"]+$/;

export function savePhotoHint(src: string, srcSet?: string): void {
  try {
    if (PUBLIC_IMAGE.test(src)) window.localStorage.setItem(PHOTO_HINT_KEY, JSON.stringify({ src, srcSet: srcSet ?? "" }));
  } catch { /* facultatif */ }
}

export function preloadHomePhoto(): boolean {
  try {
    if (!isHomeV2On()) return false;
    const hint = JSON.parse(window.localStorage.getItem(PHOTO_HINT_KEY) ?? "null") as { src?: unknown; srcSet?: unknown } | null;
    if (!hint || typeof hint.src !== "string" || !PUBLIC_IMAGE.test(hint.src)) return false;
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.setAttribute("fetchpriority", "high");
    if (typeof hint.srcSet === "string" && hint.srcSet) link.setAttribute("imagesrcset", hint.srcSet);
    link.href = hint.src;
    link.dataset.homePhoto = "1";
    document.head.appendChild(link);
    return true;
  } catch {
    return false;
  }
}
