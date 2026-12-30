/**
 * Lot CLE6 (09/12/2026, maquette « Le coin et la saison » validée par Jérémie,
 * refonte « carnet » du même soir) : bloc « Le coin de {ville} ».
 *
 * Page de carnet au bord droit déchiré, timbre aquarelle de la région penché,
 * cachet « {VILLE} · À 15 KM », chiffres en grand, une ligne de dates.
 * Visible de tous et servi aux robots dès 3 gestes en 90 jours ; en dessous,
 * l'invitation « Le coin de {ville} attend son premier geste » (guide seul).
 * Saison (cercles encrés, phrase, boutons) derrière le drapeau « Les clés ».
 */
import { useId } from "react";
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { trackEvent } from "@/lib/analytics";
import { cityAt, cityOf } from "@/lib/cityGrammar";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { stampImage } from "@/lib/keysMenagerie";
import {
  PROPOSE_OUTING_HREF,
  SEASON_HOW,
  coinDateLine,
  coinFigures,
  coinSentence,
  coinShown,
  seasonCircles,
  seasonTitle,
  seasonWhisper,
  shareWalkHref,
  type CoinStats,
} from "@/lib/keysCoin";

export const TORN_EDGE =
  "polygon(0 0, 95.4% 0.0%, 96.5% 2.9%, 96.1% 5.6%, 94.6% 9.0%, 94.5% 12.7%, 94.6% 16.3%, 95.8% 19.1%, 94.8% 23.6%, 96.4% 26.7%, 96.2% 31.5%, 97.5% 35.0%, 97.1% 37.7%, 94.9% 40.9%, 95.4% 43.7%, 95.0% 48.2%, 96.4% 52.2%, 96.2% 55.6%, 94.6% 58.3%, 96.6% 61.3%, 95.4% 64.8%, 95.9% 68.8%, 96.9% 72.1%, 95.2% 76.3%, 96.1% 80.2%, 96.7% 84.9%, 97.5% 88.1%, 95.7% 90.9%, 94.9% 95.3%, 94.5% 99.1%, 96.5% 100%, 0 100%)";

const INK = "#2C6D50";
const BROWN = "#8A5D3B";

/** Feuille de carnet : papier chaud, bord droit déchiré, ombre portée douce. */
export function CarnetPage({ children, className = "", labelledBy, testId }: { children: React.ReactNode; className?: string; labelledBy: string; testId: string }) {
  return (
    <div style={{ filter: "drop-shadow(0 8px 14px rgba(90, 60, 30, 0.14))" }}>
      <section
        aria-labelledby={labelledBy}
        data-testid={testId}
        className={`bg-[#FBF6EC] ${className}`}
        style={{ clipPath: TORN_EDGE }}
      >
        {children}
      </section>
    </div>
  );
}

/** Cachet postal circulaire posé sur le timbre. */
export function Postmark({ ring, center, size, color = INK, className = "" }: { ring: string; center: string; size: number; color?: string; className?: string }) {
  const pathId = `cachet-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const text = `${ring} · ${ring} · `;
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" width={size} height={size} className={className} style={{ opacity: 0.85 }}>
      <defs>
        <path id={pathId} d="M60 60 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" />
      </defs>
      <circle cx="60" cy="60" r="48" fill="none" stroke={color} strokeWidth="2.5" />
      <circle cx="60" cy="60" r="30" fill="none" stroke={color} strokeWidth="1.5" />
      <text fontFamily="Outfit, sans-serif" fontSize="10" fontWeight="700" letterSpacing="1" fill={color}>
        <textPath href={`#${pathId}`}>{text}</textPath>
      </text>
      <text x="60" y="64" textAnchor="middle" fontFamily="Outfit, sans-serif" fontSize={center.length > 8 ? 9 : 11} fontWeight="700" fill={color}>
        {center}
      </text>
    </svg>
  );
}

/** Timbre de la région, penché, avec son cachet. */
export function StampWithPostmark({ region, ring, center, size = 92, color }: { region: string; ring: string; center: string; size?: number; color?: string }) {
  const img = stampImage(region);
  const box = Math.round(size * 1.13);
  return (
    <div className="relative shrink-0" style={{ width: box, height: box }} aria-hidden="true">
      {img && (
        <img
          src={img}
          alt=""
          width={400}
          height={400}
          loading="lazy"
          className="absolute left-0 object-contain"
          style={{ top: Math.round(size * 0.04), width: size, height: size, transform: "rotate(-5deg)" }}
        />
      )}
      <Postmark ring={ring} center={center} size={Math.round(size * 0.93)} color={color} className="absolute" />
    </div>
  );
}

