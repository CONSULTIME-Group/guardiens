/**
 * <AlmaAvatarAnimated />, le visage d'Alma (lot ALM14, 30/12/2026).
 *
 * Un seul visage partout, membres et visiteurs : le portrait à l'aquarelle.
 * Remplace le personnage dessiné en code (septembre 2026). L'API reste la
 * même pour les nombreux points d'appel ; l'humeur ne change plus le dessin,
 * seule la réflexion se voit, par une respiration douce.
 */
import { cn } from "@/lib/utils";
import type { AlmaStage } from "@/hooks/useAlmaEvolution";
import face from "@/assets/aquarelles/alma-tete-156.webp";

export type AlmaAnimatedMood =
  | "idle"
  | "attentive"
  | "thinking"
  | "happy"
  | "gentle"
  | "playful"
  | "sleepy";

/** Taille par stade, page /alma. */
export const ALMA_STAGE_SCALE: Record<AlmaStage, number> = {
  nouvelle: 0.9,
  eveillee: 1.05,
  complice: 1.2,
  fidele: 1.4,
};

interface Props {
  mood?: AlmaAnimatedMood;
  size?: number;
  className?: string;
  "aria-hidden"?: boolean;
  /** Conservés pour les points d'appel. */
  stage?: AlmaStage;
  showHalo?: boolean;
}

export function AlmaAvatarAnimated({ mood = "idle", size = 40, className, "aria-hidden": ariaHidden }: Props) {
  return (
    <img
      src={face}
      alt={ariaHidden ? "" : "Alma"}
      aria-hidden={ariaHidden || undefined}
      width={size}
      height={size}
      draggable={false}
      data-alma-face=""
      data-mood={mood}
      className={cn("inline-block shrink-0 select-none rounded-full object-cover", mood === "thinking" && "motion-safe:animate-alma-breathe", className)}
      style={{ width: size, height: size }}
    />
  );
}

export default AlmaAvatarAnimated;
