import type { CityOutings, LeashSeason, OutingsMap, Outing } from "@/data/cityGuideOutings";
import { leashEverywhere, outingAnchor, outingRouteUrl, seasonBands, telHref, todayPercent } from "@/lib/guideOutings";
import { useHydrated } from "@/lib/ssr/sink";

/**
 * Lot GVIL14 : guide de ville autour de vraies sorties (maquette validée le
 * 01/01/2027). En-tête, calendrier de la laisse, carte et sorties, lieux
 * fermés, pratique et vétérinaires. Tout le texte est dans la page dès le
 * serveur ; seul le jour courant arrive après la reprise du navigateur.
 */
const WRAP = "mx-auto max-w-[1180px] px-5";
const H2 = "font-heading text-[28px] font-bold leading-[1.12] text-foreground [text-wrap:balance] md:text-[40px]";
const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-primary";

export const OutingsHeader = ({ title, subtitle, intro, data }: { title: string; subtitle: string | null; intro: string; data: CityOutings }) => (
  <header className="overflow-x-clip" data-testid="guide-header">
    <picture>
      <source media="(max-width: 767px)" srcSet={data.hero.mobile} width={800} height={695} />
      <img src={data.hero.src} alt={data.hero.alt} width={1536} height={695} loading="eager" fetchPriority="high" decoding="async" className="block h-[44vh] max-h-[520px] min-h-[260px] w-full object-cover object-[60%_35%] md:h-[56vh]" />
    </picture>
    <div className={WRAP}>
      <div className="relative -mx-5 -mt-11 rounded-t-[26px] bg-background px-5 pt-7 md:mx-0 md:-mt-[90px] md:max-w-[760px] md:rounded-none md:rounded-tr-[28px] md:pl-0 md:pr-11 md:pt-9 md:before:absolute md:before:inset-y-0 md:before:right-full md:before:w-screen md:before:bg-background md:before:content-['']">
        <h1 className="font-heading text-[36px] font-bold leading-[1.08] text-foreground [text-wrap:balance] md:text-[56px]">
          {title}
          {subtitle && <span className="mt-2.5 block text-[19px] font-normal italic leading-snug text-[#8A5D3B] md:text-[24px]">{subtitle}</span>}
        </h1>
        <p className="mt-4 max-w-[38em] text-[17.5px] leading-relaxed text-foreground md:text-[19px]">{intro}</p>
        <nav aria-label="Choisir une sortie" className="mt-6 flex flex-wrap gap-2 md:gap-2.5">
          {data.chips.map((c, i) => (
            <a key={c.target} href={`#${outingAnchor(c.target)}`} className={`inline-flex min-h-[46px] items-center rounded-full border-[1.5px] border-primary px-4 text-[15.5px] font-semibold no-underline md:px-5 md:text-base ${i === 0 ? "bg-primary text-primary-foreground" : "text-primary hover:bg-primary/5"} ${FOCUS}`}>
              {c.label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  </header>
);

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

export const OutingsSeason = ({ season, today }: { season: LeashSeason; today: string }) => {
  const hydrated = useHydrated();
  const [free, leash, rest] = seasonBands(season);
  const now = hydrated ? (leashEverywhere(season, today) ? "laisse" : "libre") : null;
  const at = todayPercent(today);
  return (
    <section className="mt-10 bg-[#F1EADF] py-10 md:mt-14" data-testid="guide-leash-season">
      <div className={WRAP}>
        <h2 className="font-heading text-[25px] font-bold leading-[1.12] text-foreground [text-wrap:balance] md:text-[36px]">
          {now === "laisse" ? season.leashNow : now === "libre" ? season.freeNow : season.title}
        </h2>
        <p className="mt-2.5 max-w-[42em] text-[17px] leading-relaxed text-[#5D574C]">
          {now === "laisse" ? season.leashNowText : now === "libre" ? season.freeNowText : season.text}
        </p>
        <div className="relative mt-16" aria-hidden="true">
          <div className="flex h-[34px] overflow-hidden rounded-full">
            <i style={{ width: `${free}%` }} className="block bg-[#2C6D50]" />
            <i style={{ width: `${leash}%` }} className="block bg-[#C98B55]" />
            <i style={{ width: `${rest}%` }} className="block bg-[#2C6D50]" />
          </div>
          {hydrated && (
            <div className="absolute -top-[26px] h-16 w-0.5 bg-foreground" style={{ left: `${Math.min(99.6, Math.max(0.4, at))}%` }}>
              <span className={`absolute bottom-full whitespace-nowrap text-[14px] font-semibold text-foreground ${at > 75 ? "right-0" : "left-0"}`}>Aujourd'hui</span>
            </div>
          )}
          <div className="mt-2 flex text-[13px] text-[#5D574C] md:text-[14px]">
            {MONTHS.map((m, i) => <span key={i} className="flex-1 text-center">{m}</span>)}
          </div>
        </div>
        <ul className="m-0 mt-4 flex list-none flex-wrap gap-x-7 gap-y-2 p-0 text-[15.5px]">
          {[["#2C6D50", season.freeKey], ["#C98B55", season.leashKey]].map(([color, text]) => (
            <li key={text} className="flex gap-2.5"><span aria-hidden="true" className="mt-[5px] h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: color }} />{text}</li>
          ))}
        </ul>
      </div>
    </section>
  );
};

const Cross = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x - 13} ${y - 13}l26 26m0-26l-26 26`} stroke="#B4472F" strokeWidth={8} strokeLinecap="round" />
);

const DrawnMap = ({ map, outings }: { map: OutingsMap; outings: Outing[] }) => (
  <svg viewBox={map.viewBox} role="img" aria-label={map.label} className="mt-3.5 block h-auto w-full font-body">
    {map.woods.map((d) => <path key={d} d={d} fill="#DDE6D2" />)}
    {map.water.map((p) => <polygon key={p.slice(0, 20)} points={p} fill="#CFE3E1" stroke="#7FAFB0" strokeWidth={4} strokeLinejoin="round" />)}
    {map.names.map((n) => <text key={n.text} x={n.x} y={n.y} fill="#4B463C" className={n.strong ? "text-[42px] font-semibold" : "text-[38px] md:text-[34px]"}>{n.text}</text>)}
    {map.closed.map(([x, y]) => <Cross key={`${x}-${y}`} x={x} y={y} />)}
    {outings.map((o, i) => o.at && (
      <a key={o.title} href={`#${outingAnchor(i + 1)}`} aria-label={`Sortie ${i + 1} : ${o.title}`}>
        <circle cx={o.at[0]} cy={o.at[1]} r={70} fill="transparent" />
        <circle cx={o.at[0]} cy={o.at[1]} r={38} fill="#2C6D50" stroke="#FAF8F5" strokeWidth={7} />
        <text x={o.at[0]} y={o.at[1] + 14} textAnchor="middle" fill="#fff" className="text-[40px] font-semibold">{i + 1}</text>
      </a>
    ))}
  </svg>
);

