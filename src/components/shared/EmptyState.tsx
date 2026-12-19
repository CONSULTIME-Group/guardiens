import { useState } from "react";
import { pinceauProps } from "@/lib/lookPreview";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/* ── Illustrations des états vides ──
   01/11/2026 : série d'aquarelles légères (src/assets/aquarelles), un sujet
   explicite par état, fond papier détouré pour être peintes sur la page.
   chat endormi (en cours, archives), boîte aux lettres (messages),
   promenade (favoris gardiens), calendrier (gardes), lettre et bouquet
   (candidatures), sac prêt à partir (première garde), marche et tasse
   (historique calme).

   Format : WebP, 3 variantes (256/384/640 px) servies via `srcset`. */
import waitingBench256 from "@/assets/aquarelles/es-vide-chat-256.webp";
import waitingBench384 from "@/assets/aquarelles/es-vide-chat-384.webp";
import waitingBench640 from "@/assets/aquarelles/es-vide-chat-640.webp";
import ruralMailbox256 from "@/assets/aquarelles/es-arrivee-email-256.webp";
import ruralMailbox384 from "@/assets/aquarelles/es-arrivee-email-384.webp";
import ruralMailbox640 from "@/assets/aquarelles/es-arrivee-email-640.webp";
import countryPath256 from "@/assets/aquarelles/es-vide-promenade-256.webp";
import countryPath384 from "@/assets/aquarelles/es-vide-promenade-384.webp";
import countryPath640 from "@/assets/aquarelles/es-vide-promenade-640.webp";
import openCalendar256 from "@/assets/aquarelles/es-vide-calendrier-256.webp";
import openCalendar384 from "@/assets/aquarelles/es-vide-calendrier-384.webp";
import openCalendar640 from "@/assets/aquarelles/es-vide-calendrier-640.webp";
import bouquetBookmark256 from "@/assets/aquarelles/es-vide-lettre-256.webp";
import bouquetBookmark384 from "@/assets/aquarelles/es-vide-lettre-384.webp";
import bouquetBookmark640 from "@/assets/aquarelles/es-vide-lettre-640.webp";
import sitterReady256 from "@/assets/aquarelles/es-vide-depart-gardien-256.webp";
import sitterReady384 from "@/assets/aquarelles/es-vide-depart-gardien-384.webp";
import sitterReady640 from "@/assets/aquarelles/es-vide-depart-gardien-640.webp";
import quietLeaf256 from "@/assets/aquarelles/es-vide-marche-256.webp";
import quietLeaf384 from "@/assets/aquarelles/es-vide-marche-384.webp";
import quietLeaf640 from "@/assets/aquarelles/es-vide-marche-640.webp";

/** Trio de variantes responsive d'une illustration. */
interface IllustrationSet {
  src: string;        // fallback (variante moyenne)
  srcSet: string;     // "url 256w, url 384w, url 640w"
}

const makeSet = (s256: string, s384: string, s640: string): IllustrationSet => ({
  src: s384,
  srcSet: `${s256} 256w, ${s384} 384w, ${s640} 640w`,
});

const SETS = {
  sleepingCat:    makeSet(waitingBench256,    waitingBench384,    waitingBench640),
  emptyMailbox:   makeSet(ruralMailbox256,    ruralMailbox384,    ruralMailbox640),
  walkingDog:     makeSet(countryPath256,     countryPath384,     countryPath640),
  emptyCalendar:  makeSet(openCalendar256,    openCalendar384,    openCalendar640),
  heartBookmark:  makeSet(bouquetBookmark256, bouquetBookmark384, bouquetBookmark640),
  sitterReady:    makeSet(sitterReady256,     sitterReady384,     sitterReady640),
  quietLeaf:      makeSet(quietLeaf256,       quietLeaf384,       quietLeaf640),
} as const;

/** `sizes` aligné sur la classe wrapper :
 *    base   12.6rem ≈ 202 px  → mobile
 *    sm     15.4rem ≈ 246 px
 *    md     18.2rem ≈ 291 px
 *    lg     19.6rem ≈ 314 px
 *  Avec DPR 2 le navigateur prend 640w pour mobile retina ; sans retina
 *  il prend 256w (mobile) ou 384w (desktop). */
const ILLUSTRATION_SIZES =
  "(max-width: 639px) 202px, (max-width: 767px) 246px, (max-width: 1023px) 291px, 314px";

import { SVG_FALLBACKS } from "./empty-state-fallbacks";
import { seasonalEmptyArt } from "@/lib/seasonDressing";

/* Composant générique image, délègue TOUTE la logique de fondu
   (masque radial + blend modes light/dark + filtre dark) à la classe
   utilitaire `.illustration-blend` définie dans src/index.css.
   Aucun style de blend/mask/filter n'est dupliqué ici : la classe est
   la SOURCE UNIQUE de vérité pour tous les composants qui afficheraient
   ces illustrations aquarelle. */
