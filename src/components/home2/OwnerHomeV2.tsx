/** Lot TDB2 : nouvel accueil propriétaire. Répondre, suivre son annonce, ou commencer la suivante. */
import { lazy, Suspense, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Link, useNavigate } from "@/lib/router-compat";
import type { AffinitySitterInput } from "@/lib/affinityScore";
import type { AppRow, SitRow, SitterInfo } from "@/components/dashboard/owner/types";
import type { NearbyOwnerSitter } from "@/hooks/useNearbyOwnerSitters";
import { useViewerOwnerForAffinity } from "@/hooks/useViewerOwnerForAffinity";
import { useAffinityWithShadow } from "@/hooks/useAffinityWithShadow";
import { usePerronIdea } from "@/hooks/usePerronIdea";
import { useSitSignals } from "@/hooks/useHomeV2Data";
import { canShowAffinityPercent } from "@/lib/affinityDisplay";
import { formatCityLabel } from "@/lib/cityLabel";
import { finishUrl, type DeparturePeriod } from "@/lib/ownerDeparture";
import type { RepublishSource } from "@/lib/ownerRepublish";
import { capFirst, inLetters, kmLabel, keepDates, petsLine, shortRange, waitingSince } from "@/lib/homeV2";
import { haversineDistance } from "@/utils/geo";
import { petNamesLine } from "@/lib/lookDashboard";
import { cn } from "@/lib/utils";
import AlmaHomeLine from "./AlmaHomeLine";
import InsurancePill from "./InsurancePill";
import NearYou from "./NearYou";
import type { HomeReview } from "@/lib/firstKey";
import WeekGestureBand from "./WeekGestureBand";
import WeeksPath, { Leaf, Stop } from "./WeeksPath";
import { isStop } from "./OutingStop";
import { BrushLink, DoorRow, Face, H2, Heading, Hero, LINK, SOFT, Village, WRAP, trackHome } from "./parts";
import { FAMILY_ART } from "@/components/perrons/PerronUI";
import { useMyProfile } from "@/lib/myProfile";
import { HOLIDAY_LABEL, holidayPeriod, holidayUrl, nextHolidays, schoolZone, zoneLabel } from "@/lib/schoolHolidays";
import { formatDateFr } from "@/lib/formatDateRangeFr";
import valise from "@/assets/sorties/valise-200.webp";
import type { TimeTarget } from "./TimeSheet";

const PerronInvite = lazy(() => import("@/components/perrons/PerronInvite"));
const TimeSheet = lazy(() => import("./TimeSheet"));
const InviteSitterDialog = lazy(() => import("@/components/sits/owner/InviteSitterDialog"));
const RepublishAlmaDialog = lazy(() => import("@/components/ai/alma/RepublishAlmaDialog").then((m) => ({ default: m.RepublishAlmaDialog })));

/** Hors calendrier scolaire (Corse, outre-mer, étranger) : les saisons, sans jour. */
export const HOME_PERIODS: ReadonlyArray<{ period: DeparturePeriod; label: string; month: string }> = [
  { period: "hiver", label: "Cet hiver", month: "2027-02" },
  { period: "printemps", label: "Au printemps", month: "2027-04" },
  { period: "ete", label: "Cet été", month: "2027-07" },
];
const HOLIDAY_ART: Readonly<Record<string, string>> = { hiver: valise, printemps: FAMILY_ART.jardiner, ete: FAMILY_ART.souffler, toussaint: FAMILY_ART.marcher, noel: FAMILY_ART.cuisiner };

const sitsLabel = (n: number | null | undefined) => (n && n > 0 ? `${n} garde${n > 1 ? "s" : ""}` : "première garde");

function useAffinityText(sitter: AffinitySitterInput | null | undefined, id: string): string | null {
  const { owner, loading } = useViewerOwnerForAffinity();
  const { full } = useAffinityWithShadow(owner, sitter, { context: "owner_home_v2", targetId: id, enabled: !loading && !!owner && !!sitter });
  return full && full.scoreReliable && canShowAffinityPercent(full) && !full.hasDeclaredIncompatibility ? `affinité ${Math.round(full.score)} %` : null;
}

export interface HomeCandidate { app: AppRow & { message?: string | null }; name: string; info: SitterInfo | null; km: number | null; affinity: AffinitySitterInput | null }

