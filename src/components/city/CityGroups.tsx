/**
 * Lot VIL8 (31/12/2026, demande de Jérémie à 13 h 16) : les groupes de sortie sur les pages ville,
 * après la garde, qui reste le sujet de la page. Quatre goûts qui ouvrent un groupe (perron_tastes),
 * les goûts partagés autour de la ville, puis les trois temps d'un groupe, avec les mots de l'accueil.
 * Le bloc explique : il n'annonce jamais un groupe qui existerait dans la ville.
 */
import { Link } from "@/lib/router-compat";
import { useHydrated } from "@/lib/ssr/sink";
import { useCityAnswer } from "@/hooks/useCityAnswer";
import { trackEvent } from "@/lib/analytics";
import { MIN_MEMBERS, type CityAnswer } from "@/lib/cityAnswer";
import { parisTodayIso } from "@/lib/sitSearchRules";
import { monthsAhead, nearTown, WISH_PARAM, wishParam, type NamedActivity } from "@/lib/perrons";
import { otherWayTarget } from "@/components/city/CityOtherWays";
import marcheurs from "@/assets/aquarelles/sortie-marcheurs-480.webp";

export const GROUP_TASTES: readonly { label: string; activity: NamedActivity; warm?: boolean }[] = [
  { label: "Randonnée", activity: "randonnee" },
  { label: "Cuisine", activity: "cuisine" },
  { label: "Jeux de société", activity: "jeux_societe" },
  { label: "Jardinage", activity: "jardinage", warm: true },
];

/** Goûts de cityAnswer qui ouvrent un groupe : la photo, la musique et le ski n'en ouvrent aucun. */
const OPENS_GROUP = new Set(["la randonnée", "la cuisine", "le vélo", "le jardinage", "la course à pied", "la lecture", "le cinéma", "le yoga", "les jeux de société"]);
/** Sous ce nombre, un compte désignerait des personnes et découragerait. */
const MIN_FANS = 5;

export const GROUP_STEPS = [
  { title: "Vous dites oui", text: "à une activité que Guardiens vous propose d'après vos goûts, ou à la vôtre." },
  { title: "À partir de deux, le groupe se forme.", text: "Même activité, même mois, à 30 km au plus. D'autres peuvent vous rejoindre." },
  { title: "Vous choisissez le jour ensemble.", text: "Un capitaine, choisi par le groupe, fixe l'heure et le lieu." },
] as const;

/** Les goûts partagés autour de la ville, ou la règle du jeu quand les nombres sont trop petits. */
export function sharedTastes(a: CityAnswer | null): string {
  const told = a && a.members >= MIN_MEMBERS ? a.interests.filter((i) => OPENS_GROUP.has(i.label) && i.count >= MIN_FANS) : [];
  if (!a || told.length === 0) return "Votre envie attend qu'une deuxième personne dise oui.";
  const [first, ...rest] = told;
  return `À moins de ${a.radius} km, ${first.count} membres aiment ${first.label}${rest.map((i, n) => `${n === rest.length - 1 ? " et" : ","} ${i.count} ${i.label}`).join("")}.`;
}

/** Le premier mois proposé ; le jardin attend le printemps quand il est à portée. */
export function groupTarget(taste: { activity: NamedActivity; warm?: boolean }, now: Date): string {
  const months = monthsAhead(parisTodayIso(now));
  const spring = taste.warm ? months.find((m) => Number(m.slice(5, 7)) >= 3 && Number(m.slice(5, 7)) <= 10) : undefined;
  return `/sorties?${WISH_PARAM}=${wishParam(taste.activity, spring ?? months[0])}`;
}

interface Props { slug: string; city: string; lat: number | null; lng: number | null; isMember: boolean }

function LiveTastes({ slug, city, lat, lng }: Props) {
  return <>{sharedTastes(useCityAnswer(slug, city, lat, lng))}</>;
}

export default function CityGroups(props: Props) {
  const { slug, city, isMember } = props;
  const hydrated = useHydrated();
  const onOpen = (taste: string) => { void trackEvent("city_other_way_clicked", { source: "city_page_v2", metadata: { city: slug, way: "sortie", taste }, transport: "beacon" }); };
  return (
    <div data-testid="city-v2-groups">
      <div className="grid gap-4 md:grid-cols-[1.5fr_1fr] md:items-center md:gap-14">
        <div>
          <h2 className="font-heading text-[26px] font-bold leading-tight text-foreground md:text-[32px]">Trouvez avec qui marcher, cuisiner ou jouer {nearTown(city)}</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-foreground/80">Avec ou sans garde, Guardiens rapproche les membres qui aiment la même chose. <span data-testid="city-v2-shared-tastes">{hydrated ? <LiveTastes {...props} /> : sharedTastes(null)}</span></p>
          <p className="mt-4 text-[17px] font-semibold text-foreground">Qu'est-ce qui vous ferait plaisir{"\u00a0"}?</p>
          <ul className="mt-2.5 flex flex-wrap gap-2.5">
            {GROUP_TASTES.map((taste) => (
              <li key={taste.activity}>
                <Link
                  to={hydrated ? groupTarget(taste, new Date()) : "/sorties"}
                  onClick={() => onOpen(taste.activity)}
                  className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-primary px-[18px] text-[17px] font-medium text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [@media(hover:hover)]:hover:bg-primary/5"
                >
                  {taste.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <img src={marcheurs} alt="" width={480} height={480} loading="lazy" decoding="async" className="order-first mx-auto h-[170px] w-auto object-contain md:order-none md:h-[260px]" />
      </div>
      <ul className="mt-6 grid gap-x-12 gap-y-3.5 text-[17px] leading-relaxed md:mt-8 md:grid-cols-3">
        {GROUP_STEPS.map((step) => (
          <li key={step.title} className="text-foreground/80"><strong className="font-semibold text-foreground">{step.title}</strong> {step.text}</li>
        ))}
      </ul>
      <Link to={otherWayTarget("sortie", city, isMember)} onClick={() => onOpen("proposer")} className="mt-2 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">Proposer une sortie à une date précise</Link>
    </div>
  );
}