const PaintedIllustration = ({
  fallbackKey,
  alt,
}: {
  fallbackKey: IllustrationKey;
  alt: string;
}) => {
  const [errored, setErrored] = useState(false);
  const set = SETS[fallbackKey];

  const wrapperClass =
    "illustration-wrapper relative block mx-auto h-auto w-[9rem] sm:w-[15.4rem] md:w-[18.2rem] lg:w-[19.6rem] max-w-[60vw] sm:max-w-[84vw] aspect-square select-none pointer-events-none motion-safe:animate-painted-reveal motion-reduce:opacity-100";

  const imgClass =
    "illustration-blend absolute inset-0 w-full h-full object-contain";

  if (errored) {
    const Fallback = SVG_FALLBACKS[fallbackKey];
    return (
      <div className={wrapperClass} role="img" aria-label={alt}>
        <div className={imgClass}>
          <Fallback />
        </div>
      </div>
    );
  }

  // Lot SAIS3 : pendant la saison, l'aquarelle de saison en thème clair ;
  // l'aquarelle de toujours reste celle du thème sombre.
  const season = seasonalEmptyArt(fallbackKey);
  return (
    <div className={wrapperClass}>
      {season && (
        <img
          src={season.src}
          srcSet={season.srcSet}
          sizes={ILLUSTRATION_SIZES}
          alt={alt}
          loading="lazy"
          decoding="async"
          width={640}
          height={640}
          data-testid="empty-state-season-art"
          className={`${imgClass} dark:hidden`}
          draggable={false}
        />
      )}
      <img
        src={set.src}
        srcSet={set.srcSet}
        sizes={ILLUSTRATION_SIZES}
        alt={alt}
        loading="lazy"
        decoding="async"
        // Width/height intrinsèques = ratio carré 1:1, évite tout CLS
        // quel que soit la variante choisie par le navigateur.
        width={640}
        height={640}
        onError={() => setErrored(true)}
        className={season ? `${imgClass} hidden dark:block` : imgClass}
        draggable={false}
      />
    </div>
  );
};

const SleepingCat = () => <PaintedIllustration fallbackKey="sleepingCat" alt="" />;
const EmptyMailbox = () => <PaintedIllustration fallbackKey="emptyMailbox" alt="" />;
const WalkingDog = () => <PaintedIllustration fallbackKey="walkingDog" alt="" />;
const EmptyCalendar = () => <PaintedIllustration fallbackKey="emptyCalendar" alt="" />;
const HeartBookmark = () => <PaintedIllustration fallbackKey="heartBookmark" alt="" />;
const SitterReady = () => <PaintedIllustration fallbackKey="sitterReady" alt="" />;
const QuietLeaf = () => <PaintedIllustration fallbackKey="quietLeaf" alt="" />;

export const ILLUSTRATIONS = {
  sleepingCat: SleepingCat,
  emptyMailbox: EmptyMailbox,
  walkingDog: WalkingDog,
  emptyCalendar: EmptyCalendar,
  heartBookmark: HeartBookmark,
  sitterReady: SitterReady,
  quietLeaf: QuietLeaf,
} as const;

export type IllustrationKey = keyof typeof ILLUSTRATIONS;

interface EmptyStateProps {
  illustration?: IllustrationKey;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  actionIcon?: LucideIcon;
  onAction?: () => void;
  className?: string;
  /** Lot LIS7 : allure « pinceau » au téléphone : titre et phrase plus grands, bouton peint, lien secondaire. */
  look?: boolean;
  secondaryLabel?: string;
  secondaryTo?: string;
}

const EmptyState = ({
  illustration = "sleepingCat",
  title,
  description,
  actionLabel,
  actionTo,
  actionIcon: ActionIcon = ArrowRight,
  onAction,
  className = "",
  look = false,
  secondaryLabel,
  secondaryTo,
}: EmptyStateProps) => {
  const Illustration = ILLUSTRATIONS[illustration];

  if (look) {
    return (
      <div className={`flex flex-col items-center gap-4 px-2 pb-12 pt-4 text-center ${className}`} data-testid="empty-state-look">
        <Illustration />
        <h2 className="m-0 font-heading text-[24px] font-semibold leading-snug text-foreground">{title}</h2>
        {description && <p className="m-0 max-w-sm text-[18px] leading-relaxed text-foreground/85">{description}</p>}
        {actionLabel && actionTo && (
          <Button asChild size="lg" className="mt-2 min-w-[260px]" {...pinceauProps(actionLabel)}>
            <Link to={actionTo}>{actionLabel}</Link>
          </Button>
        )}
        {secondaryLabel && secondaryTo && (
          <Link to={secondaryTo} className="flex min-h-[48px] items-center text-[17px] font-semibold text-primary underline underline-offset-4">
            {secondaryLabel}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className={`text-center pt-8 pb-12 sm:py-12 px-4 space-y-5 motion-safe:animate-soft-fade-in ${className}`}>
      <Illustration />
      <div className="space-y-2">
        <h3 className="font-heading text-lg font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">{description}</p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo}>
          <Button variant="outline" className="gap-2 mt-2">
            {actionLabel}
            <ActionIcon className="h-4 w-4" />
          </Button>
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <Button variant="outline" className="gap-2 mt-2" onClick={onAction}>
          {actionLabel}
          <ActionIcon className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
