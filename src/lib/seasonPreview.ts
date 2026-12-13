/**
 * Aperçu de l'habillage de saison (lot SAIS1) : ?saison=noel, ?saison=hiver
 * ou ?saison=off, retenu pour l'onglet. Lu par le logotype (seasonalBrand) et
 * par l'habillage (seasonDressing), d'où ce module à part.
 */
export type DressingPreview = "noel" | "hiver" | "off";

export const DRESSING_PREVIEW_KEY = "guardiens_dressing_preview";
const VALUES: readonly DressingPreview[] = ["noel", "hiver", "off"];

export function readDressingPreview(): DressingPreview | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const param = new URLSearchParams(window.location.search).get("saison");
    if (param && (VALUES as readonly string[]).includes(param)) {
      window.sessionStorage.setItem(DRESSING_PREVIEW_KEY, param);
    }
    const stored = window.sessionStorage.getItem(DRESSING_PREVIEW_KEY);
    if (stored && (VALUES as readonly string[]).includes(stored)) return stored as DressingPreview;
  } catch {
    /* stockage indisponible : la date décide */
  }
  return undefined;
}
