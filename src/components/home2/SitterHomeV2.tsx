/** Lot TDB2 : nouvel accueil gardien. Une maison en tête, d'autres gardes, puis ce qui se passe à côté. */
import { lazy, Suspense, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Link } from "@/lib/router-compat";
import type { AffinitySitCard } from "@/hooks/useSitterTopAffinitySits";
import type { SitterPendingApplication } from "@/hooks/useSitterDashboardData";
import { usePerronIdea } from "@/hooks/usePerronIdea";
import { useSitSignals } from "@/hooks/useHomeV2Data";
import { canShowAffinityPercent } from "@/lib/affinityDisplay";
import { formatCityLabel } from "@/lib/cityLabel";
import { formatDateFr } from "@/lib/formatDateRangeFr";
import { capFirst, inLetters, kmLabel, petsLine, keepDates, shortRange, type SitSignals } from "@/lib/homeV2";
import { FAR_KM, FEW, NEAR_KM, likesWords, sitsOnPath } from "@/lib/homeAround";
import { activityVerb, isNamedActivity, monthName } from "@/lib/perrons";
import { ofCity } from "@/lib/cityWords";
import { cn } from "@/lib/utils";
import AlmaHomeLine from "./AlmaHomeLine";
import NearYou from "./NearYou";
import type { HomeReview } from "@/lib/firstKey";
import WeekGestureBand from "./WeekGestureBand";
import OutingStop, { GROUP_RULE, OutingAnswer, isStop } from "./OutingStop";
import WeeksPath, { Leaf, Stop, StopWait } from "./WeeksPath";
import { BrushLink, EYEBROW, H1, Hero, LEAD, LINK, SOFT, Village, WRAP, trackHome } from "./parts";
import bonjour from "@/assets/aquarelles/arrivee-bonjour-360.webp";
import maison from "@/assets/aquarelles/univers-gardes-320.webp";

const PerronInvite = lazy(() => import("@/components/perrons/PerronInvite"));

export interface ProfileGap { key: "photo" | "mots" | "ville"; title: string; hint: string; cta: string; to: string; done: boolean }

export function profileGaps(p: { hasAvatar: boolean; hasBio: boolean; hasPostalCode: boolean }): ProfileGap[] {
  return [
    { key: "ville", title: "Votre ville", hint: "Pour voir les gardes autour de vous.", cta: "Ajouter ma ville", to: "/profile?focus=postal_code", done: p.hasPostalCode },
    { key: "photo", title: "Votre photo", hint: "Un visage souriant suffit.", cta: "Ajouter ma photo", to: "/profile?section=identite", done: p.hasAvatar },
    { key: "mots", title: "Quelques mots sur vous", hint: "Vos animaux, vos envies, vos habitudes.", cta: "Écrire quelques mots", to: "/profile?section=identite&focus=bio", done: p.hasBio },
  ];
}

export function sitTitle(s: Pick<AffinitySitCard, "owner_first_name" | "city" | "place_city">): string {
  const name = (s.owner_first_name ?? "").trim();
  const city = formatCityLabel((s.city || "").trim() || (s.place_city || "").trim());
  if (name && city) return `Chez ${capFirst(name)}, à ${city}`;
  return name ? `Chez ${capFirst(name)}` : city ? `Une maison à ${city}` : "Une maison à garder";
}

export const affinityOf = (s: AffinitySitCard): number | null =>
  s.affinity && s.affinity.scoreReliable && canShowAffinityPercent(s.affinity) ? Math.round(s.affinity.score) : null;

