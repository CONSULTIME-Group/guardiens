/**
 * Lot PER2 (30/12/2026, maquettes https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp, page 14) : la rubrique
 * Sorties, la page d'une ville et celle d'une activité dans une ville. Une seule page, trois portées.
 * L'adresse d'une activité dans une ville reste la même d'une sortie à l'autre ; elle entre à l'index
 * quand un perron y a vécu, et la garde ensuite.
 */
import { useQuery } from "@tanstack/react-query";
import PageMeta from "@/components/PageMeta";
import NotFound from "@/pages/NotFound";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import LoadFailed from "@/components/shared/LoadFailed";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useSearchParams } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { SECTION_OG_IMAGES } from "@/data/siteConstants";
import { fetchPerronsPage } from "@/lib/perronsData";
import { outingDateLabel } from "@/lib/outings";
import { H2, LINK, OutingRow, PerronRow, Scene, TownPicker } from "@/components/perrons/PerronUI";
import WishPanel from "@/components/perrons/WishPanel";
import {
  WISH_PARAM, activityLabel, activityVerb, capital, count, familyOf, isNamedActivity, isOutdoor, nearTown, readWish, townPath, wishParam, type NamedActivity,
} from "@/lib/perrons";

interface Props { town?: string | null; activity?: NamedActivity | null; preview?: boolean }

