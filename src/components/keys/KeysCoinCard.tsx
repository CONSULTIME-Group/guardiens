/**
 * Lot CLE6 : « Votre coin » du tableau de bord et de la page Récompenses
 * (drapeau « Les clés »). Coin du guide le plus proche du membre
 * (keys_my_coin) : cercles de la saison, ses gestes, objectif atteint avec
 * cachet de saison à l'encre brune et timbre de saison.
 */
import { Link } from "@/lib/router-compat";
import { useMyCoin, useMySeasonStamps } from "@/hooks/useKeysCoin";
import { trackEvent } from "@/lib/analytics";
import { myCoinLine, seasonName, seasonPostmark, seasonThis, seasonWhisper, shareWalkHref } from "@/lib/keysCoin";
import { CarnetPage, SEASON_INK_BROWN, SeasonCircles, StampWithPostmark } from "./CoinCarnet";

export default function KeysCoinCard() {
  const coin = useMyCoin();
  if (!coin) return null;
  const reached = coin.season_reached || coin.season_done >= coin.season_target;
  const titleId = "votre-coin-titre";
  const mine = myCoinLine(coin);
  return (
    <CarnetPage labelledBy={titleId} testId="keys-coin-card" className="flex flex-col gap-3.5 py-5 pl-[18px] pr-9">
      <div className="flex items-center gap-3">
        <StampWithPostmark
          region={coin.region}
          ring={`${coin.city.toUpperCase()} · À 15 KM`}
          center={seasonPostmark(coin.season_start)}
          size={reached ? 76 : 62}
          color={reached ? SEASON_INK_BROWN : undefined}
        />
        <h2 id={titleId} className="m-0 font-heading text-[22px] font-semibold leading-tight text-foreground">
          {reached ? `Le coin de ${coin.city} a fait son ${seasonThis(coin.season_start).split(" ")[1]}` : `Votre coin ${seasonThis(coin.season_start).toLowerCase()}`}
        </h2>
      </div>
      <SeasonCircles target={coin.season_target} done={coin.season_done} />
      <p className="m-0 font-heading text-base italic leading-snug text-[#3D3A33]">
        {mine ?? seasonWhisper(coin)}
      </p>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
        {!reached && (
          <Link
            to={shareWalkHref(coin.guide_slug)}
            className="inline-flex min-h-11 items-center rounded-full bg-primary px-[18px] text-[14.5px] font-semibold text-primary-foreground shadow-[0_6px_14px_rgba(44,109,80,0.24)] hover:bg-primary/90"
            onClick={() => trackEvent("coin_block_clicked", { metadata: { source: "dashboard", action: "balade", guide: coin.guide_slug } })}
          >
            Partager une balade
          </Link>
        )}
        <Link
          to={`/guides/${coin.guide_slug}`}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4"
          onClick={() => trackEvent("coin_block_clicked", { metadata: { source: "dashboard", action: "guide", guide: coin.guide_slug } })}
        >
          Voir le coin
        </Link>
      </div>
    </CarnetPage>
  );
}

/** Timbres de saison gagnés (page Récompenses), rien sans timbre. */
export function SeasonStampsSection() {
  const stamps = useMySeasonStamps();
  if (stamps.length === 0) return null;
  return (
    <section className="rounded-[22px] border border-border bg-card p-[22px]" aria-labelledby="timbres-saison-titre" data-testid="season-stamps">
      <h2 id="timbres-saison-titre" className="font-heading text-xl font-semibold text-foreground">Timbres de saison</h2>
      <ul className="mt-4 flex flex-wrap gap-4">
        {stamps.map((s) => (
          <li key={s.season_start} className="flex items-center gap-2.5">
            <StampWithPostmark region={s.region} ring={`${s.city.toUpperCase()} · À 15 KM`} center={seasonPostmark(s.season_start)} size={56} color={SEASON_INK_BROWN} />
            <span className="text-sm text-foreground">
              {s.city}, {seasonName(s.season_start)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
