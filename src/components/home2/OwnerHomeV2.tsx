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
import { capFirst, inLetters, kmLabel, petsLine, shortRange, waitingSince } from "@/lib/homeV2";
import { haversineDistance } from "@/utils/geo";
import { petNamesLine } from "@/lib/lookDashboard";
import { cn } from "@/lib/utils";
import AlmaHomeLine from "./AlmaHomeLine";
import NearYou from "./NearYou";
import type { HomeReview } from "@/lib/firstKey";
import WeekGestureBand from "./WeekGestureBand";
import { BrushLink, DoorRow, EYEBROW, Face, Heading, HousePhoto, LINK, SOFT, trackHome } from "./parts";
import type { TimeTarget } from "./TimeSheet";

const PerronInvite = lazy(() => import("@/components/perrons/PerronInvite"));
const TimeSheet = lazy(() => import("./TimeSheet"));
const InviteSitterDialog = lazy(() => import("@/components/sits/owner/InviteSitterDialog"));
const RepublishAlmaDialog = lazy(() => import("@/components/ai/alma/RepublishAlmaDialog").then((m) => ({ default: m.RepublishAlmaDialog })));

export const HOME_PERIODS: ReadonlyArray<{ period: DeparturePeriod; label: string }> = [
  { period: "hiver", label: "Hiver" },
  { period: "printemps", label: "Printemps" },
  { period: "ete", label: "Été" },
  { period: "plus_tard", label: "Plus tard" },
];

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

function CandidateItem({ c, today, first }: { c: HomeCandidate; today: string; first: boolean }) {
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
        {words && <span className="hidden text-[17px] leading-relaxed lg:line-clamp-3 lg:min-h-[84px]">« {words} »</span>}
        <span className={cn(SOFT, "hidden border-t border-border pt-3 lg:block")}>{capFirst(facts)}</span>
        <span className={cn("mt-auto hidden min-h-[52px] items-center justify-center rounded-full border-[1.5px] border-primary px-6 text-[17px] font-semibold lg:flex", first ? "bg-primary text-primary-foreground" : "text-primary")}>Lire sa candidature</span>
      </Link>
    </li>
  );
}