const SortiesRubrique = ({ town = null, activity = null, preview = false }: Props) => {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["perrons-page", town, activity, user?.id ?? null],
    queryFn: () => fetchPerronsPage(town, activity),
    // À la connexion, la page du visiteur reste affichée ; d'une ville à l'autre, elle se recharge.
    placeholderData: (prev, q) => (q?.queryKey[1] === town && q?.queryKey[2] === activity ? prev : undefined),
  });

  if (isPending) return <div className="mx-auto max-w-5xl space-y-4 px-5 py-6"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-6 w-full" /><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /></div>;
  if (data?.refusal === "town" || data?.refusal === "activity") return <NotFound />;
  const page = data?.page;
  if (!page) return <div className="mx-auto max-w-2xl px-5 py-10"><LoadFailed what="Les sorties n'ont pas pu s'afficher." onRetry={() => void refetch()} /></div>;

  const city = page.town?.city ?? null;
  const path = town ? townPath(town, activity) : "/sorties";
  const near = city ? nearTown(city) : "près de chez vous";
  const title = activity ? `${activityVerb(activity)} ${near}` : city ? `On sort ensemble ${near}` : "On sort ensemble, près de chez vous";
  const lead = activity
    ? "À partir de deux, le groupe se forme. Un capitaine, choisi par les autres, fixe le rendez-vous."
    : "Une marche, une belote, un repas à plusieurs. À partir de deux, le groupe se forme, et un capitaine fixe le rendez-vous.";
  const empty = page.perrons.length === 0 && page.outings.length === 0;
  const wish = readWish(params.get(WISH_PARAM));
  const nextWish = activity && wish?.activity !== activity ? null : wish;
  const others = page.activities.filter(isNamedActivity);
  const crumbs = [
    { label: "Sorties", ...(town ? { href: "/sorties" } : {}) },
    ...(town && city ? [{ label: city, ...(activity ? { href: townPath(town) } : {}) }] : []),
    ...(activity ? [{ label: activityLabel(activity) }] : []),
  ];
  const guide = page.guide && page.guide.places.length > 0 && isOutdoor(activity) ? page.guide : null;

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-24 pt-5 text-foreground sm:px-8" data-testid="sorties-rubrique">
      <PageMeta
        title={activity || city ? title : "Sorties près de chez vous, à quelques-uns"}
        description={activity
          ? `${title}, à quelques-uns : choisissez un mois, et le rendez-vous se fixe dès que vous êtes deux. Guardiens est gratuit.`
          : `Marcher, jouer aux cartes, cuisiner, jardiner ${near}, à quelques-uns, entre membres Guardiens. Guardiens est gratuit.`}
        path={path}
        noindex={preview || (!!town && !page.lived)}
        image={SECTION_OG_IMAGES.sorties.url}
        imageAlt={SECTION_OG_IMAGES.sorties.alt}
      />
      {preview && <p role="status" className="mb-4 rounded-xl bg-accent/40 px-4 py-3 text-base">Aperçu réservé à l'équipe : la page s'ouvre à tous avec le réglage « perrons ».</p>}
      <div className="-ml-4 hidden md:block"><PageBreadcrumb items={crumbs} /></div>

      <header className="flex items-center justify-between gap-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <h1 className="font-heading text-[33px] font-semibold leading-[1.12] [text-wrap:balance] sm:text-[44px]">{title}</h1>
          <p className="text-[17px] leading-relaxed sm:text-lg">{lead}</p>
        </div>
        <span className="hidden md:block"><Scene family={activity ? familyOf(activity).key : "marcher"} size={190} eager /></span>
      </header>

      <div className="mt-2 flex flex-wrap items-center gap-x-6">
        {activity && town && city && <Link to={townPath(town)} className={LINK}>Toutes les sorties {nearTown(city)}</Link>}
        <TownPicker label={city ? "Changer de ville" : "Choisir une ville"} />
      </div>

      {!empty && (
        <ul className="mt-6 grid list-none gap-x-10 gap-y-8 p-0 md:grid-cols-2" aria-label="Les perrons ouverts et les sorties">
          {page.perrons.map((p) => <PerronRow key={p.id} perron={p} back={path} />)}
          {page.outings.map((o) => <OutingRow key={o.id} outing={o} />)}
        </ul>
      )}
      {empty && <p className="mt-5 max-w-2xl text-[17px] leading-relaxed">Le groupe attend sa première personne. Dites oui à un mois : la suivante vous rejoint.</p>}

      <section className="mt-10 border-t border-border pt-8" aria-labelledby="envie">
        <h2 id="envie" className={H2}>{activity ? "Quel mois vous irait ?" : empty ? "Qu'est-ce qui vous ferait plaisir ?" : "Une autre envie ? Dites-nous quoi."}</h2>
        {nextWish && <p className="mt-2 text-[17px]">Votre choix vous attend. Il part quand vous touchez « Ça me dit ».</p>}
        <div className="mt-5">
          <WishPanel key={`${path}|${nextWish ? wishParam(nextWish.activity, nextWish.month) : ""}`} today={page.today} path={path} activity={activity} initial={nextWish} me={page.me} />
        </div>
      </section>

      {page.past.length > 0 && (
        <section className="mt-10" aria-labelledby="deja">
          <h2 id="deja" className={H2}>Ils sont déjà sortis</h2>
          <ul className="mt-3 flex list-none flex-col gap-2 p-0">
            {page.past.map((p) => (
              <li key={`${p.starts_at}-${p.activity}`} className="text-[17px]">
                <span className="font-heading font-semibold">{isNamedActivity(p.activity) ? activityLabel(p.activity) : capital(p.activity_note ?? "Une sortie")}</span>, {outingDateLabel(p.starts_at).toLowerCase()}, {count(p.people, "personne", "personnes").toLowerCase()}
              </li>
            ))}
          </ul>
        </section>
      )}

      {guide && city && (
        <section className="mt-10" aria-labelledby="chemins">
          <h2 id="chemins" className={H2}>Des chemins {nearTown(city)}</h2>
          <p className="mt-2 max-w-2xl text-[17px] leading-relaxed">{guide.places.join(", ")}.</p>
          <Link to={`/guides/${guide.slug}`} className={LINK}>Ouvrir le guide de la ville</Link>
        </section>
      )}

      {town && city && (
        <section className="mt-10" aria-labelledby="aussi">
          <h2 id="aussi" className={H2}>Aussi {nearTown(city)}</h2>
          <div className="mt-1 flex flex-wrap gap-x-6">
            {others.map((a) => <Link key={a} to={townPath(town, a)} className={LINK}>{activityLabel(a)}</Link>)}
            <Link to={`/house-sitting/${town}`} className={LINK}>Garde de maison et d'animaux</Link>
          </div>
        </section>
      )}
      {!town && page.towns.length > 0 && (
        <section className="mt-10" aria-labelledby="villes">
          <h2 id="villes" className={H2}>Dans les autres villes</h2>
          <div className="mt-1 flex flex-wrap gap-x-6">
            {page.towns.map((t) => <Link key={t.slug} to={townPath(t.slug)} className={LINK}>{capital(nearTown(t.city))}</Link>)}
          </div>
        </section>
      )}
    </div>
  );
};

export default SortiesRubrique;
