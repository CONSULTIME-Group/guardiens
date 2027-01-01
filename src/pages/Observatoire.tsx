/**
 * Observatoire de la garde d'animaux et de maison, `/observatoire-garde-animaux` (lot OBS1,
 * 29/12/2026, maquette validée par Jérémie). Cinq questions : une réponse courte et sourcée, ce
 * que disent nos données et la science, puis un geste (ville, fiche, coût, annonces, inscription).
 *
 * Les chiffres viennent de `src/lib/observatoire.ts`, une édition datée. Seules les gardes
 * ouvertes sont lues en direct : une lecture en échec retire le bloc.
 */
import { type FormEvent, type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link, useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import PageMeta from "@/components/PageMeta";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { rankShowcaseGuards, sitToHomeListing } from "@/components/landing/LiveListingsStrip";
import { useRecentPublishedSits } from "@/hooks/useRecentPublishedSits";
import { publicSitPeriod } from "@/lib/publicOpenSits";
import { hubCities, hubSearchHref } from "@/lib/houseSittingHub";
import { ownerPublishHref, profileSignupHref } from "@/lib/almaVisitorSearch";
import { storageImageSrcSet, storageImageUrl } from "@/lib/storageImage";
import { trackCtaClick } from "@/lib/analytics";
import { deptSlug } from "@/lib/deptLookup";
import {
  absenceCost, BAROMETER, BAROMETER_DATE, BAROMETER_LABEL, BAROMETER_TITLE, FAR_SHARE, monthlyTable, OFFICIAL, ONLY_RELATIVES, ALONE_ROWS, ANIMAL_ROWS, CITY_PRICES, DISTANCE_ROWS, MONTHS, TOP_DEPARTMENTS, DEPARTMENTS, DURATION_ROWS, EDITION_LABEL, euros, GUARDIENS, LANDMARK_GROUPS, LANDMARKS, nb,
  OBS_CITATION, OBS_CSV, OBS_DESCRIPTION, OBS_H1, OBS_PATH, OBS_TITLE, observatoireJsonLd, pct, percent, QUESTIONS, SOURCES, STUDIES,
  WHO_KEEPS, type ObsSource, type Study,
} from "@/lib/observatoire";
import rencontre440 from "@/assets/aquarelles/accueil-rencontre-440.webp";
import rencontre880 from "@/assets/aquarelles/accueil-rencontre-880.webp";

const WRAP = "mx-auto max-w-[1104px] px-5 md:px-6";
const SECTION = `${WRAP} pt-14 md:pt-20`;
const H2 = "max-w-[760px] font-heading text-[28px] font-bold leading-[1.14] text-foreground text-balance md:text-[38px]";
const H3 = "font-heading text-2xl font-bold leading-snug text-balance";
const LEAD = "mt-4 max-w-[760px] md:text-[19px]";
const NOTE = "text-[15px] leading-relaxed text-muted-foreground";
const LINK = "font-semibold text-primary underline underline-offset-4";
const ACTION = `inline-flex min-h-11 items-center ${LINK}`;
const TWO = "grid items-start gap-9 md:grid-cols-2 md:gap-16";
const JSON_LD = observatoireJsonLd();
const CITIES = hubCities([]);
const MONTHLY = monthlyTable();

const SourceName = ({ source }: { source: ObsSource }) =>
  source.url ? (
    <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">{nb(source.label)}</a>
  ) : (
    <>{nb(source.label)}</>
  );

const Science = ({ studies, children }: { studies: Study[]; children?: ReactNode }) => (
  <div>
    <h3 className={`${H3} text-[#8a5d3b]`}>Ce que dit la science</h3>
    <ul className="mt-3 border-b border-border">
      {studies.map((s) => (
        <li key={s.url} className="border-t border-border py-3.5">
          {nb(s.finding)}
          <a href={s.url} target="_blank" rel="noopener noreferrer" className={`mt-1 block underline underline-offset-4 hover:text-foreground ${NOTE}`}>{nb(s.authors)}</a>
        </li>
      ))}
    </ul>
    {children}
  </div>
);

const Bars = ({ rows, wide = false }: { rows: { label: string; value: number }[]; wide?: boolean }) => {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <dl className="mt-4 space-y-3.5">
      {rows.map((r) => (
        <div key={r.label} className={`grid items-center gap-3 ${wide ? "grid-cols-[136px_minmax(0,1fr)_48px]" : "grid-cols-[124px_minmax(0,1fr)_48px]"}`}>
          <dt>{r.label}</dt>
          <dd aria-hidden="true"><span className="block h-5 rounded-r bg-primary" style={{ width: `${(r.value / max) * 100}%` }} /></dd>
          <dd className="text-right font-semibold">{pct(r.value)}</dd>
        </div>
      ))}
    </dl>
  );
};

