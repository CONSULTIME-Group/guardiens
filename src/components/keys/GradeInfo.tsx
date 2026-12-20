/**
 * Lot CLE2 (08/12/2026) : pièces d'affichage du grade.
 *
 * - GradeEmblem : la clé du grade, image WebP en trois tailles, texte
 *   alternatif complet (titre et nom de la clé).
 * - GradeInfoButton : le « i » à côté du titre, bulle qui dit ce que montre le
 *   grade et renvoie vers la page publique « Les grades Guardiens ».
 * - GradeBadgeOnPhoto : la pastille de la photo ouvre la même bulle (lot INF1).
 * - GradeLine : titre du grade et « i », sous le prénom d'un profil.
 * - GradeShort : clé de 22 px et titre court, dans les listes.
 */
import { Link } from "@/lib/router-compat";
import { InfoBubble } from "@/components/keys/InfoBubble";
import {
  GRADES_PAGE_PATH,
  emblemAlt,
  emblemSrc,
  gradeDef,
  gradeShortTitle,
  gradeTitle,
  isPublicLevel,
  type EmblemSize,
} from "@/lib/keysGrades";

export function GradeEmblem({
  level,
  city,
  size,
  srcSize,
  decorative = false,
  className = "",
}: {
  level: number;
  city?: string | null;
  /** Taille affichée en pixels. */
  size: number;
  /** Fichier servi ; par défaut le plus petit qui couvre deux fois la taille affichée. */
  srcSize?: EmblemSize;
  decorative?: boolean;
  className?: string;
}) {
  const file: EmblemSize = srcSize ?? (size * 2 <= 48 ? 48 : size * 2 <= 96 ? 96 : 320);
  return (
    <img
      src={emblemSrc(level, file)}
      alt={decorative ? "" : emblemAlt(level, city)}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className={className}
      style={{ width: size, height: size }}
      data-testid="grade-emblem"
    />
  );
}

/** Phrase de la bulle « i » vue par un autre membre. */
export function gradeInfoText(level: number, firstName?: string | null): string {
  const def = gradeDef(level);
  const who = firstName?.trim() || "Ce membre";
  if (def.level <= 2) {
    return `${who} a un profil complet et une identité vérifiée. Le grade est un repère : la présentation, les avis et vos échanges vous en disent plus.`;
  }
  if (def.level === 3) {
    return `${who} a un profil complet, une identité vérifiée et une présence régulière sur Guardiens. Le grade est un repère : la présentation, les avis et vos échanges vous en disent plus.`;
  }
  return `${who} a des gardes et des coups de main confirmés par les membres concernés. Le grade est un repère : la présentation, les avis et vos échanges vous en disent plus.`;
}

/** Contenu de la bulle du grade, partagé par le « i » et la pastille de la photo (lot INF1). */
export function GradeBubbleBody({ level, city, firstName }: { level: number; city?: string | null; firstName?: string | null }) {
  return (
    <>
      <p className="text-[12px] font-bold uppercase tracking-[0.08em] opacity-80">{gradeTitle(level, city)}</p>
      <p className="mt-2 text-[14px] leading-relaxed">{gradeInfoText(level, firstName)}</p>
      <Link
        to={GRADES_PAGE_PATH}
        className="mt-2 inline-flex min-h-[44px] items-center text-[14px] font-semibold underline underline-offset-4"
      >
        Les grades Guardiens
      </Link>
    </>
  );
}

/** Libellé lu par un lecteur d'écran sur la pastille de la photo. */
export function gradeBadgeLabel(level: number, city?: string | null): string {
  return `Grade : ${gradeTitle(level, city)}, voir ce qu'il montre`;
}

export function GradeInfoButton({
  level,
  city,
  firstName,
  label = "Ce que montre le grade",
}: {
  level: number;
  city?: string | null;
  firstName?: string | null;
  label?: string;
}) {
  // Lot INF1 : même bulle, ouverte aussi au survol sur ordinateur.
  return (
    <InfoBubble
      testId="grade-info-bubble"
      trigger={
        <button
          type="button"
          aria-label={label}
          className="-my-2.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          data-testid="grade-info-button"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v6M12 7.5v.5" />
          </svg>
        </button>
      }
    >
      <GradeBubbleBody level={level} city={city} firstName={firstName} />
    </InfoBubble>
  );
}

export function GradeLine({
  level,
  city,
  firstName,
}: {
  level: number | null | undefined;
  city?: string | null;
  firstName?: string | null;
}) {
  if (!isPublicLevel(level)) return null;
  return (
    <div className="mt-1 flex items-center gap-0.5" data-testid="grade-line">
      <p className="text-[16px] font-semibold text-primary font-body">{gradeTitle(level, city)}</p>
      <GradeInfoButton level={level} city={city} firstName={firstName} />
    </div>
  );
}

export function GradeShort({ level, className = "" }: { level: number | null | undefined; className?: string }) {
  if (!isPublicLevel(level)) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary ${className}`} data-testid="grade-short">
      <GradeEmblem level={level} size={22} decorative />
      {gradeShortTitle(level)}
    </span>
  );
}

/**
 * Pastille posée sur la photo de profil. Lot INF1 : elle ouvre la bulle du
 * grade au survol, au toucher et au clavier (elle laissait passer les clics à
 * la photo et ne disait rien). Un toucher sur le reste de la photo l'agrandit
 * toujours.
 */
export function GradeBadgeOnPhoto({
  level,
  city,
  firstName,
  size = 44,
}: {
  level: number | null | undefined;
  city?: string | null;
  firstName?: string | null;
  size?: number;
}) {
  if (!isPublicLevel(level)) return null;
  return (
    <span className="absolute -bottom-1 -right-2" data-testid="grade-photo-badge">
      <InfoBubble
        testId="grade-photo-bubble"
        trigger={
          <button
            type="button"
            aria-label={gradeBadgeLabel(level, city)}
            className="block cursor-help rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            style={{ minWidth: 44, minHeight: 44 }}
            data-testid="grade-photo-badge-button"
          >
            <GradeEmblem level={level} city={city} size={size} decorative className="drop-shadow-[0_2px_4px_rgba(29,27,22,0.18)]" />
          </button>
        }
      >
        <GradeBubbleBody level={level} city={city} firstName={firstName} />
      </InfoBubble>
    </span>
  );
}