export function buildCandidates(apps: AppRow[], profiles: Record<string, SitterInfo>, affinities: Record<string, AffinitySitterInput>, me: { lat: number; lng: number } | null): HomeCandidate[] {
  // La plus ancienne attente d'abord : c'est elle qui risque de se perdre.
  return [...apps].sort((a, b) => Number(a.status === "discussing") - Number(b.status === "discussing") || String(a.created_at).localeCompare(String(b.created_at))).map((app) => {
    const info = profiles[app.sitter_id] ?? app.sitter ?? null;
    const geo = info as (SitterInfo & { latitude_approx?: number | null; longitude_approx?: number | null }) | null;
    const km = me && typeof geo?.latitude_approx === "number" && typeof geo?.longitude_approx === "number"
      ? haversineDistance(me, { lat: geo.latitude_approx, lng: geo.longitude_approx }) : null;
    return { app, info, km, name: capFirst((info?.first_name ?? "").trim().split(/\s+/)[0] || "Ce gardien"), affinity: affinities[app.sitter_id] ?? null };
  });
}

const candidateHref = (c: HomeCandidate) => `/sits/${c.app.sit_id}#candidatures`;

function CandidateItem({ c, today, alone }: { c: HomeCandidate; today: string; /** Le bouton de tête mène déjà à cette candidature. */ alone?: boolean }) {
  const affinity = useAffinityText(c.affinity, c.app.sitter_id);
  const facts = [kmLabel(c.km), sitsLabel(c.info?.completed_sits_count), affinity].filter(Boolean).join(", ");
  const words = (c.app.message ?? "").replace(/\s+/g, " ").trim();
  return (
    <li className="border-b border-border lg:border-0">
      <Link to={candidateHref(c)} onClick={() => trackHome("owner", "candidat")} data-testid="home2-candidate" className="flex items-center gap-3.5 py-3 text-foreground no-underline lg:h-full lg:flex-col lg:items-stretch lg:py-0">
        <span className="contents lg:flex lg:items-center lg:gap-4">
          <span className="lg:hidden"><Face src={c.info?.avatar_url} name={c.name} /></span>
          <span className="hidden lg:block"><Face src={c.info?.avatar_url} name={c.name} size={80} /></span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-heading text-[19px] font-semibold leading-tight lg:text-[24px]">{c.name}</span>
            <span className={cn(SOFT, "lg:hidden")}>{capFirst(facts)}</span>
            <span className={cn(SOFT, "lg:font-semibold lg:text-[#8A5D3B]")}>{isUnanswered(c) ? waitingSince(c.app.created_at, today) : "Vous échangez"}</span>
          </span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground lg:hidden" aria-hidden="true" />
        {words && <span className={cn("hidden text-[17px] leading-relaxed lg:line-clamp-3", !alone && "lg:min-h-[84px]")}>« {words} »</span>}
        <span className={cn(SOFT, "hidden border-t border-border pt-3 lg:block")}>{capFirst(facts)}</span>
        {!alone && <span className="mt-auto hidden min-h-[52px] items-center justify-center rounded-full border-[1.5px] border-primary px-6 text-[17px] font-semibold text-primary lg:flex">Lire sa candidature</span>}
      </Link>
    </li>
  );
}

