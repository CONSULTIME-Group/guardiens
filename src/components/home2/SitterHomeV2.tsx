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
import { getOptimizedImageUrl } from "@/lib/imageOptim";
import { capFirst, inLetters, kmLabel, petsLine, shortRange, signalLine, type SitSignals } from "@/lib/homeV2";
import { cn } from "@/lib/utils";
import AlmaHomeLine from "./AlmaHomeLine";
import NearYou from "./NearYou";
import type { HomeReview } from "@/lib/firstKey";
import WeekGestureBand from "./WeekGestureBand";
import { BrushLink, DESK_LINK, EYEBROW, Heading, HousePhoto, LINK, SOFT, trackHome } from "./parts";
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

function SitCard({ sit, today, signal, rank }: { sit: AffinitySitCard; today: string; signal?: SitSignals; rank: number }) {
  const photo = sit.house_photo_url || sit.pet_photo_url;
  const line = [shortRange(sit.start_date, sit.end_date, today), kmLabel(sit.distance_km)?.replace(/ km$/, "\u00a0km")].filter(Boolean).join(", ");
  const pets = petsLine(sit.pet_species);
  const affinity = affinityOf(sit);
  const note = signalLine(signal) ?? (affinity ? `Affinité ${affinity} %` : null);
  return (
    <li className={cn("border-b border-border lg:border-0", rank > 3 && "hidden lg:block")}>
      <Link to={`/sits/${sit.id}`} onClick={() => trackHome("sitter", `garde_${rank}`)} className="flex items-center gap-3.5 py-3 text-foreground no-underline lg:flex-col lg:items-stretch lg:py-0">
        {photo
          ? <img src={getOptimizedImageUrl(photo, 480, 65)} alt="" loading="lazy" decoding="async" className="h-[92px] w-[116px] shrink-0 rounded-[12px] object-cover lg:h-[178px] lg:w-full lg:rounded-[16px]" />
          : <span className="flex h-[92px] w-[116px] shrink-0 items-center justify-center rounded-[12px] bg-[#F3ECE0] lg:h-[178px] lg:w-full lg:rounded-[16px]"><img src={maison} alt="" loading="lazy" className="h-[80%] w-[80%] object-contain" /></span>}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-heading text-[18px] font-semibold leading-tight">{sitTitle(sit)}</span>
          {line && <span className={SOFT}>{capFirst(line)}</span>}
          {pets && <span className={SOFT}>{pets}</span>}
          {note && <span className="text-[15px] font-semibold text-primary">{note}</span>}
        </span>
      </Link>
    </li>
  );
}