function Steps({ rows }: { rows: Array<{ key: string; title: string; hint?: string; done: boolean }> }) {
  return (
    <ul className="m-0 mt-4 flex list-none flex-col gap-3.5 p-0">
      {rows.map((r) => (
        <li key={r.key} className="flex items-start gap-3">
          <span aria-hidden="true" className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full", r.done ? "bg-primary text-primary-foreground" : "border-2 border-[#A89A85]")}>
            {r.done && <Check className="h-4 w-4" strokeWidth={3} />}
          </span>
          <span className="flex flex-col pt-0.5">
            <span className="text-[17px] font-semibold leading-tight">{r.title}<span className="sr-only">{r.done ? ", fait" : ", à venir"}</span></span>
            {!r.done && r.hint && <span className={SOFT}>{r.hint}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export interface SitterHomeV2Props {
  firstName?: string | null;
  desktop: boolean;
  today: string;
  loading: boolean;
  sits: AffinitySitCard[];
  appliedSitIds: string[];
  openCount: number;
  pending: SitterPendingApplication | null;
  gaps: ProfileGap[];
  /** Garde en cours, garde à venir ou avis à laisser : le récit existant garde la tête. */
  story?: ReactNode;
  /** Garde finie dont l'avis du gardien est attendu (lot CLE15). */
  review?: HomeReview | null;
  /** Bandeaux qui demandent une action (réponse à une candidature reçue, annonce publiée…). */
  notices?: ReactNode;
  /** Cartes d'information, une seule à la fois, sous l'action principale et le geste (lot RCT1). */
  cards?: ReactNode;
  /** Suites qui n'existent qu'ici, seulement quand elles ont quelque chose à dire (lot TDB2g). */
  follow?: ReactNode;
  /** Aperçu admin des situations. */
  preview?: boolean;
  /** Invitation d'Alma à se rendre disponible : elle prend la place de sa ligne (lot ALM14). */
  availability?: ReactNode;
}

const NB = "\u00a0";
const near = (s: AffinitySitCard): boolean => typeof s.distance_km === "number" && s.distance_km <= NEAR_KM;
const kmText = (s: AffinitySitCard): string | null => kmLabel(s.distance_km)?.replace(/ km$/, `${NB}km`) ?? null;

/** La nouvelle de l'écran : une maison, et ce qui la rend proche. */
export function starTitle(s: AffinitySitCard): string {
  if (near(s)) return `Une maison vous attend ${kmText(s)}.`;
  const city = formatCityLabel((s.city || "").trim() || (s.place_city || "").trim());
  return city ? `Une maison vous attend à ${city}.` : "Une maison vous attend.";
}

function SitStop({ sit, today, signal, rank }: { sit: AffinitySitCard; today: string; signal?: SitSignals; rank: number }) {
  const photo = sit.house_photo_url || sit.pet_photo_url;
  const affinity = affinityOf(sit);
  const until = sit.end_date ? `Jusqu'au ${(formatDateFr(sit.end_date) ?? "").replace(new RegExp(` ${today.slice(0, 4)}$| ${Number(today.slice(0, 4)) + 1}$`), "").replace(/ /g, NB)}` : "Dates à convenir";
  // La distance se dit toujours : une garde sans candidat peut être loin.
  const note = capFirst([kmText(sit), signal?.no_application ? "personne n'a encore postulé" : affinity ? `affinité ${affinity}${NB}%` : null].filter(Boolean).join(", "));
  return (
    <Stop testId="home2-sit" leaf={<Leaf date={sit.start_date?.slice(0, 10)} month={today} />} photo={photo} art={photo ? null : maison} title={sitTitle(sit)}
      sub={[until, petsLine(sit.pet_species)?.replace(/(\d) /g, `$1${NB}`)].filter(Boolean).join(". ") + "."} note={note || null} to={`/sits/${sit.id}`} onClick={() => trackHome("sitter", `garde_${rank}`)} />
  );
}

export default function SitterHomeV2(p: SitterHomeV2Props) {
  const free = p.sits.filter((s) => !p.appliedSitIds.includes(s.id));
  const missing = p.gaps.filter((g) => !g.done);
  const { idea, shown, pending: ideaPending } = usePerronIdea();
  const mode = p.story ? "story" : p.pending ? "applied" : missing.length ? "profile" : free.length ? "opening" : "discover";
  // Lot TDB3 : sans maison à portée, les membres du coin ouvrent la page.
  const far = mode === "opening" && !free.some((s) => s.distance_km == null || s.distance_km <= FAR_KM);
  const deciding = far && ideaPending;
  const meet = far && idea?.state === "ask" && idea.others >= FEW ? likesWords(idea.activity) : null;
  const star = mode === "opening" && !meet ? free[0] : null;
  const asked = !meet && isStop(idea);
  const room = 3 - (asked ? 1 : 0) - (p.pending && mode === "applied" ? 1 : 0);
  const sits = sitsOnPath(star ? free.slice(1) : free, room, mode === "applied" ? p.pending : null);
  const signals = useSitSignals([...(star ? [star.id] : []), ...sits.map((s) => s.id)]);
  // En tête, le récit ou la candidature s'affichent avant la liste des gardes : sa place est gardée.
  const waiting = p.loading && sits.length === 0 && (mode === "story" || mode === "applied");
  const all = p.openCount > 1 ? `Voir les ${p.openCount} gardes ouvertes` : "Voir les gardes ouvertes";
  const owner = p.pending?.ownerFirstName ? capFirst(p.pending.ownerFirstName) : null;
  // Le geste de l'écran est la sortie : postuler devient une porte comme une autre.
  const shownMode = meet ? "discover" : mode;
  const loading = (p.loading && !p.story && !p.pending) || deciding;

  const stops: Array<{ at: string; node: ReactNode }> = sits.map((s, i) => ({ at: s.start_date?.slice(0, 10) || "9999", node: <SitStop key={s.id} sit={s} today={p.today} signal={signals[s.id]} rank={i + 1} /> }));
  // Seule sur le chemin, la candidature répéterait la tête de page.
  if (mode === "applied" && p.pending && (stops.length > 0 || asked)) {
    const a = p.pending;
    const city = a.city ? formatCityLabel(a.city) : null;
    stops.push({
      at: a.start_date?.slice(0, 10) || "9999",
      node: <Stop key="candidature" testId="home2-pending" leaf={<Leaf date={a.start_date?.slice(0, 10)} month={p.today} muted />} photo={a.photo} art={a.photo ? null : maison}
        title={sitTitle({ owner_first_name: a.ownerFirstName, city, place_city: null } as Pick<AffinitySitCard, "owner_first_name" | "city" | "place_city">)} sub={shortRange(a.start_date, a.end_date, p.today) ? `${keepDates(capFirst(shortRange(a.start_date, a.end_date, p.today)!))}.` : null} note="Réponse attendue" to={`/sits/${a.sitId}`} onClick={() => trackHome("sitter", "candidature")} />,
    });
  }
  stops.sort((x, y) => x.at.localeCompare(y.at));
  // Une sortie proposée n'a pas de jour : elle ouvre le chemin.
  if (asked) stops.unshift({ at: "", node: <OutingStop key="sortie" space="sitter" /> });
  const path = stops.length > 0 || waiting;

  const line = mode === "applied" ? `Une autre idée, en attendant${NB}?` : meet ? "Rien près de chez vous pour l'instant." : `D'autres dates en tête${NB}?`;
  const alma = p.availability
    ? <div className="max-w-[560px]">{p.availability}</div>
    : <AlmaHomeLine wide={path} line={path && mode !== "story" && mode !== "profile" ? line : undefined} preview={p.preview} space="sitter" today={p.today} moment={mode === "story" ? "guard" : mode === "profile" ? "profile" : "search"} />;
  const gesture = <WeekGestureBand line part={mode === "story" ? undefined : "line"} mode={shownMode} space="sitter" review={p.review} />;

  return (
    <div className={cn("w-full overflow-hidden pb-28", meet ? "lg:pb-20" : "lg:pb-0")} data-testid="sitter-home-v2" data-mode={meet ? "meet" : mode}>
      {p.notices && <div className={cn(WRAP, "space-y-3 pt-3 empty:hidden")}>{p.notices}</div>}

      {loading ? (
        // Lot RCT1 : l'écran entier est gardé, la suite de la page attend plus bas au lieu d'être repoussée.
        <div aria-busy="true" className={cn(WRAP, "min-h-[100svh]")}><div className="h-[430px] animate-pulse rounded-[20px] bg-muted/40 motion-reduce:animate-none" /></div>
      ) : mode === "story" ? (
        <div className={cn(WRAP, "pt-3")}>{p.story}{gesture}</div>
      ) : meet && idea?.state === "ask" ? (
        <>
          <Village top />
          <div className={cn(WRAP, "mt-3 lg:mt-5")}>
            <div className="lg:mx-auto lg:flex lg:max-w-[800px] lg:flex-col lg:items-center lg:text-center">
              {p.firstName && <p className={cn("m-0 mb-1.5", EYEBROW)}>Bonjour {p.firstName}</p>}
              <h1 className={H1}>{`${capFirst(inLetters(idea.others))} membres ${meet}, comme vous.`}</h1>
              <p className={LEAD}>{`${isNamedActivity(idea.activity) ? activityVerb(idea.activity) : ""} autour ${ofCity(idea.city)} en ${monthName(idea.month)}, ça vous tente${NB}? ${GROUP_RULE}`}</p>
              <OutingAnswer idea={idea} space="sitter" painted className="mt-5 lg:[&>div]:justify-center" />
              {gesture}
            </div>
          </div>
        </>
      ) : star ? (
        <Hero photo={star.house_photo_url || star.pet_photo_url} alt={`Photo de l'annonce, ${sitTitle(star)}`} desktop={p.desktop} eyebrow={p.firstName ? `Bonjour ${p.firstName}` : null} title={starTitle(star)}
          lead={<>{[`${sitTitle(star)}, ${(shortRange(star.start_date, star.end_date, p.today) ?? "dates à convenir")}`, [near(star) ? null : kmText(star), petsLine(star.pet_species)?.replace(/(\d) /g, `$1${NB}`), affinityOf(star) ? `${affinityOf(star)}${NB}% d'affinité avec vous` : null].filter(Boolean).join(", ")].map((t) => capFirst(t)).filter(Boolean).join(". ")}.</>}>
          {signals[star.id]?.no_application && <p className="m-0 mt-1.5 text-[16px] font-semibold text-primary">Personne n'a encore postulé.</p>}
          <div><BrushLink to={`/sits/${star.id}`} onClick={() => trackHome("sitter", "garde_tete")}>Découvrir la garde</BrushLink></div>
          {gesture}
        </Hero>
      ) : mode === "applied" && p.pending ? (
        <Hero photo={p.pending.photo} alt="Photo de l'annonce où vous avez postulé" desktop={p.desktop} eyebrow={p.firstName ? `Bonjour ${p.firstName}` : null}
          title={p.pending.viewed_at ? (owner ? `${owner} a lu votre candidature.` : "Votre candidature a été lue.") : owner ? `Votre mot est chez ${owner}.` : "Votre candidature est envoyée."}>
          <Steps rows={[
            { key: "envoi", title: p.pending.created_at ? `Envoyée le ${formatDateFr(p.pending.created_at)}` : "Envoyée", done: true },
            { key: "lecture", title: p.pending.viewed_at ? `Lue le ${formatDateFr(p.pending.viewed_at)}` : "Lue", done: !!p.pending.viewed_at },
            { key: "reponse", title: "Sa réponse", hint: "Elle arrive ici et dans vos messages.", done: false },
          ]} />
          <div><Link to="/mes-candidatures" onClick={() => trackHome("sitter", "relire")} className={cn(LINK, "mt-2")}>Relire ma candidature</Link></div>
          {gesture}
        </Hero>
      ) : mode === "profile" ? (
        <div className={cn(WRAP, "flex flex-col pt-4 lg:grid lg:grid-cols-[400px_minmax(0,1fr)] lg:items-center lg:gap-16 lg:pt-10")}>
          <img src={bonjour} alt="" className="mx-auto h-[170px] w-auto object-contain lg:h-[380px]" />
          <div>
            <h1 className={H1}>{p.firstName ? `${p.firstName}, ` : ""}{p.firstName ? inLetters(missing.length) : capFirst(inLetters(missing.length))} {missing.length > 1 ? "choses" : "chose"} à ajouter.</h1>
            <p className={LEAD}>Les propriétaires aiment savoir à qui ils confient leur maison.</p>
            <Steps rows={p.gaps} />
            <BrushLink to={missing[0].to} onClick={() => trackHome("sitter", `profil_${missing[0].key}`)}>{missing[0].cta}</BrushLink>
            {gesture}
          </div>
        </div>
      ) : (
        <Hero alt="" desktop={p.desktop} eyebrow="Votre prochaine garde" title={p.openCount > 1 ? `${p.openCount} gardes ouvertes en France.` : "Des maisons vous attendent en France."}>
          <div><BrushLink to="/search">Voir les gardes ouvertes</BrushLink></div>
          {gesture}
        </Hero>
      )}

      {!loading && mode !== "story" && <div className={cn(WRAP, "empty:hidden")}><WeekGestureBand part="block" mode={shownMode} space="sitter" review={p.review} /></div>}

      {p.cards && <div className={cn(WRAP, "empty:hidden")}>{p.cards}</div>}

      {path ? (
        <WeeksPath title="Vos prochaines semaines" waiting={waiting} count={waiting ? 3 : stops.length} intro={mode === "applied" && sits.length > 0 ? "Postuler à plusieurs gardes, c'est permis et c'est conseillé." : undefined}
          side={{ to: "/search", label: all, onClick: () => trackHome("sitter", "toutes") }} alma={loading ? null : alma}>
          {stops.map((s) => s.node)}
          {waiting && Array.from({ length: Math.max(1, room) }, (_, n) => <StopWait key={n} />)}
        </WeeksPath>
      ) : !loading && <div className={WRAP}>{alma}</div>}

      {p.follow && <div className={cn(WRAP, "mt-10")}><div className="max-w-[720px] space-y-6 empty:hidden" data-testid="home2-follow">{p.follow}</div></div>}

      {/* Sans goût ou sans commune, les sorties demandent d'abord ce qui manque. */}
      {shown && !isStop(idea) && <div className={WRAP}><Suspense fallback={null}><PerronInvite space="sitter" askPlace={!missing.some((g) => g.key === "ville")} /></Suspense></div>}

      <NearYou space="sitter" mode={shownMode} />
      {!meet && <Village />}
    </div>
  );
}