/** Douze colonnes ; la même série est lue par les lecteurs d'écran dans un tableau. */
const MonthChart = () => {
  const max = Math.max(...MONTHS.map(([, , nights]) => nights));
  return (
    <>
      <div aria-hidden="true" className="mt-6 grid h-[230px] grid-cols-12 items-end gap-1 md:gap-3">
        {MONTHS.map(([month, , nights]) => (
          <div key={month} className="flex h-full flex-col items-center justify-end">
            <span className="text-[13px] font-semibold md:text-base">{Math.round(nights)}</span>
            <span className={`mt-1 w-full rounded-t ${nights > 100 ? "bg-primary" : "bg-primary/40"}`} style={{ height: `${(nights / max) * 170}px` }} />
            <span className="mt-1.5 text-[13px] text-muted-foreground md:hidden">{month[0]}</span>
            <span className="mt-1.5 hidden text-[13px] text-muted-foreground md:block">{month}</span>
          </div>
        ))}
      </div>
      <table className="sr-only">
        <caption>Nuits d'absence par mois en 2025, en millions</caption>
        <thead><tr><th scope="col">Mois</th><th scope="col">Nuits, en millions</th></tr></thead>
        <tbody>{MONTHS.map(([month, , nights]) => <tr key={month}><th scope="row">{month}</th><td>{nights.toLocaleString("fr-FR")}</td></tr>)}</tbody>
      </table>
    </>
  );
};

const Figure = ({ value, warm = false, large = false, children }: { value: string; warm?: boolean; large?: boolean; children: ReactNode }) => (
  <div className="grid grid-cols-[128px_minmax(0,1fr)] items-start gap-3 md:block">
    <p className={`whitespace-nowrap font-heading text-[28px] font-bold leading-none ${large ? "md:text-[76px]" : "md:text-[54px]"} ${warm ? "text-[#8a5d3b]" : "text-primary"}`}>{value}</p>
    <p className="md:mt-2.5">{children}</p>
  </div>
);

const Stepper = ({ label, less, more, value, min, max, onChange }: {
  label: string; less: string; more: string; value: number; min: number; max: number; onChange: (n: number) => void;
}) => {
  const id = useId();
  const button = "flex h-12 w-12 items-center justify-center rounded-lg border border-muted-foreground bg-card text-xl font-semibold disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  return (
    <div className="grid grid-cols-[84px_auto] items-center justify-start md:block">
      <p id={id} className="font-semibold">{label}</p>
      <div role="group" aria-labelledby={id} className="flex items-center gap-2.5 md:mt-2">
        <button type="button" aria-label={less} disabled={value <= min} onClick={() => onChange(value - 1)} className={button}>-</button>
        <span aria-live="polite" className="min-w-10 text-center font-heading text-[32px] font-bold leading-none lining-nums">{value}</span>
        <button type="button" aria-label={more} disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>+</button>
      </div>
    </div>
  );
};