function SitterItem({ s, onPropose }: { s: NearbyOwnerSitter; onPropose?: () => void }) {
  const affinity = useAffinityText(s.affinity_input, s.id);
  const name = capFirst((s.first_name ?? "").trim().split(/\s+/)[0] || "Un gardien");
  return (
    <li className="flex items-center gap-3.5 border-b border-border py-3 lg:border-0 lg:py-0">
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
  const h1 = "m-0 mt-1.5 text-balance font-heading text-[29px] font-semibold leading-[1.2] lg:text-[44px] lg:leading-[1.12]";
  const lead = "m-0 mt-1.5 text-[17px] leading-relaxed text-foreground/75 lg:text-[19px]";
  const photo = (h: string) => p.photo ? <HousePhoto src={p.photo} alt={where} desktop={p.desktop} className={cn("-mx-4 sm:-mx-5 lg:mx-0", h)} /> : null;

  const n = p.candidates.length;
  const unanswered = p.candidates.filter(isUnanswered);
  const u = unanswered.length;
  const sitIds = [...new Set(p.candidates.map((c) => c.app.sit_id))];
  const oneSit = sitIds.length === 1 ? p.candidates[0]?.app.sit : null;
  const paused = sitIds.length === 1 && !!p.pausedSitIds?.includes(sitIds[0]);
  const targets: TimeTarget[] = unanswered.map((c) => ({ sitId: c.app.sit_id, sitterId: c.app.sitter_id, name: c.name }));

  const pick = async (period: DeparturePeriod) => {
    trackHome("owner", `periode_${period}`);
    // Le brouillon s'ouvre tout de suite, la période s'enregistre pendant ce temps.
    if (period !== "plus_tard") {
      void p.onPick(period);
      navigate(finishUrl(period));
      return;
    }
    if ((await p.onPick(period)) === false) toast.error("Votre réponse n'est pas partie. Touchez « Plus tard » à nouveau dans un instant.");
    else setLater(true);
  };

  // Lot PER5 : un groupe qui attend une réponse remonte, sauf quand des candidats attendent.
  const { waitsForMe } = usePerronIdea();
  const raised = waitsForMe && (mode === "online" || mode === "start");
  const outing = <Suspense fallback={null}><PerronInvite space="owner" /></Suspense>;

  const onlineDays = p.activeSit?.published_at ? Math.max(0, Math.round((Date.parse(p.today) - Date.parse(p.activeSit.published_at.slice(0, 10))) / 86_400_000)) : null;
  const members = signal?.members ?? 0;

  return (
    <div className="mx-auto w-full max-w-[1136px] overflow-hidden px-4 pb-28 sm:px-5 lg:px-8 lg:pb-16 lg:pt-6" data-testid="owner-home-v2" data-mode={mode}>
      {p.notices && <div className="space-y-3 pt-3 empty:hidden">{p.notices}</div>}

      {mode === "candidates" && (
        <>
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10">
            <div className="lg:order-2">{photo("h-[176px]")}</div>
            <div className="mt-1 flex flex-col">
              <p className={cn("m-0", EYEBROW)}>{[where, oneSit ? shortRange(oneSit.start_date, oneSit.end_date, p.today) : null].filter(Boolean).join(", ")}</p>
              <h1 className={h1}>{u === 1 ? `${unanswered[0].name} attend votre réponse.` : u > 1 ? `${capFirst(inLetters(u))} personnes attendent votre réponse.` : n === 1 ? `Vous échangez avec ${p.candidates[0].name}.` : `Vous échangez avec ${inLetters(n)} gardiens.`}</h1>
            </div>
          </div>
          <ul className="m-0 mt-2 list-none p-0 lg:mt-8 lg:grid lg:grid-cols-3 lg:gap-12">
            {p.candidates.slice(0, 3).map((c, i) => <CandidateItem key={c.app.id} c={c} today={p.today} first={i === 0} />)}
          </ul>
          {n > 3 && <Link to={sitIds.length === 1 ? candidateHref(p.candidates[0]) : "/sits"} className={cn(LINK, "mt-1")}>Voir les {n} candidatures</Link>}
          <div className="lg:hidden"><BrushLink to={candidateHref(p.candidates[0])} onClick={() => trackHome("owner", "lire")}>{`Lire la candidature de ${p.candidates[0].name}`}</BrushLink></div>
          <AlmaHomeLine preview={p.preview} space="owner" today={p.today} moment="candidates" />
          {u > 0 && <WeekGestureBand mode="candidates" space="owner" review={p.review} late={Date.now() - Date.parse(unanswered[0].app.created_at) > 72 * 3_600_000} />}
          {p.cards}
          <section className="mt-9 lg:mt-12">
            <Heading>Pas encore décidé ?</Heading>
            <div className="lg:mt-2 lg:grid lg:grid-cols-3 lg:gap-12">
              {u > 0 && <DoorRow testId="home2-time" title="J'ai besoin de temps" sub={`${u === 1 ? `Un mot à ${unanswered[0].name}` : u === 2 ? "Un mot aux deux" : `Un mot aux ${inLetters(u)}`}, à relire avant envoi`} onClick={() => { trackHome("owner", "temps"); setTimeMounted(true); setTimeOpen(true); }} />}
              {paused
                ? <DoorRow testId="home2-relaunch" title="Remettre mon annonce en ligne" sub="Elle est en pause : vérifiez vos dates, puis publiez" to={`/sits/${sitIds[0]}`} onClick={() => trackHome("owner", "remettre_en_ligne")} />
                : <DoorRow testId="home2-found" title="J'ai déjà trouvé quelqu'un" sub="On ferme l'annonce et on les prévient" to={sitIds.length === 1 ? `/sits/${sitIds[0]}#depublier` : "/sits"} onClick={() => trackHome("owner", "trouve")} />}
              <DoorRow title="Mes dates ont changé" sub="Modifier mon annonce" to={sitIds.length === 1 ? `/sits/${sitIds[0]}/edit` : "/sits"} onClick={() => trackHome("owner", "dates")} />
            </div>
          </section>
        </>
      )}

      {mode === "story" && <><div className="pt-3">{p.story}</div><AlmaHomeLine preview={p.preview} space="owner" today={p.today} moment="guard" /><WeekGestureBand mode="story" space="owner" review={p.review} />{p.cards}</>}

      {mode === "online" && p.activeSit && (
        <>
          <div className={cn(p.photo && "lg:grid lg:grid-cols-[minmax(0,500px)_minmax(0,1fr)] lg:items-center lg:gap-[52px]")}>
            {photo("h-[206px] lg:h-[330px]")}
            <div className="mt-1 flex flex-col">
              <p className={cn("m-0", EYEBROW)}>{onlineDays === null ? "En ligne, partout en France" : onlineDays === 0 ? "En ligne depuis aujourd'hui, partout en France" : `En ligne depuis ${onlineDays} jour${onlineDays > 1 ? "s" : ""}, partout en France`}</p>
              <h1 className={h1}>{members > 1 ? `${members} membres ont vu votre maison${p.city ? ` à ${p.city}` : ""}.` : `${where} est en ligne.`}</h1>
              <p className={lead}>{[capFirst(shortRange(p.activeSit.start_date, p.activeSit.end_date, p.today) ?? ""), "Les candidatures arrivent ici et dans vos messages."].filter(Boolean).join(". ")}</p>
              {signal && (signal.views_7d > 0 || (signal.notified ?? 0) > 0) && (
                <dl className="m-0 mt-4 grid grid-cols-2 gap-4 border-y border-border py-3" data-testid="home2-stats">
                  {[{ n: signal.views_7d, t: signal.views_7d > 1 ? "vues cette semaine" : "vue cette semaine" }, { n: signal.notified ?? 0, t: (signal.notified ?? 0) > 1 ? "gardiens prévenus par email" : "gardien prévenu par email" }].filter((x) => x.n > 0).map((x) => (
                    <div key={x.t} className="flex flex-col-reverse justify-end">
                      <dt className="text-[15px] leading-snug text-foreground/75">{x.t}</dt>
                      <dd className="m-0 font-heading text-[28px] font-semibold leading-tight text-primary">{x.n.toLocaleString("fr-FR")}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="hidden lg:block"><BrushLink to="/search?role=sitter" onClick={() => trackHome("owner", "chercher")}>Chercher un gardien</BrushLink></div>
            </div>
          </div>
          {p.nearby.length > 0 && (
            <section className="mt-8 lg:mt-12">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <h2 className="m-0 font-heading text-[22px] font-semibold leading-tight lg:text-[26px]">{p.nearby.length >= 3 ? "Proposez-la à trois gardiens" : "Proposez-la à un gardien"}</h2>
              </div>
              <ul className="m-0 mt-1 list-none p-0 lg:mt-5 lg:grid lg:grid-cols-3 lg:gap-10">
                {p.nearby.slice(0, 3).map((s) => <SitterItem key={s.id} s={s} onPropose={() => { trackHome("owner", "proposer"); setInvite(s); }} />)}
              </ul>
            </section>
          )}
          <div className="lg:hidden"><BrushLink to="/search?role=sitter" onClick={() => trackHome("owner", "chercher")}>Chercher un gardien</BrushLink></div>
          <AlmaHomeLine preview={p.preview} space="owner" today={p.today} moment="online" />
          <WeekGestureBand mode="online" space="owner" review={p.review} />
          {p.cards}
          {raised && outing}
          <section className="mt-9 lg:border-t lg:border-border lg:pt-8">
            <Heading>Votre annonce</Heading>
            <div className="lg:mt-2 lg:grid lg:grid-cols-3 lg:gap-12">
              {p.photoCount < 3 && <DoorRow title="Ajouter des photos" sub={p.photoCount === 0 ? "Ajoutez la première" : p.photoCount === 1 ? "Une seule pour le moment" : "Deux pour le moment"} to={`/sits/${p.activeSit.id}/edit`} />}
              <DoorRow title="Modifier mon annonce" sub="Dates, consignes, animaux" to={`/sits/${p.activeSit.id}/edit`} />
              <DoorRow title="Voir et partager mon annonce" sub="À vos proches, sur vos réseaux" to={`/sits/${p.activeSit.id}`} />
            </div>
          </section>
        </>
      )}

      {mode === "start" && (
        <>
          <div className={cn(p.photo && "lg:grid lg:grid-cols-[minmax(0,500px)_minmax(0,1fr)] lg:items-center lg:gap-[52px]")}>
            {photo("h-[190px] lg:h-[330px]")}
            <div className="relative mt-1 flex flex-col">
              {!p.photo && <img src="/saison/vides/hiver-depart-384.webp" alt="" className="pointer-events-none absolute -top-1 right-0 h-[136px] w-[118px] object-contain lg:h-[220px] lg:w-[220px]" />}
              <div className={cn(!p.photo && "min-h-[136px] pr-[120px] pt-6 lg:pr-[260px]")}>
                {(p.photo || p.draftId) && <p className={cn("m-0", EYEBROW)}>{p.draftId ? "Votre annonce est déjà commencée" : p.republish ? "Votre annonce est prête à resservir" : "Votre maison est prête"}</p>}
                <h1 className={h1}>{p.photo || p.draftId ? where : "Quand partez-vous ?"}</h1>
                {(p.photo || p.draftId) && (
                  <p className={lead}>{[[petNamesLine(p.petNames), petsLine(p.petSpecies)].filter(Boolean).join(", "), p.draftId ? "Votre brouillon vous attend" : "Il manque vos dates"].filter(Boolean).join(". ")}.</p>
                )}
              </div>
              {p.draftId ? (
                <BrushLink to={`/sits/create?draftId=${p.draftId}`} onClick={() => trackHome("owner", "brouillon")}>Reprendre mon annonce</BrushLink>
              ) : (
                <>
                  {p.photo && <h2 className="m-0 mt-4 font-heading text-[20px] font-semibold">Quand partez-vous ?</h2>}
                  {later ? (
                    <p role="status" className="m-0 mt-2 text-[17px]">C'est noté. Votre maison reste prête ici.</p>
                  ) : (
                    <>
                      <div role="group" aria-label="Quand partez-vous ?" data-testid="home2-periods" className="mt-2 flex max-w-[480px] gap-2">
                        {HOME_PERIODS.map((b) => (
                          <button key={b.period} type="button" disabled={p.busy} onClick={() => void pick(b.period)} className="min-h-[52px] flex-auto rounded-[14px] border-[1.5px] border-primary bg-card px-1.5 text-[16px] font-semibold text-primary disabled:opacity-60">{b.label}</button>
                        ))}
                      </div>
                      <p className={cn("m-0 mt-2", SOFT)}>Un brouillon s'ouvre, vous seul le publiez.</p>
                    </>
                  )}
                  {p.republish && <button type="button" onClick={() => { trackHome("owner", "republier"); setRepublishOpen(true); }} aria-haspopup="dialog" className={cn(LINK, "self-start text-left")}>Reprendre ma dernière annonce avec de nouvelles dates</button>}
                </>
              )}
            </div>
          </div>
          <AlmaHomeLine preview={p.preview} space="owner" today={p.today} moment={p.draftId ? "draft" : "start"} />
          <WeekGestureBand mode="start" space="owner" review={p.review} />
          {p.cards}
          {raised && outing}
          {p.nearby.length > 0 && (
            <section className="mt-8 lg:mt-12">
              <Heading>Ils peuvent venir chez vous</Heading>
              <p className={cn("m-0 mt-1", SOFT)}>Les plus proches d'abord. Plus d'une candidature sur deux vient de plus de 100 km.</p>
              <ul className="m-0 list-none p-0 lg:mt-5 lg:grid lg:grid-cols-3 lg:gap-10">{p.nearby.slice(0, 3).map((s) => <SitterItem key={s.id} s={s} />)}</ul>
              <p className="m-0 mt-1 text-center lg:text-left"><Link to="/search?role=sitter" onClick={() => trackHome("owner", "gardiens")} className={LINK}>Voir les gardiens</Link></p>
            </section>
          )}
        </>
      )}

      {p.follow && <div className="mt-8 max-w-[720px] space-y-6 empty:hidden" data-testid="home2-follow">{p.follow}</div>}

      {mode !== "candidates" && !raised && outing}

      {mode !== "candidates" && <div className="mt-8 lg:mt-10 lg:border-t lg:border-border lg:pt-8"><NearYou space="owner" /></div>}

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
