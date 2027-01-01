import { Fragment, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import type { CityOutings, LeashSeason, Outing } from "@/data/cityGuideOutings";
import type { CityFacts } from "@/data/cityGuideFacts";
import { parkFilters } from "@/lib/guideLocal";
import { isSnowSeason, leashEverywhere, outingRouteUrl, telHref } from "@/lib/guideOutings";
import { useHydrated } from "@/lib/ssr/sink";
import meadowDog from "@/assets/aquarelles/es-vide-promenade-384.webp";

/**
 * Lot GVIL14 : guide de ville autour de vraies sorties (troisième maquette,
 * validée le 01/01/2027). Photo d'ouverture, règle du moment, sorties choisies
 * par temps disponible, lieux fermés et pratique. Tout le texte est dans la
 * page dès le serveur ; seul le jour courant arrive avec le navigateur.
 */
export const GUIDE_WRAP = "mx-auto max-w-[1180px] px-5";
const H2 = "font-heading text-[30px] font-bold leading-[1.1] text-foreground [text-wrap:balance] md:text-[40px]";
const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-primary";

/** « Aix-en-Provence » ne se coupe pas au trait d'union. Au téléphone, la coupure reste permise. */
const UnbrokenNames = ({ text }: { text: string }) => (
  <>{text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="md:whitespace-nowrap">{part}</span> : part))}</>
);

export const OutingsHeader = ({ title, lead, hero }: { title: string; lead: string; hero: CityOutings["hero"] }) => (
  <header className="relative overflow-hidden text-white" data-testid="guide-header">
    <picture>
      <source media="(max-width: 767px)" srcSet={hero.mobile} width={881} height={643} />
      <img src={hero.src} alt={hero.alt} width={1536} height={643} loading="eager" fetchPriority="high" decoding="async" style={{ objectPosition: hero.position }} className="block h-[min(70vh,560px)] w-full object-cover md:h-[clamp(400px,62vh,580px)]" />
    </picture>
    <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgba(14,22,12,.88),rgba(14,22,12,.6)_42%,rgba(14,22,12,0)_68%)] md:bg-[linear-gradient(90deg,rgba(14,22,12,.82),rgba(14,22,12,.55)_38%,rgba(14,22,12,0)_62%)]" />
    <div className="absolute inset-x-0 bottom-0 pb-[26px] md:pb-11">
      <div className={GUIDE_WRAP}>
        <h1 className="max-w-[8.5em] font-heading text-[42px] font-bold leading-[1.08] text-white [text-shadow:0_1px_14px_rgba(0,0,0,.35)] [text-wrap:balance] md:text-[clamp(44px,5.2vw,68px)]"><UnbrokenNames text={title} /></h1>
        <p className="mt-2.5 max-w-[27em] text-[18px] leading-[1.45] [text-wrap:balance] md:mt-4 md:text-[20px]">{lead}</p>
      </div>
    </div>
  </header>
);

export const OutingsSeason = ({ season, today }: { season: LeashSeason; today: string }) => {
  const hydrated = useHydrated();
  const now = !hydrated ? season.always : leashEverywhere(season, today) ? season.leash : season.free;
  return (
    <section className={`${GUIDE_WRAP} grid grid-cols-[1fr_92px] items-center gap-3.5 pt-[22px] md:grid-cols-[150px_1fr] md:gap-7 md:pt-7`} data-testid="guide-leash-season">
      <div className="order-2 h-[92px] w-[92px] md:order-none md:h-[150px] md:w-[150px]" aria-hidden="true">
        {hydrated && <img src={isSnowSeason(today) ? "/saison/hiver-balade.webp" : meadowDog} alt="" width={150} height={150} className="h-full w-full object-contain" />}
      </div>
      <div>
        <h2 className="font-heading text-[22px] font-bold leading-[1.2] text-foreground md:text-[25px]">{now.title}</h2>
        <p className="mt-1 max-w-[41em] text-[17px] leading-relaxed md:text-[19px]">{now.text}</p>
      </div>
    </section>
  );
};

