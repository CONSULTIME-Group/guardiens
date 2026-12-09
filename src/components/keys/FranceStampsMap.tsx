/**
 * Lot CLE4d (09/12/2026, maquettes « Récompenses » et « Profil public, cartes
 * et timbres » du canevas CLE4 et CLE5) : carte de France des timbres. Un point
 * par commune de la métropole, sans date ni adresse (coordonnées du centre de
 * la commune, arrondies côté base pour un profil). Les communes hors de la
 * métropole se disent sous la carte.
 */
import { FRANCE_PATH, FRANCE_VIEWBOX } from "@/data/franceOutline";
import { elsewhereLine, franceMapLabel, splitMapStamps, type MapStamp } from "@/lib/franceMap";

export default function FranceStampsMap({ stamps, size = 300 }: { stamps: MapStamp[]; size?: number }) {
  const { onMap, elsewhere } = splitMapStamps(stamps);
  const other = elsewhereLine(elsewhere.map((s) => s.commune));
  const pad = 24;
  return (
    <figure className="mx-auto flex flex-col items-center gap-2" style={{ maxWidth: size }} data-testid="france-stamps-map">
      <svg
        viewBox={`${-pad} ${-pad} ${FRANCE_VIEWBOX.width + pad * 2} ${FRANCE_VIEWBOX.height + pad * 2}`}
        role="img"
        aria-label={franceMapLabel(onMap.map((s) => s.commune))}
        className="h-auto w-full"
      >
        <path d={FRANCE_PATH} fill="#EFE8DD" stroke="#C9B9A4" strokeWidth={3} strokeLinejoin="round" />
        {onMap.map((s) => (
          <circle key={`${s.commune}-${s.x.toFixed(0)}-${s.y.toFixed(0)}`} cx={s.x} cy={s.y} r={14} fill="#2C6D50" stroke="#FFFFFF" strokeWidth={5}>
            <title>{s.commune}</title>
          </circle>
        ))}
      </svg>
      {other && <figcaption className="text-center text-[13px] leading-snug text-muted-foreground">{other}</figcaption>}
    </figure>
  );
}