const OutingItem = ({ outing: o, rank }: { outing: Outing; rank: number }) => (
  <article id={outingAnchor(rank)} className="mb-11 scroll-mt-6 border-b border-[#E3D9C9] pb-9 last:mb-0 last:border-0 last:pb-0">
    {o.photo && (
      <figure className="m-0">
        <img src={o.photo.src} alt={o.photo.alt} width={960} height={540} loading="lazy" decoding="async" className="block aspect-video h-auto w-full rounded-[20px] object-cover" />
        <figcaption className="mt-1.5 text-[13.5px] text-[#5D574C]">{o.photo.caption}</figcaption>
      </figure>
    )}
    <p className={`font-heading text-[19px] italic text-[#8A5D3B] ${o.photo ? "mt-5" : ""}`}>{o.when}</p>
    <h3 className="mt-0.5 flex items-baseline gap-3 font-heading text-[25px] font-bold leading-tight text-foreground md:text-[28px]">
      <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 -translate-y-[3px] items-center justify-center rounded-full bg-[#2C6D50] font-body text-base font-semibold text-white">{rank}</span>
      <span className="[text-wrap:balance]">{o.title}</span>
    </h3>
    <p className="mt-2.5 text-[17px] font-semibold leading-normal text-foreground">{o.facts}</p>
    <p className="mt-2.5 text-[17px] leading-relaxed text-foreground">{o.text}</p>
    <p className={`mt-3 border-l-[3px] pl-4 text-[17px] leading-relaxed text-foreground ${o.tone === "libre" ? "border-[#2C6D50]" : "border-[#C07A45]"}`}>{o.rule}</p>
    <a href={outingRouteUrl(o)} target="_blank" rel="noopener noreferrer" aria-label={`Y aller : ${o.title}`} className={`mt-2.5 inline-flex min-h-11 items-center text-[17px] font-semibold text-primary underline underline-offset-4 ${FOCUS}`}>Y aller</a>
  </article>
);

export const OutingsList = ({ data }: { data: CityOutings }) => (
  <section className={`${WRAP} mt-[52px] grid items-start gap-9 md:mt-[72px] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16`} data-testid="guide-outings">
    <div className="md:sticky md:top-5">
      <h2 className={H2}>{data.listTitle}</h2>
      <p className="mt-2 text-[17px] leading-relaxed text-[#5D574C]">{data.listNote}</p>
      {data.map && <DrawnMap map={data.map} outings={data.outings} />}
    </div>
    <div className="min-w-0">{data.outings.map((o, i) => <OutingItem key={o.title} outing={o} rank={i + 1} />)}</div>
  </section>
);

export const OutingsPractical = ({ data }: { data: CityOutings }) => (
  <div className={WRAP}>
    {data.closed.length > 0 && (
      <section className="mt-[52px] grid gap-x-16 gap-y-3 md:mt-[72px] md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" data-testid="guide-closed">
        <h2 className={H2}>Là où il ne peut pas entrer</h2>
        <ul className="m-0 list-none p-0">
          {data.closed.map((c) => (
            <li key={c.name} className="grid gap-x-5 border-b border-[#E3D9C9] py-3 text-[17px] leading-relaxed md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
              <h3 className="font-body text-[17px] font-semibold text-foreground">{c.name}</h3>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      </section>
    )}
    <section className="mt-[52px] grid items-start gap-9 md:mt-[72px] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-16" data-testid="guide-practical">
      <div>
        <h2 className={H2}>Avant de sortir</h2>
        <div className="mt-5 grid gap-x-10 gap-y-6 md:grid-cols-2">
          {data.practical.map((p) => (
            <div key={p.title}>
              <h3 className="font-heading text-[21px] font-semibold text-foreground">{p.title}</h3>
              <p className="mt-1 text-[17px] leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
      {data.vets.length > 0 && (
        <aside className="rounded-3xl bg-[#F1EADF] p-7" aria-labelledby="guide-vets" data-testid="guide-vets">
          <h2 id="guide-vets" className="font-heading text-[28px] font-bold leading-tight text-foreground">Un vétérinaire, vite</h2>
          <ul className="m-0 mt-3 list-none p-0">
            {data.vets.map((v) => (
              <li key={v.phone} className="border-t border-[#DCCFBA] py-3">
                <p className="text-[17px]">{v.name}</p>
                <p className="text-[15px] text-[#5D574C]">{v.address}</p>
                <a href={telHref(v.phone)} className={`inline-flex min-h-11 items-center text-[17px] font-semibold text-primary underline underline-offset-4 ${FOCUS}`}>{v.phone}</a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </section>
  </div>
);

export const OutingsCredits = ({ data }: { data: CityOutings }) => (
  <p className="mt-10 text-[13.5px] leading-relaxed text-[#5D574C]" data-testid="guide-credits">
    {data.credits.map((c) => (
      <span key={c.text}>{c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{c.text}</a> : c.text} </span>
    ))}
  </p>
);