/** Replié au téléphone par le style seulement : le contenu reste dans le HTML servi. */
const PhoneFold = ({ title, children }: { title: string; children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  // Un lien vers la section (« #citer ») ouvre aussi le pli.
  useEffect(() => {
    const openIfTargeted = () => {
      const section = root.current?.closest("section[id]");
      if (section && window.location.hash === `#${section.id}`) setOpen(true);
    };
    openIfTargeted();
    window.addEventListener("hashchange", openIfTargeted);
    return () => window.removeEventListener("hashchange", openIfTargeted);
  }, []);
  return (
    <div ref={root} className="border-t border-border md:border-0">
      <div className="relative flex min-h-14 items-center justify-between gap-3 md:min-h-0">
        <h2 className="font-heading text-[22px] font-bold leading-snug text-balance md:text-[34px]">{nb(title)}</h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={title}
          onClick={() => setOpen((v) => !v)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          <ChevronDown aria-hidden="true" className={`h-5 w-5 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      <div id={id} className={`pb-6 md:block md:pb-0 ${open ? "block" : "hidden"}`}>{children}</div>
    </div>
  );
};

const Observatoire = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ville, setVille] = useState("");
  const [nights, setNights] = useState(10);
  const [dogs, setDogs] = useState(1);
  const [cats, setCats] = useState(1);
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle");
  const { data: sits = [], isLoading: sitsLoading } = useRecentPublishedSits();
  const houses = useMemo(() => rankShowcaseGuards(sits.map(sitToHomeListing).filter((l) => l.photo)).slice(0, 3), [sits]);
  const cost = absenceCost({ nights, dogs, cats });
  const noAnimal = dogs + cats === 0;
  const { homes, sits: data, alone } = GUARDIENS;

  const search = (event: FormEvent) => {
    event.preventDefault();
    if (ville.trim().length < 2) return;
    trackCtaClick("ville", "observatoire");
    navigate(hubSearchHref(ville, CITIES));
  };

  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(`${OBS_CITATION} https://guardiens.fr${OBS_PATH}`);
      setCopy("done");
    } catch {
      setCopy("failed");
    }
  };

  const publish = (
    <Link to={ownerPublishHref(!user, "guide")} onClick={() => trackCtaClick("publier", "observatoire")} className={ACTION}>Publier mon annonce de garde</Link>
  );

  return (
    <>
      <PageMeta title={OBS_TITLE} description={OBS_DESCRIPTION} path={OBS_PATH} type="article" jsonLd={JSON_LD} />
      <div className="min-h-screen bg-background text-[17px] leading-relaxed text-foreground lining-nums">
        <PageBreadcrumb items={[{ label: "Observatoire" }]} />

        <section className={`${WRAP} grid items-center gap-7 pt-6 md:grid-cols-[minmax(0,1fr)_340px] md:gap-16 md:pt-8`} data-testid="obs-hero">
          <div>
            <p className="mb-3 font-semibold text-[#8a5d3b]">Observatoire Guardiens</p>
            <h1 className="font-heading text-[35px] font-bold leading-[1.14] text-balance md:text-[52px]">{OBS_H1}</h1>
            <p className="mt-5 max-w-[620px] text-lg leading-relaxed md:text-xl">
              Qui garde les animaux quand on s'absente, combien de temps ils peuvent rester seuls, combien cela coûte. Les données de
              Guardiens, les chiffres nationaux et ce que dit la science.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
              <Button asChild size="lg"><a href="#qui" onClick={() => trackCtaClick("je_m_absente", "observatoire")}>Je m'absente</a></Button>
              <a href="#ou" onClick={() => trackCtaClick("j_aimerais_garder", "observatoire")} className={`text-lg ${ACTION}`}>J'aimerais garder</a>
            </div>
            <p className={`mt-6 ${NOTE}`}>
              Par <Link to="/auteurs/jeremie" className="underline underline-offset-4">Jérémie</Link> et{" "}
              <Link to="/auteurs/elisa" className="underline underline-offset-4">Elisa</Link>, fondateurs de Guardiens. Mis à jour le {EDITION_LABEL}.
            </p>
          </div>
          <img
            src={rencontre440}
            srcSet={`${rencontre440} 440w, ${rencontre880} 880w`}
            sizes="340px"
            alt="Un propriétaire tend ses clés à une gardienne, un chien assis entre eux."
            width={880}
            height={1167}
            loading="lazy"
            decoding="async"
            className="hidden h-auto w-full md:block"
          />
        </section>

        <section className={SECTION} data-testid="obs-barometre" id="barometre">
          <p className="mb-3 font-semibold text-[#8a5d3b]">{BAROMETER_LABEL}</p>
          <h2 className="max-w-[900px] font-heading text-[30px] font-bold leading-[1.14] text-balance md:text-[44px]">26 millions de chiens et de chats, et nos absences</h2>
          <p className={LEAD}>{nb("Ce que disent les chiffres publics et les études de 2024 à 2026, puis ce que montrent les données de Guardiens.")}</p>
          <div className="mt-8 md:mt-11">
            {OFFICIAL.map(({ theme, figures }) => (
              <div key={theme} className="border-t border-border py-7 md:py-9 lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
                <h3 className={H3}>{theme}</h3>
                <div className="mt-5 grid gap-6 md:grid-cols-3 md:gap-9 lg:mt-0">
                  {figures.map(({ value, text, source }) => (
                    <div key={value}>
                      <p className="whitespace-nowrap font-heading text-[36px] font-bold leading-none text-[#8a5d3b] md:text-[29px] lg:text-[30px] xl:text-[35px]">{nb(value)}</p>
                      <p className="mt-2">{nb(text)}<span className={`mt-1 block ${NOTE}`}><SourceName source={source} /></span></p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-9 md:pt-12">
            <p className="mb-3 font-semibold text-primary">Sur Guardiens</p>
            <h3 className="max-w-[900px] font-heading text-[28px] font-bold leading-[1.14] text-balance md:text-[40px]">{BAROMETER_TITLE.replace("100 km", "100\u00a0km")}</h3>
            <div className="mt-8 grid items-center gap-7 md:mt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-16">
              <div>
                <p className="font-heading text-[88px] font-bold leading-[0.9] text-primary md:text-[136px]">{pct(FAR_SHARE)}</p>
                <p className="mt-4 max-w-[400px] md:text-[19px]">des candidatures viennent de plus de 100{"\u00a0"}km. Une sur deux vient de plus de {BAROMETER.distances.medianKm}{"\u00a0"}km. Durée médiane d'une garde demandée : {BAROMETER.medianNights} nuits.</p>
              </div>
              <div>
                <h4 className={H3}>De la maison du gardien à la vôtre</h4>
                <Bars rows={DISTANCE_ROWS} wide />
              </div>
            </div>
            <p className={`mt-8 max-w-[820px] ${NOTE}`}>
              Distances relevées au {BAROMETER_DATE} : candidatures de {BAROMETER.distances.sitters} gardiens, à vol d'oiseau, en France métropolitaine. Le site a ouvert le 13 mai
              2026 : les annonces sont encore rares dans certains départements, ce qui peut allonger les distances.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
              <a href={OBS_CSV} download onClick={() => trackCtaClick("barometre_tableau", "observatoire")} className={ACTION}>Télécharger les chiffres</a>
              <a href="#citer" onClick={() => trackCtaClick("barometre_citer", "observatoire")} className={ACTION}>Citer le baromètre</a>
            </div>
          </div>
        </section>

        <section className={SECTION} data-testid="obs-population">
          <h2 className={H2}>{nb(QUESTIONS.population.q)}</h2>
          <p className={LEAD}>{nb(QUESTIONS.population.a)}</p>
          <p className={`mt-2 ${NOTE}`}><SourceName source={SOURCES.facco} /> : <SourceName source={{ ...SOURCES.foyers, label: "qui possède un chien ou un chat" }} />.</p>
          <div className={`mt-9 ${TWO}`}>
            {TOP_DEPARTMENTS.map(({ species, rows }) => (
              <table key={species} className="w-full border-collapse self-start text-left">
                <caption className={`mb-1.5 text-left ${H3}`}>Où vivent le plus de {species}</caption>
                <thead className="sr-only"><tr><th scope="col">Département</th><th scope="col">Nombre de {species} identifiés</th></tr></thead>
                <tbody>
                  {rows.map(([name, n]) => (
                    <tr key={name} className="border-b border-border">
                      <th scope="row" className="py-3 pr-4 font-normal">{name}</th>
                      <td className="whitespace-nowrap py-3 text-right font-semibold">{n.toLocaleString("fr-FR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </div>
          <p className={`mt-4 ${NOTE}`}>Les trois premiers départements. Source : <SourceName source={SOURCES.departements} />.</p>
        </section>

        <section id="qui" className={`${SECTION} scroll-mt-20`} data-testid="obs-qui">
          <h2 className={H2}>{nb(QUESTIONS.who.q)}</h2>
          <p className={LEAD}>{nb(QUESTIONS.who.a)}</p>
          <div className={`mt-9 ${TWO}`}>
            <div>
              <h3 className={H3}>{nb("À qui confieriez-vous votre animal ?")}</h3>
              <Bars rows={WHO_KEEPS.map(([label, value]) => ({ label, value }))} />
              <p className={`mt-4 ${NOTE}`}><SourceName source={SOURCES.ipsos} />. Plusieurs réponses possibles.</p>
            </div>
            <div>
              <Science studies={STUDIES.hospital} />
              <form onSubmit={search} className="mt-8 flex max-w-[420px] items-end gap-2.5">
                <label className="min-w-0 flex-1 text-[15px] font-semibold">
                  Les gardiens à proximité de chez vous
                  <Input value={ville} onChange={(e) => setVille(e.target.value)} placeholder="Votre ville" maxLength={100} className="mt-1.5 h-12 border-muted-foreground bg-card text-base font-normal" />
                </label>
                <button type="submit" className="h-12 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Voir</button>
              </form>
            </div>
          </div>
        </section>

        <section className={SECTION} data-testid="obs-seul">
          <h2 className={H2}>{nb(QUESTIONS.alone.q)}</h2>
          <p className={LEAD}>{nb(QUESTIONS.alone.a)}</p>
          <p className={`mt-2 ${NOTE}`}>Conseils de <SourceName source={SOURCES.rspca} /> et de <SourceName source={SOURCES.catsProtection} />.</p>
          <div className={`mt-9 ${TWO}`}>
            <div>
              <h3 className={`${H3} text-primary`}>Ce que demandent les propriétaires</h3>
              <table className="mt-1.5 w-full border-collapse text-left">
                <caption className="sr-only">Durée maximale seul, selon les propriétaires inscrits sur Guardiens</caption>
                <thead>
                  <tr className="text-[15px] text-muted-foreground">
                    <th scope="col" className="w-1/2 py-3 pr-3 font-semibold">Seul au maximum</th>
                    <th scope="col" className="py-3 pr-3 font-semibold">Chats</th>
                    <th scope="col" className="py-3 font-semibold">Chiens</th>
                  </tr>
                </thead>
                <tbody>
                  {ALONE_ROWS.map((r) => (
                    <tr key={r.label} className="border-t border-border">
                      <th scope="row" className="py-3 pr-3 font-normal">{r.label}</th>
                      <td className="py-3 pr-3 font-semibold">{pct(r.cats)}</td>
                      <td className="py-3 font-semibold">{pct(r.dogs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className={`mt-3 ${NOTE}`}>Données Guardiens au {EDITION_LABEL} : {alone.cats.total} chats et {alone.dogs.total} chiens dont le propriétaire a répondu.</p>
              <a href="/telechargements/fiche-animal-guardiens.docx" download onClick={() => trackCtaClick("fiche_animal", "observatoire")} className={`mt-4 ${ACTION}`}>Télécharger la fiche santé et habitudes de l'animal</a>
              <p className={NOTE}>Word, 2 pages, à remplir et à laisser au gardien</p>
            </div>
            <Science studies={[...STUDIES.dogsAlone, ...STUDIES.catsAlone]} />
          </div>
        </section>

        <section className={SECTION} data-testid="obs-chez-lui">
          <h2 className={H2}>{nb(QUESTIONS.home.q)}</h2>
          <p className={LEAD}>{nb(QUESTIONS.home.a)}</p>
          <div className={`mt-9 ${TWO}`}>
            <div>
              <h3 className={`${H3} text-primary`}>Chez les propriétaires Guardiens</h3>
              <div className="mt-4 space-y-5">
                <Figure value={pct(percent(homes.several, homes.total))}>des foyers ont au moins deux animaux à faire garder ensemble.</Figure>
                <Figure value={pct(percent(homes.dogAndCat, homes.total))}>font vivre chien et chat sous le même toit.</Figure>
                <Figure value={pct(percent(GUARDIENS.seniors.cats.old, GUARDIENS.seniors.cats.total))}>des chats et {pct(percent(GUARDIENS.seniors.dogs.old, GUARDIENS.seniors.dogs.total))} des chiens ont dix ans ou plus.</Figure>
              </div>
              <p className={`mt-4 ${NOTE}`}>Données Guardiens au {EDITION_LABEL} : {homes.total} foyers ayant décrit leurs animaux. Âge connu pour {GUARDIENS.seniors.cats.total} chats et {GUARDIENS.seniors.dogs.total} chiens.</p>
              <div className="mt-4">{publish}</div>
            </div>
            <Science studies={STUDIES.boarding}>
              <p className={`mt-3 ${NOTE}`}>
                {nb("Nous cherchons encore une étude qui compare directement la pension et le gardien à domicile. Vous en connaissez une ?")}{" "}
                <Link to="/contact" className={LINK}>Écrivez-nous</Link>
              </p>
            </Science>
          </div>
        </section>

        <section className={SECTION} data-testid="obs-cout">
          <h2 className={H2}>{nb(QUESTIONS.cost.q)}</h2>
          <p className={LEAD}>{nb(QUESTIONS.cost.a)}</p>
          <div className="mt-7 flex flex-col gap-3.5 md:flex-row md:gap-10">
            <Stepper label="Nuits" less="Une nuit de moins" more="Une nuit de plus" value={nights} min={1} max={90} onChange={setNights} />
            <Stepper label="Chiens" less="Un chien de moins" more="Un chien de plus" value={dogs} min={0} max={9} onChange={setDogs} />
            <Stepper label="Chats" less="Un chat de moins" more="Un chat de plus" value={cats} min={0} max={9} onChange={setCats} />
          </div>
          <table className="mt-6 block w-full border-collapse text-left md:table">
            <caption className="sr-only">Coût estimé selon la solution de garde</caption>
            <thead className="hidden md:table-header-group">
              <tr className="text-[15px] text-muted-foreground">
                <th scope="col" className="py-3 pr-3 font-semibold">Solution</th>
                <th scope="col" className="py-3 pr-3 font-semibold">Où est l'animal</th>
                <th scope="col" className="py-3 font-semibold">Pour votre absence</th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group" aria-live="polite">
              {[
                ["Garde de maison avec Guardiens", "Chez vous, avec un gardien sur place", "Gratuit", "text-primary"],
                ["Visites à domicile", "Chez vous, deux visites par jour", noAnimal ? "Ajoutez un animal" : euros(cost.visits), ""],
                ["Pension", "En établissement", noAnimal ? "Ajoutez un animal" : euros(cost.boarding), ""],
              ].map(([name, place, price, tone]) => (
                <tr key={name} className="block border-t border-border py-3 md:table-row md:py-0">
                  <th scope="row" className="block pr-3 font-semibold md:table-cell md:py-3">{name}</th>
                  <td className="block pr-3 md:table-cell md:py-3">{place}</td>
                  <td className={`block text-xl font-bold md:table-cell md:py-3 ${tone}`}>{price}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={`mt-3 max-w-[820px] ${NOTE}`}>
            Tarifs médians : 687 pensions pour les chiens, 97 pour les chats, 409 établissements pour les visites. Une nuit pour un chien va de
            18,50{"\u00a0"}€ en Bourgogne-Franche-Comté à 30{"\u00a0"}€ en Île-de-France. Source : <SourceName source={SOURCES.prix} />.
          </p>
          <h3 className={`mt-10 ${H3}`}>Un gardien payé qui dort chez vous, ville par ville</h3>
          <table className="mt-1.5 w-full max-w-[820px] border-collapse text-left">
            <caption className="sr-only">Prix d'une nuit pour un chien gardé chez son propriétaire</caption>
            <thead className="sr-only"><tr><th scope="col">Ville</th><th scope="col">Prix par nuit</th></tr></thead>
            <tbody>
              {CITY_PRICES.map(([city, price]) => (
                <tr key={city} className="border-b border-border">
                  <th scope="row" className="py-3 pr-4 font-normal">{city}</th>
                  <td className="whitespace-nowrap py-3 text-right font-semibold">{euros(price)} la nuit</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={`mt-3 ${NOTE}`}>Pour un chien. Source : <SourceName source={SOURCES.villes} />.</p>
          <p className="mt-6">
            <Link to="/actualites/prix-garde-animaux-maison" className="font-semibold text-primary underline underline-offset-4">
              Tous les prix d'une garde, à la semaine et par région
            </Link>
          </p>
        </section>

        <section className={SECTION} data-testid="obs-saison">
          <h2 className={H2}>{nb(QUESTIONS.season.q)}</h2>
          <p className={LEAD}>{nb(QUESTIONS.season.a)}</p>
          <h3 className={`mt-9 ${H3}`}>Les nuits d'absence, mois par mois, en millions</h3>
          <MonthChart />
          <p className={`mt-4 ${NOTE}`}><SourceName source={SOURCES.saison} />.</p>
        </section>

        <div id="ou" className="scroll-mt-20" />
        {(sitsLoading || houses.length > 0) && (
          <section className={SECTION} aria-busy={sitsLoading} data-testid="obs-gardes">
            <h2 className={H2}>{nb("Où cherche-t-on des gardiens en ce moment ?")}</h2>
            <div className="mt-6 grid auto-cols-[78%] grid-flow-col gap-4 overflow-x-auto md:auto-cols-auto md:grid-flow-row md:grid-cols-3 md:gap-7 md:overflow-visible">
              {sitsLoading
                ? [0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-[14px] bg-muted" aria-hidden="true" />)
                : houses.map((l) => (
                    <Link key={l.id} to={l.href} className="group block">
                      <img
                        src={storageImageUrl(l.photo, { width: 480, height: 360 }) || l.photo!}
                        srcSet={storageImageSrcSet(l.photo, [400, 640], 75, 4 / 3)}
                        sizes="(min-width: 768px) 33vw, 78vw"
                        alt={l.title}
                        width={480}
                        height={360}
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-[14px] object-cover"
                      />
                      <span className="mt-3.5 block font-heading text-[22px] font-bold leading-snug group-hover:underline">{l.place || l.city || "Garde de maison"}</span>
                      <span className="block text-muted-foreground">{publicSitPeriod(l.date, l.endDate)}</span>
                    </Link>
                  ))}
            </div>
            <Link to="/annonces" className={`mt-4 ${ACTION}`}>Voir les gardes ouvertes</Link>
          </section>
        )}

        <section className={SECTION} data-testid="obs-deroule">
          <h2 className={H2}>{nb(QUESTIONS.course.q)}</h2>
          <p className={LEAD}>{nb(QUESTIONS.course.a)}</p>
          <div className={`mt-9 ${TWO}`}>
            <div className="space-y-5">
              <Figure value={`${data.daysBefore} jours`}>avant le départ : c'est le moment où les propriétaires publient leur annonce.</Figure>
              <Figure value={`${data.firstApplicationHours} heures`}>pour recevoir la première candidature, en délai médian.</Figure>
              <Figure value={String(GUARDIENS.signups.perWeek)}>nouveaux inscrits par semaine, en moyenne depuis l'ouverture du site.</Figure>
              <Figure value={pct(percent(data.weekend, data.total))}>des gardes commencent un vendredi, un samedi ou un dimanche.</Figure>
            </div>
            <div>
              <h3 className={H3}>Combien de temps dure une garde</h3>
              <Bars rows={DURATION_ROWS} wide />
              <h3 className={`mt-10 ${H3}`}>Quels animaux attendent le gardien</h3>
              <Bars rows={ANIMAL_ROWS} wide />
            </div>
          </div>
          {MONTHLY.dates.length > 1 && (
            <div className="mt-12 overflow-x-auto" data-testid="obs-releves">
              <table className="w-full border-collapse text-left">
                <caption className={`mb-1.5 text-left ${H3}`}>Relevé après relevé</caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="sr-only">Indicateur</th>
                    {MONTHLY.dates.map((d) => <th key={d} scope="col" className="min-w-[112px] py-3 pl-4 text-right font-semibold">{d}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {MONTHLY.rows.map(({ label, values }) => (
                    <tr key={label} className="border-b border-border">
                      <th scope="row" className="min-w-[150px] py-3 font-normal">{nb(label)}</th>
                      {values.map((v, i) => <td key={MONTHLY.dates[i]} className="whitespace-nowrap py-3 pl-4 text-right font-semibold">{nb(v)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className={`mt-6 ${NOTE}`}>
            Guardiens est un site récent, ouvert le 13 mai 2026. Données relevées jusqu'au {EDITION_LABEL}, durées et délais médians. Les gardes décrites ici se trouvent en France métropolitaine. Le délai
            de la première candidature porte sur les annonces qui en ont reçu une. Ces chiffres se précisent à chaque édition.
          </p>
        </section>

        <section className="mt-14 bg-primary text-primary-foreground md:mt-20" data-testid="obs-gardien">
          <div className={`${WRAP} flex flex-wrap items-center justify-between gap-x-12 gap-y-5 py-12`}>
            <div className="max-w-[640px]">
              <h2 className="font-heading text-[28px] font-bold leading-tight md:text-[34px]">{nb("Vous aimeriez garder des maisons ?")}</h2>
              <p className="mt-2.5 text-lg">Une région à découvrir, une maison à vivre, des animaux pour compagnie.</p>
            </div>
            <Link
              to={user ? "/annonces" : profileSignupHref("sitter", "/annonces")}
              onClick={() => trackCtaClick("devenir_gardien", "observatoire")}
              className="inline-flex min-h-[52px] items-center rounded-pill bg-background px-7 font-semibold text-primary hover:bg-background/90"
            >
              {user ? "Voir les annonces" : "Devenir gardien"}
            </Link>
          </div>
        </section>

        <div className={`${WRAP} pb-14 pt-10 md:space-y-20 md:pb-20 md:pt-20`}>
          <section data-testid="obs-reperes">
            <PhoneFold title="Les repères nationaux">
              <table className="block w-full border-collapse text-left md:mt-5 md:table">
                <caption className="sr-only">Chiffres nationaux sur les animaux, les absences et la maison</caption>
                <thead className="hidden md:table-header-group">
                  <tr className="text-[15px] text-muted-foreground">
                    <th scope="col" className="w-1/4 py-3 pr-3 font-semibold">Sujet</th>
                    <th scope="col" className="py-3 pr-3 font-semibold">Chiffre</th>
                    <th scope="col" className="w-1/3 py-3 font-semibold">Source et période</th>
                  </tr>
                </thead>
                {LANDMARK_GROUPS.map((g) => (
                  <tbody key={g} className="block md:table-row-group">
                    <tr className="block md:table-row">
                      <th scope="rowgroup" colSpan={3} className="block pb-2 pt-6 font-heading text-xl font-semibold text-primary md:table-cell">{g}</th>
                    </tr>
                    {LANDMARKS.filter((l) => l.group === g).map((l) => (
                      <tr key={l.topic} className="block border-t border-border py-3 md:table-row md:py-0">
                        <th scope="row" className="block pr-3 font-normal md:table-cell md:py-3">{l.topic}</th>
                        <td className="block pr-3 font-semibold md:table-cell md:py-3">{nb(l.value)}</td>
                        <td className="block text-muted-foreground md:table-cell md:py-3"><SourceName source={l.source} /></td>
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
              <a href={OBS_CSV} download onClick={() => trackCtaClick("telecharger_csv", "observatoire")} className={`mt-4 ${ACTION}`}>Télécharger tous les chiffres</a>
              <p className={NOTE}>Tableau CSV, sources et dates incluses</p>
            </PhoneFold>
          </section>

          <section data-testid="obs-departements">
            <PhoneFold title="Et près de chez vous ?">
              <p className="md:mt-3.5">Les gardiens et les annonces, département par département.</p>
              <ul className="mt-2 flex flex-wrap gap-x-6">
                {DEPARTMENTS.map((d) => (
                  <li key={d}><Link to={`/departement/${deptSlug(d)}`} className="inline-flex min-h-11 items-center text-lg text-primary underline underline-offset-4">{d}</Link></li>
                ))}
                <li><Link to="/departement" className={`text-lg ${ACTION}`}>Tous les départements</Link></li>
              </ul>
            </PhoneFold>
          </section>

          <div className="md:grid md:grid-cols-2 md:gap-16">
            <section data-testid="obs-methode">
              <PhoneFold title="D'où viennent ces chiffres">
                <p className="md:mt-3.5">
                  Les chiffres nationaux sont les plus récents que nous ayons trouvés, avec leur source et leur année. Les études scientifiques, de 2022 à 2026,
                  sont citées avec leur pays et leur effectif, parfois petit. Les données Guardiens viennent des annonces et des profils de nos
                  membres, depuis l'ouverture du site le 13 mai 2026 : elles décrivent une communauté jeune, qui grandit chaque semaine.
                </p>
                <p className="mt-3.5">
                  Références complètes sur demande. Un chiffre à corriger, une étude à ajouter : <Link to="/contact" className={LINK}>écrivez-nous</Link>.
                </p>
              </PhoneFold>
            </section>
            <section id="citer" className="scroll-mt-20 border-b border-border md:border-0" data-testid="obs-citer">
              <PhoneFold title="Citer l'Observatoire">
                <p className="md:mt-3.5">Journalistes, vétérinaires, associations : les données Guardiens sont à reprendre librement, avec un lien vers cette page.</p>
                <p className="mt-4 border-y border-border py-4 font-heading text-lg italic">{OBS_CITATION}</p>
                <button type="button" onClick={copyCitation} className="mt-3.5 min-h-11 rounded-lg border border-primary px-5 text-base font-semibold text-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  Copier la citation
                </button>
                <p role="status" className={`mt-2 ${NOTE}`}>
                  {copy === "done" && "Citation copiée."}
                  {copy === "failed" && "Votre navigateur bloque la copie : sélectionnez le texte ci-dessus."}
                </p>
              </PhoneFold>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default Observatoire;
