/**
 * Lot CLE4d (09/12/2026, maquettes « Récompenses » et « Profil public, cartes
 * et timbres » du canevas CLE4 et CLE5) : carte de France des timbres. Un point
 * par commune de la métropole, sans date ni adresse (coordonnées du centre de
 * la commune, arrondies côté base pour un profil). Les communes hors de la
 * métropole se disent sous la carte.
 *
 * Lot INF1 (20/12/2026) : chaque point dit sa commune et sa région au survol,
 * au toucher et au clavier (InfoBubble). Zone de toucher de 44 px autour du
 * point, invisible ; le dessin ne change pas.
 */
import { FRANCE_PATH, FRANCE_VIEWBOX } from "@/data/franceOutline";
import { elsewhereLine, franceMapLabel, splitMapStamps, type MapStamp } from "@/lib/franceMap";
import { STAMP_REGION_LABELS } from "@/lib/keysMenagerie";
import { InfoBubble, BubbleTitle } from "@/components/keys/InfoBubble";

/** Rayon, en unités de la carte, d'une zone de toucher de 44 px pour une carte large de `size` px. */
export function mapHitRadius(size: number, pad = 24): number {
  const unitsPerPx = (FRANCE_VIEWBOX.width + pad * 2) / Math.max(size, 1);
  return Math.round(22 * unitsPerPx);
}

/** Ce que dit la bulle d'un point. */
export function mapPointText(commune: string, region?: string | null): { title: string | null; line: string; label: string } {
  const regionLabel = region ? STAMP_REGION_LABELS[region] ?? null : null;
  return {
    title: regionLabel,
    line: commune,
    label: regionLabel ? `${commune}, ${regionLabel}` : commune,
  };
}

type Stamp = MapStamp & { region?: string | null };

export default function FranceStampsMap({ stamps, size = 300 }: { stamps: Stamp[]; size?: number }) {
  const { onMap, elsewhere } = splitMapStamps(stamps);
  const other = elsewhereLine(elsewhere.map((s) => s.commune));
  const pad = 24;
  const hit = mapHitRadius(size, pad);
  return (
    <figure className="mx-auto flex flex-col items-center gap-2" style={{ maxWidth: size }} data-testid="france-stamps-map">
      <svg
        viewBox={`${-pad} ${-pad} ${FRANCE_VIEWBOX.width + pad * 2} ${FRANCE_VIEWBOX.height + pad * 2}`}
        role="group"
        aria-label={franceMapLabel(onMap.map((s) => s.commune))}
        className="h-auto w-full overflow-visible"
      >
        <path d={FRANCE_PATH} fill="#EFE8DD" stroke="#C9B9A4" strokeWidth={3} strokeLinejoin="round" aria-hidden="true" />
        {onMap.map((s) => {
          const text = mapPointText(s.commune, s.region);
          return (
            <InfoBubble
              key={`${s.commune}-${s.x.toFixed(0)}-${s.y.toFixed(0)}`}
              align="center"
              side="top"
              compact
              testId="map-point-bubble"
              trigger={
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={text.label}
                  className="cursor-help outline-none [&:focus-visible>circle[data-dot]]:stroke-[#1D1B16]"
                  data-testid="map-point"
                >
                  <circle cx={s.x} cy={s.y} r={hit} fill="transparent" />
                  <circle data-dot cx={s.x} cy={s.y} r={22} fill="#2C6D50" stroke="#FFFFFF" strokeWidth={7} />
                </g>
              }
            >
              {text.title && <BubbleTitle>{text.title}</BubbleTitle>}
              <p className={`${text.title ? "mt-1 " : ""}font-heading text-[17px] font-semibold`}>{text.line}</p>
            </InfoBubble>
          );
        })}
      </svg>
      {other && <figcaption className="text-center text-[13px] leading-snug text-muted-foreground">{other}</figcaption>}
    </figure>
  );
}