const Panel = ({ outing: o }: { outing: Outing }) => (
  <>
    <figure className="m-0">
      <img src={o.photo.src} alt={o.photo.alt} width={960} height={540} loading="lazy" decoding="async" style={{ objectPosition: o.photo.position }} className="block aspect-video h-auto w-full rounded-[18px] bg-[#F1EADF] object-cover" />
      <figcaption className="mt-2 text-[14px] text-[#5D574C]">{o.photo.caption}</figcaption>
    </figure>
    <p className="mt-4 text-[18px] font-semibold">{o.facts}</p>
    <p className="mt-2 max-w-[36em] text-[17px] leading-relaxed">{o.text}</p>
    {o.rule && <p className="mt-2.5 max-w-[36em] text-[17px] leading-relaxed text-[#5D574C]">{o.rule}</p>}
    <a href={outingRouteUrl(o)} target="_blank" rel="noopener noreferrer" aria-label={`Itinéraire vers ${o.goal} : ${o.title}`} className={`mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full border-[1.5px] border-primary px-6 text-[17px] font-semibold text-primary no-underline transition-colors hover:bg-primary hover:text-primary-foreground md:w-auto ${FOCUS}`}>
      Itinéraire vers {o.goal}
    </a>
  </>
);

/**
 * Téléphone : chaque sortie se déplie sous sa ligne, et se replie. Ordinateur :
 * la liste reste à gauche, la sortie choisie à droite. Les panneaux fermés
 * restent dans la page, leur photo ne se charge qu'à l'ouverture.
 */
export const OutingsList = ({ outings }: { outings: Outing[] }) => {
  const [open, setOpen] = useState<number | null>(0);
  const rows = useRef<(HTMLHeadingElement | null)[]>([]);
  const id = useId();
  const pick = (i: number) => {
    const phone = window.matchMedia?.("(max-width: 767px)").matches ?? false;
    const next = phone && open === i ? null : i;
    setOpen(next);
    // Le panneau d'avant se referme au-dessus : sans ce rappel, la ligne touchée sort de l'écran.
    if (phone && next !== null) requestAnimationFrame(() => rows.current[i]?.scrollIntoView({ block: "start" }));
  };
  return (
    <section className={`${GUIDE_WRAP} pb-[52px] pt-9 md:pb-9 md:pt-[46px]`} data-testid="guide-outings">
      <h2 className={H2}>Vous avez combien de temps&nbsp;?</h2>
      <div
        className="mt-[18px] md:mt-[26px] md:grid md:min-h-[632px] md:grid-cols-[41fr_53fr] md:gap-x-[6%] md:[grid-template-rows:var(--rows)]"
        style={{ "--rows": `repeat(${outings.length},auto) 1fr` } as CSSProperties}
      >
        {outings.map((o, i) => {
          const on = open === i;
          return (
            <Fragment key={o.title}>
              <h3 ref={(el) => { rows.current[i] = el; }} style={{ gridRow: i + 1 }} className={`m-0 scroll-mt-20 border-t border-[#DDD2C0] font-body md:col-start-1 ${i === outings.length - 1 ? (on ? "md:border-b" : "border-b") : ""}`}>
                <button
                  type="button"
                  id={`${id}-b${i}`}
                  aria-expanded={on}
                  aria-controls={`${id}-p${i}`}
                  onClick={() => pick(i)}
                  className={`relative grid w-full grid-cols-[86px_1fr] items-baseline gap-x-3.5 gap-y-1 pb-[17px] pr-[26px] pt-4 text-left md:grid-cols-[104px_1fr] md:pb-5 md:pt-[19px] ${FOCUS}`}
                >
                  <span className="font-heading text-[20px] font-normal italic leading-[1.1] text-[#8A5D3B] md:text-[23px]">{o.time}</span>
                  <span className={`font-heading text-[21px] font-bold leading-[1.15] md:text-[23px] ${on ? "text-primary" : "text-foreground"}`}>{o.title}</span>
                  <span className="col-start-2 text-[16px] font-normal leading-snug text-[#5D574C]">{o.hint}</span>
                  <span aria-hidden="true" className={`absolute right-1 h-[9px] w-[9px] rotate-45 border-primary ${on ? "top-[30px] border-l-2 border-t-2 md:top-1/2 md:-translate-y-1/2 md:border-l-0 md:border-r-2" : "top-[26px] border-b-2 border-r-2 md:hidden"}`} />
                </button>
              </h3>
              <div id={`${id}-p${i}`} role="region" aria-labelledby={`${id}-b${i}`} className={`${on ? "block" : "hidden"} pb-[26px] md:col-start-2 md:row-[1/-1] md:pb-0`} data-testid="guide-outing">
                <Panel outing={o} />
              </div>
            </Fragment>
          );
        })}
      </div>
    </section>
  );
};