const ROTATIONS = [-8, 5, -3, 7, -6, 4, -2, 6, -5, 3, -7, 2];

/** Cercles de la saison : encrés quand un geste a compté. */
/** Lot CLE10b : cercle vide lisible sur le papier crème comme sur le beige du défi (#8F7D66). */
export const EMPTY_CIRCLE = "#8F7D66";

export function SeasonCircles({ target, done, size = 26 }: { target: number; done: number; size?: number }) {
  const c = seasonCircles(target, done);
  if (!c) {
    return (
      <p className="font-heading text-2xl font-semibold text-foreground" data-testid="coin-season-count">
        {Math.min(done, target)} <span className="text-base font-normal text-muted-foreground">sur {target}</span>
      </p>
    );
  }
  return (
    <div role="img" aria-label={`${c.filled} geste${c.filled > 1 ? "s" : ""} sur ${c.total}`} className="flex flex-wrap gap-1.5" data-testid="coin-season-circles">
      {Array.from({ length: c.total }, (_, i) =>
        i < c.filled ? (
          <span
            key={i}
            data-filled="true"
            className="inline-flex items-center justify-center rounded-full"
            style={{ width: size, height: size, background: INK, border: "3px double #FBF6EC", outline: `1.5px solid ${INK}`, transform: `rotate(${ROTATIONS[i % ROTATIONS.length]}deg)` }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#FBF6EC]" />
          </span>
        ) : (
          <span
            key={i}
            className="rounded-full"
            style={{ width: size, height: size, border: `2px dashed ${i === c.filled ? INK : EMPTY_CIRCLE}` }}
          />
        ),
      )}
    </div>
  );
}

function Figures({ stats, size }: { stats: CoinStats; size: "md" | "lg" }) {
  const num = size === "lg" ? "text-[36px]" : "text-[34px]";
  return (
    <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1" data-testid="coin-figures">
      {coinFigures(stats).map((f) => (
        <p key={f.key} className="m-0 flex items-baseline gap-1.5">
          <strong className={`font-heading ${num} font-semibold leading-none text-foreground`}>{f.n}</strong>
          <span className="text-sm text-foreground">{f.label}</span>
        </p>
      ))}
    </div>
  );
}

const primaryBtn =
  "inline-flex min-h-11 items-center rounded-full bg-primary px-[18px] text-[14.5px] font-semibold text-primary-foreground no-underline shadow-[0_6px_14px_rgba(44,109,80,0.24)] hover:bg-primary/90";
const textLink = "inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80";

function GuideActions({ guideSlug, source }: { guideSlug: string; source: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
      <Link to={shareWalkHref(guideSlug)} className={primaryBtn} onClick={() => trackEvent("coin_block_clicked", { metadata: { source, action: "balade", guide: guideSlug } })}>
        Partager une balade
      </Link>
      <Link to={PROPOSE_OUTING_HREF} className={textLink} onClick={() => trackEvent("coin_block_clicked", { metadata: { source, action: "sortie", guide: guideSlug } })}>
        ou proposer une sortie
      </Link>
    </div>
  );
}

/** Invitation d'un coin calme (moins de 3 gestes en 90 jours), guide seul. */
export function CoinInvitation({ guideSlug, city, region }: { guideSlug: string; city: string; region: string | null }) {
  const img = region ? stampImage(region) : null;
  const titleId = `coin-invite-${guideSlug}`;
  return (
    <CarnetPage labelledBy={titleId} testId="coin-invitation" className="flex flex-col gap-3.5 py-6 pl-5 pr-10 md:pl-7 md:pr-16">
      <div className="flex items-end gap-3.5">
        {img && <img src={img} alt="" width={400} height={400} loading="lazy" className="h-24 w-24 shrink-0 object-contain" style={{ transform: "rotate(4deg)" }} />}
        <p className="mb-1.5 font-heading text-[15px] italic text-muted-foreground">Un timbre encore vierge.</p>
      </div>
      <h2 id={titleId} className="m-0 font-heading text-[28px] font-semibold leading-tight text-foreground">
        Le coin {cityOf(city)} attend son premier geste
      </h2>
      <p className="m-0 text-[15px] leading-relaxed text-foreground">
        Une balade avec votre chien, une soirée jeux : le premier geste donne le ton.
      </p>
      <GuideActions guideSlug={guideSlug} source="guide_invitation" />
    </CarnetPage>
  );
}

/**
 * Bloc du coin. variant guide : guide de ville (invitation sous le seuil) ;
 * variant city : page /house-sitting/{ville} (rien sous le seuil, bouton de
 * publication d'annonce).
 */
export default function CoinCarnet({
  stats,
  guideSlug,
  city,
  region,
  variant,
}: {
  stats: CoinStats | null | undefined;
  guideSlug: string;
  city: string;
  region?: string | null;
  variant: "guide" | "city";
}) {
  const { user } = useAuth();
  const { enabled } = useKeysEnabled();
  if (!coinShown(stats)) {
    return variant === "guide" ? <CoinInvitation guideSlug={guideSlug} city={city} region={stats?.region ?? region ?? null} /> : null;
  }
  const s = stats as CoinStats;
  const titleId = `coin-${variant}-${s.guide_slug}`;
  const ring = `${s.city.toUpperCase()} · À 15 KM`;
  const season = enabled ? (
    <div className="flex flex-col gap-3" data-testid="coin-season">
      <p className="m-0 text-[15px] font-semibold text-foreground">{seasonTitle(s)}</p>
      <SeasonCircles target={s.season_target} done={s.season_done} size={variant === "city" ? 22 : 26} />
      <p className="m-0 text-[13px] leading-snug text-muted-foreground">{SEASON_HOW}</p>
      <p className="m-0 font-heading text-base italic leading-snug text-[#3D3A33]">{seasonWhisper(s)}</p>
      {variant === "guide" && <GuideActions guideSlug={s.guide_slug} source="guide" />}
    </div>
  ) : null;
  const cityAction =
    variant === "city" ? (
      <Link
        to={ownerPublishHref(!user, "ville")}
        className={`${primaryBtn} self-start`}
        onClick={() => trackEvent("coin_block_clicked", { metadata: { source: "city_page", action: "annonce", guide: s.guide_slug } })}
      >
        Publier une annonce {cityAt(s.city)}
      </Link>
    ) : null;

  return (
    <CarnetPage
      labelledBy={titleId}
      testId={`coin-carnet-${variant}`}
      className={
        variant === "city"
          ? "flex flex-col gap-5 py-6 pl-5 pr-10 md:flex-row md:items-center md:gap-8 md:pl-7 md:pr-16"
          : "flex flex-col gap-4 py-[22px] pl-5 pr-9 md:pl-7 md:pr-16"
      }
    >
      <div className={variant === "city" ? "flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center md:gap-6" : "contents"}>
        <div className="flex items-center gap-2.5">
          <StampWithPostmark region={s.region} ring={ring} center="3 MOIS" size={variant === "city" ? 112 : 92} />
          <h2 id={titleId} className="m-0 font-heading text-[30px] font-semibold leading-[1.05] text-foreground">
            Le coin {cityOf(s.city)}
          </h2>
        </div>
        <div className="flex flex-col gap-2">
          <Figures stats={s} size={variant === "city" ? "lg" : "md"} />
          <p className="m-0 text-[12.5px] text-muted-foreground">
            Sur Guardiens, {coinDateLine(s.window_from, s.window_to)}, à moins de 15 km
          </p>
          <p className="sr-only">{coinSentence(s)}</p>
        </div>
      </div>
      {(season || cityAction) && (
        <div
          className={
            variant === "city"
              ? "flex shrink-0 flex-col gap-3 border-t-[1.5px] border-dashed border-[#D9C7B0] pt-4 md:w-[250px] md:border-l-[1.5px] md:border-t-0 md:pl-6 md:pt-0"
              : "flex flex-col gap-3 border-t-[1.5px] border-dashed border-[#D9C7B0] pt-4"
          }
        >
          {season}
          {cityAction}
        </div>
      )}
    </CarnetPage>
  );
}

export const SEASON_INK_BROWN = BROWN;