/** Place gardée pendant la lecture des gardes : mêmes hauteurs que les cartes, l'écran ne saute pas. */
function SitCardWait({ rank }: { rank: number }) {
  return (
    <li aria-hidden="true" className={cn("border-b border-border lg:border-0", rank > 3 && "hidden lg:block")}>
      <span className="flex animate-pulse items-center gap-3.5 py-3 motion-reduce:animate-none lg:flex-col lg:items-stretch lg:py-0">
        <span className="h-[92px] w-[116px] shrink-0 rounded-[12px] bg-muted/60 lg:h-[178px] lg:w-full lg:rounded-[16px]" />
        <span className="flex min-h-[112px] min-w-0 flex-1 flex-col justify-center gap-2 lg:min-h-[106px] lg:flex-none lg:justify-start">
          <span className="h-5 w-4/5 rounded bg-muted/60" /><span className="h-4 w-3/5 rounded bg-muted/60" /><span className="h-4 w-2/5 rounded bg-muted/60" />
        </span>
      </span>
    </li>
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

export default function SitterHomeV2(p: SitterHomeV2Props) {
  const free = p.sits.filter((s) => !p.appliedSitIds.includes(s.id));
  const missing = p.gaps.filter((g) => !g.done);
  const mode = p.story ? "story" : p.pending ? "applied" : missing.length ? "profile" : free.length ? "opening" : "discover";
  const star = mode === "opening" ? free[0] : null;
  const others = (star ? free.slice(1) : free).slice(0, 4);
  // Lot PER5 : un groupe qui attend une réponse passe devant les autres maisons.
  const { waitsForMe } = usePerronIdea();
  const invite = <Suspense fallback={null}><PerronInvite space="sitter" askPlace={!missing.some((g) => g.key === "ville")} /></Suspense>;
  const signals = useSitSignals([...(star ? [star.id] : []), ...others.map((s) => s.id)]);
  // En tête, le récit ou la candidature s'affichent avant la liste des gardes : sa place est gardée.
  const waiting = p.loading && others.length === 0 && (mode === "story" || mode === "applied");
  const all = p.openCount > 1 ? `Voir les ${p.openCount} gardes ouvertes` : "Voir les gardes ouvertes";
  const owner = p.pending?.ownerFirstName ? capFirst(p.pending.ownerFirstName) : null;

  const wrap = (photo: string | null | undefined, alt: string, body: ReactNode) => (
    <div className={cn(photo && "lg:grid lg:grid-cols-[minmax(0,600px)_minmax(0,1fr)] lg:items-center lg:gap-[52px]")}>
      {photo && <HousePhoto src={photo} alt={alt} desktop={p.desktop} className="-mx-4 h-[236px] sm:-mx-5 lg:mx-0 lg:h-[392px]" />}
      <div className={cn("flex flex-col", photo && "mt-1 lg:mt-0")}>{body}</div>
    </div>
  );
  const h1 = "m-0 mt-1.5 text-balance font-heading text-[29px] font-semibold leading-[1.2] lg:text-[44px] lg:leading-[1.12]";

  return (
    <div className="mx-auto w-full max-w-[1136px] overflow-hidden px-4 pb-28 sm:px-5 lg:px-8 lg:pb-16 lg:pt-6" data-testid="sitter-home-v2" data-mode={mode}>
      {p.notices && <div className="space-y-3 pt-3 empty:hidden">{p.notices}</div>}

      {p.loading && !p.story && !p.pending ? (
        // Lot RCT1 : l'écran entier est gardé, la suite de la page attend plus bas au lieu d'être repoussée.
        <div aria-busy="true" className="min-h-[100svh]"><div className="h-[430px] animate-pulse rounded-[20px] bg-muted/40 motion-reduce:animate-none" /></div>
      ) : mode === "story" ? (
        <div className="pt-3">{p.story}</div>
      ) : star ? wrap(star.house_photo_url || star.pet_photo_url, `Photo de l'annonce, ${sitTitle(star)}`, <>
        <p className={cn("m-0", EYEBROW)}>{[star.distance_km != null ? `${capFirst(kmLabel(star.distance_km)!)} de chez vous` : "Une garde pour vous", affinityOf(star) ? `affinité ${affinityOf(star)} %` : null].filter(Boolean).join(", ")}</p>
        <h1 className={h1}>{sitTitle(star)}</h1>
        <p className="m-0 mt-1.5 text-[17px] leading-relaxed text-foreground/75 lg:text-[19px]">{[capFirst(shortRange(star.start_date, star.end_date, p.today) ?? "Dates à convenir"), petsLine(star.pet_species)].filter(Boolean).join(". ")}.</p>
        {signalLine(signals[star.id]) && <p className="m-0 mt-1.5 text-[16px] font-semibold text-primary">{signalLine(signals[star.id])}</p>}
        <div><BrushLink to={`/sits/${star.id}`} onClick={() => trackHome("sitter", "garde_tete")}>Découvrir la garde</BrushLink></div>
      </>) : mode === "applied" && p.pending ? wrap(p.pending.photo, "Photo de l'annonce où vous avez postulé", <>
        <p className={cn("m-0", EYEBROW)}>{[p.pending.city ? formatCityLabel(p.pending.city) : null, shortRange(p.pending.start_date, p.pending.end_date, p.today)].filter(Boolean).join(", ")}</p>
        <h1 className={h1}>{p.pending.viewed_at ? (owner ? `${owner} a lu votre candidature.` : "Votre candidature a été lue.") : owner ? `Votre mot est chez ${owner}.` : "Votre candidature est envoyée."}</h1>
        <Steps rows={[
          { key: "envoi", title: p.pending.created_at ? `Envoyée le ${formatDateFr(p.pending.created_at)}` : "Envoyée", done: true },
          { key: "lecture", title: p.pending.viewed_at ? `Lue le ${formatDateFr(p.pending.viewed_at)}` : "Lue", done: !!p.pending.viewed_at },
          { key: "reponse", title: "Sa réponse", hint: "Elle arrive ici et dans vos messages.", done: false },
        ]} />
        <div><Link to="/mes-candidatures" onClick={() => trackHome("sitter", "relire")} className={cn(LINK, "mt-2")}>Relire ma candidature</Link></div>
      </>) : mode === "profile" ? (
        <div className="flex flex-col pt-4 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:items-center lg:gap-[52px]">
          <img src={bonjour} alt="" className="mx-auto h-[170px] w-auto object-contain lg:h-[300px]" />
          <div>
            <h1 className={h1}>{p.firstName ? `${p.firstName}, ` : ""}{p.firstName ? inLetters(missing.length) : capFirst(inLetters(missing.length))} {missing.length > 1 ? "choses" : "chose"} à ajouter.</h1>
            <p className="m-0 mt-1.5 text-[17px] leading-relaxed text-foreground/75">Les propriétaires aiment savoir à qui ils confient leur maison.</p>
            <Steps rows={p.gaps} />
            <BrushLink to={missing[0].to} onClick={() => trackHome("sitter", `profil_${missing[0].key}`)}>{missing[0].cta}</BrushLink>
          </div>
        </div>
      ) : (
        <div className="pt-4">
          <p className={cn("m-0", EYEBROW)}>Votre prochaine garde</p>
          <h1 className={h1}>{p.openCount > 1 ? `${p.openCount} gardes ouvertes en France.` : "Des maisons vous attendent en France."}</h1>
          <BrushLink to="/search">Voir les gardes ouvertes</BrushLink>
        </div>
      )}

      {!(p.loading && !p.story && !p.pending) && (p.availability
        ? <div className="mt-5 max-w-[560px]">{p.availability}</div>
        : <AlmaHomeLine preview={p.preview} space="sitter" today={p.today} moment={mode === "story" ? "guard" : mode === "profile" ? "profile" : "search"} />)}

      {!(p.loading && !p.story && !p.pending) && <WeekGestureBand mode={mode} space="sitter" review={p.review} />}

      {p.cards}

      {waitsForMe && invite}

      {(others.length > 0 || waiting) && (
        <section className="mt-9 lg:mt-12" data-testid="home2-others" aria-busy={waiting || undefined}>
          <Heading side={<Link to="/search" onClick={() => trackHome("sitter", "toutes")} className={DESK_LINK}>{all}</Link>}>
            {mode === "applied" ? "En attendant, d'autres maisons" : mode === "profile" ? "Des maisons vous attendent" : "D'autres gardes pour vous"}
          </Heading>
          {mode === "applied" && <p className={`m-0 mt-1 ${SOFT}`}>Postuler à plusieurs gardes, c'est permis et c'est conseillé.</p>}
          <ul className="m-0 list-none p-0 lg:mt-5 lg:grid lg:grid-cols-4 lg:gap-6">
            {waiting && [1, 2, 3, 4].map((n) => <SitCardWait key={n} rank={n} />)}
            {others.map((s, i) => <SitCard key={s.id} sit={s} today={p.today} signal={signals[s.id]} rank={i + 1} />)}
          </ul>
          <p className="m-0 mt-1 text-center lg:hidden"><Link to="/search" onClick={() => trackHome("sitter", "toutes")} className={LINK}>{all}</Link></p>
        </section>
      )}

      {p.follow && <div className="mt-8 max-w-[720px] space-y-6 empty:hidden" data-testid="home2-follow">{p.follow}</div>}

      {!waitsForMe && invite}

      <div className="mt-8 lg:mt-10 lg:border-t lg:border-border lg:pt-8"><NearYou space="sitter" /></div>
    </div>
  );
}