const Facts = ({ title, rows, testId }: { title: string; rows: { title: string; text: string; phone?: string }[]; testId: string }) => (
  <section data-testid={testId}>
    <h2 className="font-heading text-[30px] font-bold leading-[1.1] text-foreground">{title}</h2>
    <dl className="m-0 mt-2.5">
      {rows.map((r) => (
        <div key={r.title} className="border-t border-[#DDD2C0] py-[13px] text-[17px] leading-relaxed">
          <dt className="font-semibold text-foreground">{r.title}</dt>
          <dd className="m-0 text-[#5D574C]">
            {r.text}
            {r.phone && <> <a href={telHref(r.phone)} className={`inline-block whitespace-nowrap py-1.5 font-semibold text-primary underline underline-offset-4 ${FOCUS}`}>{r.phone}</a></>}
          </dd>
        </div>
      ))}
    </dl>
  </section>
);

export const OutingsPractical = ({ data }: { data: CityOutings }) => (
  <div className={`${GUIDE_WRAP} grid gap-10 pt-12 md:grid-cols-2 md:gap-[72px] md:pt-[72px]`}>
    <Facts title="Il n'entre pas" rows={data.closed.map((c) => ({ title: c.name, text: c.text }))} testId="guide-closed" />
    <Facts title="Bon à savoir" rows={data.practical} testId="guide-practical" />
  </div>
);

/** Lot GVIL15 : la liste complète des parcs, pour les villes où elle est longue. Repliée, toujours dans la page. */
export const OutingsParks = ({ facts }: { facts: CityFacts }) => (
  <details className="group border-b border-[#E6D9C4]" data-testid="guide-parks-folded">
    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 text-[17px] font-semibold text-foreground">
      {facts.parksTitle}
      <ArrowRight className="h-4 w-4 shrink-0 rotate-90 text-muted-foreground transition-transform group-open:-rotate-90" aria-hidden="true" />
    </summary>
    <p className="text-foreground/80">{facts.parksNote}</p>
    {parkFilters(facts.parks).map((f) => (
      <div key={f.key} className="mt-5">
        <h3 className="font-heading text-[21px] font-bold text-foreground">{f.label}</h3>
        <ul className="m-0 mt-1 list-none p-0 pb-3 md:columns-2 md:gap-x-[72px]">
          {facts.parks.filter((p) => p.status === f.key).map((p) => (
            <li key={`${p.name}-${p.area}`} className="break-inside-avoid py-1.5 text-[16px] leading-snug text-[#5D574C]">
              <strong className="font-semibold text-foreground">{p.name}</strong>{p.area && `, ${p.area}`}. {p.rule}.
            </li>
          ))}
        </ul>
      </div>
    ))}
  </details>
);

export const OutingsCredits = ({ data }: { data: CityOutings }) => (
  <p className="mt-2 text-[14px] leading-relaxed text-[#5D574C]" data-testid="guide-credits">
    {data.credits.map((c) => (
      <span key={c.text}>{c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{c.text}</a> : c.text} </span>
    ))}
  </p>
);