function SitterItem({ s, onPropose }: { s: NearbyOwnerSitter; onPropose?: () => void }) {
  const affinity = useAffinityText(s.affinity_input, s.id);
  const name = capFirst((s.first_name ?? "").trim().split(/\s+/)[0] || "Un gardien");
  return (
    <li className="flex items-center gap-3.5 border-b border-border py-3 xl:border-0 xl:py-0">
      <Link to={`/gardiens/${s.id}`} onClick={() => trackHome("owner", "gardien")} className="flex min-w-0 flex-1 items-center gap-3.5 text-foreground no-underline">
        <Face src={s.avatar_url} name={name} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-heading text-[19px] font-semibold leading-tight">{name}</span>
          <span className={SOFT}>{capFirst([kmLabel(s.distance_km), sitsLabel(s.completed_sits_count)].filter(Boolean).join(", "))}</span>
          {affinity && <span className={SOFT}>{capFirst(affinity)}</span>}
        </span>
        {!onPropose && <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground lg:hidden" aria-hidden="true" />}
      </Link>
      {onPropose && (
        <button type="button" onClick={onPropose} aria-haspopup="dialog" aria-label={`Proposer ma garde à ${name}`} className="min-h-[44px] shrink-0 px-1 text-[16px] font-semibold text-primary underline-offset-4 hover:underline">Proposer</button>
      )}
    </li>
  );
}

export interface OwnerHomeV2Props {
  userId: string;
  desktop: boolean;
  today: string;
  city: string | null;
  me: { lat: number; lng: number } | null;
  photo: string | null;
  photoCount: number;
  petNames: string[];
  petSpecies: string[];
  candidates: HomeCandidate[];
  activeSit: (SitRow & { city?: string | null; published_at?: string | null }) | null;
  draftId: string | null;
  republish: RepublishSource | null;
  /** Annonces mises en pause par l'équipe (lot ANN9) : leurs candidatures restent ouvertes. */
  pausedSitIds?: string[];
  nearby: NearbyOwnerSitter[];
  /** Faux quand la période n'a pas pu être enregistrée. */
  onPick: (p: DeparturePeriod) => Promise<boolean | void> | boolean | void;
  busy?: boolean;
  onAnswered?: () => void;
  story?: ReactNode;
  /** Garde finie dont l'avis du propriétaire est attendu (lot CLE15). */
  review?: HomeReview | null;
  notices?: ReactNode;
  /** Cartes d'information, une seule à la fois, sous l'action principale (lot RCT1). */
  cards?: ReactNode;
  /** Suites qui n'existent qu'ici, seulement quand elles ont quelque chose à dire (lot TDB2g). */
  follow?: ReactNode;
  /** Aperçu admin des situations. */
  preview?: boolean;
}

/** Sans réponse encore : reçue ou lue. Un message du propriétaire la fait passer en échange. */
export const isUnanswered = (c: HomeCandidate) => c.app.status !== "discussing";

export default function OwnerHomeV2(p: OwnerHomeV2Props) {
  const navigate = useNavigate();
  const [timeOpen, setTimeOpen] = useState(false);
  const [timeMounted, setTimeMounted] = useState(false);
  const [republishOpen, setRepublishOpen] = useState(false);
  const [invite, setInvite] = useState<NearbyOwnerSitter | null>(null);
  const [later, setLater] = useState(false);

  const mode = p.candidates.length ? "candidates" : p.story ? "story" : p.activeSit ? "online" : "start";
  const signal = useSitSignals(mode === "online" && p.activeSit ? [p.activeSit.id] : [])[p.activeSit?.id ?? ""];
  const where = p.city ? `Votre maison à ${p.city}` : "Votre maison";
  const n = p.candidates.length;
  const unanswered = p.candidates.filter(isUnanswered);
  const u = unanswered.length;
  const sitIds = [...new Set(p.candidates.map((c) => c.app.sit_id))];
  const oneSit = sitIds.length === 1 ? p.candidates[0]?.app.sit : null;
  const paused = sitIds.length === 1 && !!p.pausedSitIds?.includes(sitIds[0]);
  const targets: TimeTarget[] = unanswered.map((c) => ({ sitId: c.app.sit_id, sitterId: c.app.sitter_id, name: c.name }));

  const pick = async (period: DeparturePeriod, url = finishUrl(period)) => {
    trackHome("owner", `periode_${period}`);
    // Le brouillon s'ouvre tout de suite, la période s'enregistre pendant ce temps.
    if (period !== "plus_tard") {
      void p.onPick(period);
      navigate(url);
      return;
    }
    if ((await p.onPick(period)) === false) toast.error("Votre réponse n'est pas partie. Touchez « Je verrai plus tard » à nouveau dans un instant.");
    else setLater(true);
  };

  // Sans goût ou sans commune, les sorties demandent d'abord ce qui manque ; sinon une ligne « autour de vous » suffit.
  const { idea, shown } = usePerronIdea();
  const { data: profile } = useMyProfile(p.preview ? undefined : p.userId);
  const zone = schoolZone(p.preview ? "74000" : (profile?.postal_code as string | null | undefined), p.preview ? null : (profile?.country as string | null | undefined));
  const holidays = zone ? nextHolidays(zone, p.today) : [];
  const hello = profile?.first_name ? `Bonjour ${capFirst(String(profile.first_name).trim().split(/\s+/)[0])}` : null;

  const onlineDays = p.activeSit?.published_at ? Math.max(0, Math.round((Date.parse(p.today) - Date.parse(p.activeSit.published_at.slice(0, 10))) / 86_400_000)) : null;
  const members = signal?.members ?? 0;

  const gesture = <WeekGestureBand line part={mode === "story" ? undefined : "line"} mode={mode} space="owner" review={p.review} late={mode === "candidates" && u > 0 && Date.now() - Date.parse(unanswered[0].app.created_at) > 72 * 3_600_000} />;
  const keyBlock = <WeekGestureBand part="block" mode={mode} space="owner" review={p.review} />;
  const mine = [petNamesLine(p.petNames), petsLine(p.petSpecies)].filter(Boolean).join(", ");

  return (
    <div className="w-full overflow-hidden pb-28 lg:pb-0" data-testid="owner-home-v2" data-mode={mode}>
      {p.notices && <div className={cn(WRAP, "space-y-3 pt-3 empty:hidden")}>{p.notices}</div>}

      {mode === "candidates" && (
        <>
          <Hero photo={p.photo} alt={where} desktop={p.desktop} eyebrow={[where, oneSit ? shortRange(oneSit.start_date, oneSit.end_date, p.today) : null].filter(Boolean).join(", ")}
            title={u === 1 ? `${unanswered[0].name} attend votre réponse.` : u > 1 ? `${capFirst(inLetters(u))} personnes attendent votre réponse.` : n === 1 ? `Vous échangez avec ${p.candidates[0].name}.` : `Vous échangez avec ${inLetters(n)} gardiens.`}>
            <div><BrushLink to={candidateHref(p.candidates[0])} onClick={() => trackHome("owner", "lire")}>{`Lire la candidature de ${p.candidates[0].name}`}</BrushLink></div>
            {u > 0 && gesture}
          </Hero>
          <div className={WRAP}>
            {u > 0 && keyBlock}
            <div className={cn(n === 1 && "lg:grid lg:grid-cols-2 lg:items-center lg:gap-16")}>
            <ul className={cn("m-0 mt-6 list-none p-0 lg:mt-10 lg:grid lg:gap-12", n === 2 ? "lg:grid-cols-2" : n > 2 && "lg:grid-cols-3")}>
              {p.candidates.slice(0, 3).map((c) => <CandidateItem key={c.app.id} c={c} today={p.today} alone={n === 1} />)}
            </ul>
            {n > 3 && <Link to={sitIds.length === 1 ? candidateHref(p.candidates[0]) : "/sits"} className={cn(LINK, "mt-1")}>Voir les {n} candidatures</Link>}
            <AlmaHomeLine preview={p.preview} space="owner" today={p.today} moment="candidates" />
            </div>
            {p.cards}
            <section className="mt-10 lg:mt-14">
              <Heading>Pas encore décidé ?</Heading>
              <div className="lg:mt-2 lg:grid lg:grid-cols-3 lg:gap-12">
                {u > 0 && <DoorRow testId="home2-time" title="J'ai besoin de temps" sub={`${u === 1 ? `Un mot à ${unanswered[0].name}` : u === 2 ? "Un mot aux deux" : `Un mot aux ${inLetters(u)}`}, à relire avant envoi`} onClick={() => { trackHome("owner", "temps"); setTimeMounted(true); setTimeOpen(true); }} />}
                {paused
                  ? <DoorRow testId="home2-relaunch" title="Remettre mon annonce en ligne" sub="Elle est en pause : vérifiez vos dates, puis publiez" to={`/sits/${sitIds[0]}`} onClick={() => trackHome("owner", "remettre_en_ligne")} />
                  : <DoorRow testId="home2-found" title="J'ai déjà trouvé quelqu'un" sub={n === 1 ? `On ferme l'annonce et on prévient ${p.candidates[0].name}` : "On ferme l'annonce et on les prévient"} to={sitIds.length === 1 ? `/sits/${sitIds[0]}#depublier` : "/sits"} onClick={() => trackHome("owner", "trouve")} />}
                <DoorRow title="Mes dates ont changé" sub="Modifier mon annonce" to={sitIds.length === 1 ? `/sits/${sitIds[0]}/edit` : "/sits"} onClick={() => trackHome("owner", "dates")} />
              </div>
            </section>
          </div>
        </>
      )}

      {mode === "story" && <div className={WRAP}><div className="pt-3">{p.story}</div>{gesture}<AlmaHomeLine preview={p.preview} space="owner" today={p.today} moment="guard" />{p.cards}</div>}

      {mode === "online" && p.activeSit && (
        <>
          <Hero photo={p.photo} alt={where} desktop={p.desktop}
            eyebrow={onlineDays === null ? "En ligne, partout en France" : onlineDays === 0 ? "En ligne depuis aujourd'hui, partout en France" : `En ligne depuis ${onlineDays} jour${onlineDays > 1 ? "s" : ""}, partout en France`}
            title={members > 1 ? `${members} membres ont vu votre maison${p.city ? ` à ${p.city}` : ""}.` : `${where} est en ligne.`}
            lead={[capFirst(shortRange(p.activeSit.start_date, p.activeSit.end_date, p.today) ?? ""), "Les candidatures arrivent ici et dans vos messages."].filter(Boolean).join(". ")}>
            {signal && (signal.views_7d > 0 || (signal.notified ?? 0) > 0) && (
              <dl className="m-0 mt-4 grid max-w-[420px] grid-cols-2 gap-4" data-testid="home2-stats">
                {[{ n: signal.views_7d, t: signal.views_7d > 1 ? "vues cette semaine" : "vue cette semaine" }, { n: signal.notified ?? 0, t: (signal.notified ?? 0) > 1 ? "gardiens prévenus par email" : "gardien prévenu par email" }].filter((x) => x.n > 0).map((x) => (
                  <div key={x.t} className="flex flex-col-reverse justify-end">
                    <dt className="text-[15px] leading-snug text-foreground/75">{x.t}</dt>
                    <dd className="m-0 font-heading text-[28px] font-semibold leading-tight text-primary">{x.n.toLocaleString("fr-FR")}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div><BrushLink to="/search?role=sitter" onClick={() => trackHome("owner", "chercher")}>Chercher un gardien</BrushLink></div>
            {gesture}
          </Hero>
          <div className={WRAP}>
            {keyBlock}
            {p.nearby.length > 0 && (
              <section className="mt-10 lg:mt-14">
                <h2 className={H2}>{p.nearby.length >= 3 ? "Proposez-la à trois gardiens" : "Proposez-la à un gardien"}</h2>
                <ul className="m-0 mt-1 list-none p-0 xl:mt-6 xl:grid xl:grid-cols-3 xl:gap-10">
                  {p.nearby.slice(0, 3).map((s) => <SitterItem key={s.id} s={s} onPropose={() => { trackHome("owner", "proposer"); setInvite(s); }} />)}
                </ul>
              </section>
            )}
            <AlmaHomeLine preview={p.preview} space="owner" today={p.today} moment="online" />
            {p.cards}
            <section className="mt-10 lg:mt-14">
              <Heading>Votre annonce</Heading>
              <div className="lg:mt-2 lg:grid lg:grid-cols-3 lg:gap-12">
                {p.photoCount < 3 && <DoorRow title="Ajouter des photos" sub={p.photoCount === 0 ? "Ajoutez la première" : p.photoCount === 1 ? "Une seule pour le moment" : "Deux pour le moment"} to={`/sits/${p.activeSit.id}/edit`} />}
                <DoorRow title="Modifier mon annonce" sub="Dates, consignes, animaux" to={`/sits/${p.activeSit.id}/edit`} />
                <DoorRow title="Voir et partager mon annonce" sub="À vos proches, sur vos réseaux" to={`/sits/${p.activeSit.id}`} />
              </div>
            </section>
          </div>
        </>
      )}

      {mode === "start" && (
        <>
          <Hero photo={p.photo} alt={where} desktop={p.desktop} eyebrow={p.draftId ? "Votre annonce est déjà commencée" : hello}
            title={p.draftId ? `${where} vous attend.` : <>Quand <span className="whitespace-nowrap">partez-vous{"\u00a0"}?</span></>}
            lead={p.draftId ? `${mine ? `${mine}. ` : ""}Il ne reste qu'à finir votre brouillon.` : p.photo ? `${mine ? `${mine}. ` : ""}Votre maison est prête, il ne manque que vos dates.` : "Quelques mots et vos dates, on prépare l'annonce avec vous."}>
            {p.draftId
              ? <div><BrushLink to={`/sits/create?draftId=${p.draftId}`} onClick={() => trackHome("owner", "brouillon")}>Reprendre mon annonce</BrushLink></div>
              : <div><BrushLink to="/sits/create" onClick={() => trackHome("owner", "choisir_dates")}>Choisir mes dates</BrushLink></div>}
            {!p.draftId && p.republish && <button type="button" onClick={() => { trackHome("owner", "republier"); setRepublishOpen(true); }} aria-haspopup="dialog" className={cn(LINK, "mt-1 self-start text-left")}>Reprendre ma dernière annonce avec de nouvelles dates</button>}
            {gesture}
          </Hero>
          <div className={cn(WRAP, "empty:hidden")}>{keyBlock}</div>
          {p.cards && <div className={cn(WRAP, "empty:hidden")}>{p.cards}</div>}
          {p.draftId ? <div className={WRAP}><AlmaHomeLine preview={p.preview} space="owner" today={p.today} moment="draft" /></div> : (
            <WeeksPath title="Vos prochains départs" count={holidays.length || 3} intro="Un brouillon s'ouvre, vous seul le publiez."
              alma={<AlmaHomeLine wide line={`Un week-end, un autre moment\u00a0?`} preview={p.preview} space="owner" today={p.today} moment="start" />}>
              {holidays.length > 0 ? holidays.map((x) => {
                const period = holidayPeriod(x.key);
                const range = x.end ? shortRange(x.start, x.end, p.today) : null;
                return (
                  <Stop key={x.start} testId="home2-holiday" leaf={<Leaf date={x.start} />} art={HOLIDAY_ART[x.key]} title={HOLIDAY_LABEL[x.key]} sub={`${zoneLabel(zone!)}, ${keepDates(range ?? `à partir du ${(formatDateFr(x.start) ?? "").replace(/ \d{4}$/, "")}`)}.`} cta={<button type="button" disabled={p.busy} onClick={() => { if (period) void pick(period, holidayUrl(x)); else { trackHome("owner", "periode_toussaint"); navigate(holidayUrl(x)); } }} className={cn(LINK, "self-start text-left disabled:opacity-60")}>{x.end ? "Je pars à ces dates" : "Je pars cet été"}</button>} />
                );
              }) : HOME_PERIODS.map((b) => (
                <Stop key={b.period} testId="home2-period" leaf={<Leaf month={b.month} />} art={HOLIDAY_ART[b.period]} title={b.label} cta={<button type="button" disabled={p.busy} onClick={() => void pick(b.period)} className={cn(LINK, "self-start text-left disabled:opacity-60")}>Je pars à cette saison</button>} />
              ))}
            </WeeksPath>
          )}
          {!p.draftId && <div className={cn(WRAP, "mt-2")}>{later
            ? <p role="status" className="m-0 text-[17px]">C'est noté. Votre maison reste prête ici.</p>
            : <button type="button" disabled={p.busy} onClick={() => void pick("plus_tard")} className="min-h-[44px] text-[16px] font-semibold text-foreground/75 underline underline-offset-4 disabled:opacity-60">Je verrai plus tard</button>}</div>}
        </>
      )}

      <InsurancePill />

      {p.follow && <div className={cn(WRAP, "mt-10")}><div className="max-w-[720px] space-y-6 empty:hidden" data-testid="home2-follow">{p.follow}</div></div>}

      {mode !== "candidates" && shown && !isStop(idea) && <div className={WRAP}><Suspense fallback={null}><PerronInvite space="owner" /></Suspense></div>}

      {mode !== "candidates" && <NearYou space="owner" mode={mode} outing />}
      <Village />

      <Suspense fallback={null}>
        {timeMounted && <TimeSheet open={timeOpen} onOpenChange={setTimeOpen} targets={targets} userId={p.userId} today={p.today} onSent={p.onAnswered} />}
        {invite && p.activeSit && (
          <InviteSitterDialog open onOpenChange={(o) => { if (!o) setInvite(null); }} sitter={{ id: invite.id, first_name: invite.first_name }} sitId={p.activeSit.id} ownerId={p.userId}
            sitTitle={p.activeSit.title} sitCity={p.activeSit.city ? formatCityLabel(p.activeSit.city) : p.city} startDate={p.activeSit.start_date} endDate={p.activeSit.end_date} />
        )}
        {p.republish && republishOpen && <RepublishAlmaDialog open={republishOpen} onOpenChange={setRepublishOpen} sitId={p.republish.id} sourceTitle={p.republish.title} />}
      </Suspense>
    </div>
  );
}
