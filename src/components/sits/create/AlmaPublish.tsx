/**
 * Lot ALP1 (25/12/2026) : Alma accompagne la publication, une question à la
 * fois. Écran de présentation, comme CreateSitExpress dont il reprend les
 * propriétés : l'état, l'enregistrement et la publication restent dans CreateSit.
 */
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ArrowLeft, Camera, ChevronLeft, ChevronRight, ImagePlus } from "lucide-react";
import arrivee from "@/assets/aquarelles/final-arrivee-450.webp";
import bouquet from "@/assets/aquarelles/merci-bouquet-260.webp";
import AlmaAvatar from "@/components/ai/alma/AlmaAvatar";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import {
  almaStatus, missesDates, missesPhoto, monthDays, monthLabel, monthOf, nextAlmaStep, openingMonth, parisToday, pickDay,
  returnChoices, returnDay, shiftMonth, type AlmaPublishStep, type AlmaReturnAbout,
} from "@/lib/almaPublish";
import { shortNoticeTip } from "@/lib/almaMoments";
import { calendarDate } from "@/lib/calendarDate";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { localTodayIso } from "@/lib/localDate";
import type { DeparturePeriod } from "@/lib/ownerDeparture";
import { useCloseOnBack } from "@/lib/sheetBackClose";
import { joinPetNames } from "@/lib/sitExpress";
import { cn } from "@/lib/utils";
import { datesValid } from "./ExpressDatesCard";
import ExpressTextFields from "./ExpressTextFields";
import type { CreateSitExpressProps } from "./CreateSitExpress";

export interface AlmaPublishExtras {
  /** Dates du brouillon, retirées parce que passées. */
  pastDates: { start: string; end: string } | null;
  /** Annonce en ligne ou garde confirmée du membre, aux mêmes dates. */
  overlapSitId: string | null;
  onAddPets: () => void;
  /** Ouvre le formulaire détaillé sur ce qui manque hors de cet écran. */
  onComplete: () => void;
  /** Un des trois textes affichés est refusé : ses champs s'ouvrent. */
  textRefused: boolean;
  /** Texte refusé ailleurs que sur cet écran, à revoir dans le formulaire détaillé. */
  refusedElsewhere: string | null;
  /** Enregistre le brouillon et le jour du retour. Faux : rien n'est promis. */
  onReturn: (about: AlmaReturnAbout, days: number) => Promise<{ ok: boolean; emails: boolean }>;
  onSolution: () => Promise<boolean>;
  onLeave: () => void;
}

const LINK = "inline-flex min-h-[48px] items-center justify-center text-[16px] font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const H1 = "font-heading text-[27px] font-semibold leading-[1.2] text-foreground md:text-[36px]";
const LEAD = "text-[16px] leading-[1.5] text-foreground/85 md:text-[18px]";
const MAIN_BTN = "h-[56px] w-full rounded-full text-[17px]";
const DAY_LABEL = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function MonthPicker({ start, end, today, period, onPick }: { start: string; end: string; today: string; period: DeparturePeriod; onPick: (day: string) => void }) {
  const [month, setMonth] = useState(() => start ? monthOf(start) : openingMonth(period, today));
  const first = monthOf(today);
  const canGoBack = month.y * 12 + month.m > first.y * 12 + first.m;
  const arrow = "flex h-[44px] w-[44px] items-center justify-center rounded-full disabled:opacity-30";
  return (
    <section aria-label="Calendrier" className="rounded-[20px] border border-border bg-card px-3 pb-3 pt-2" data-testid="alma-calendar">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Mois précédent" disabled={!canGoBack} onClick={() => setMonth((m) => shiftMonth(m, -1))} className={arrow}><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
        <h2 aria-live="polite" className="text-[16px] font-semibold text-foreground">{monthLabel(month)}</h2>
        <button type="button" aria-label="Mois suivant" onClick={() => setMonth((m) => shiftMonth(m, 1))} className={arrow}><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
      </div>
      <div className="mt-1 grid grid-cols-7 gap-y-1">
        {["L", "M", "M", "J", "V", "S", "D"].map((l, i) => <span key={i} aria-hidden="true" className="text-center text-[13px] text-muted-foreground">{l}</span>)}
        {monthDays(month).map((d, i) => {
          if (!d) return <span key={`v${i}`} />;
          const edge = d === start || d === end;
          const inside = !!start && !!end && d > start && d < end;
          return (
            <button
              key={d}
              type="button"
              disabled={d < today}
              aria-pressed={edge || inside}
              aria-label={DAY_LABEL.format(calendarDate(d))}
              onClick={() => onPick(d)}
              className={cn(
                "h-[44px] text-[16px] text-foreground disabled:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                inside && "bg-primary/10",
                edge && "bg-primary font-semibold text-primary-foreground",
                edge && (!end ? "rounded-full" : d === start ? "rounded-l-full" : "rounded-r-full"),
              )}
            >
              {Number(d.slice(8))}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function AlmaPublish(p: CreateSitExpressProps & AlmaPublishExtras) {
  useHideBottomNav(true);
  const today = localTodayIso();
  const [step, setStep] = useState<AlmaPublishStep>(() => nextAlmaStep(p.blocking));
  const [firstStep] = useState(step);
  const [backs, setBacks] = useState(0);
  const [about, setAbout] = useState<AlmaReturnAbout>("dates");
  const [days, setDays] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  /** Lot PUB4 : photo déjà là, le membre vient la changer. */
  const changing = step === "photo" && !missesPhoto(p.blocking) && !!p.photoUrl;
  const [failed, setFailed] = useState(false);
  /** Réponse enregistrée : la date promise reste à l'écran, ou l'écran dit que les emails sont coupés. */
  const [noted, setNoted] = useState<{ day: string; emails: boolean } | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    void trackEvent("alma_publish_step", { source: "/sits/create", metadata: { step } });
    if (firstRender.current) { firstRender.current = false; return; }
    document.documentElement.scrollTop = 0;
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);
  useEffect(() => { if (p.textRefused) setEditing(true); }, [p.textRefused]);
  // La photo vient d'arriver : la question suivante, ou la relecture.
  const photoReady = !missesPhoto(p.blocking);
  const waitingPhoto = useRef(false);
  useEffect(() => {
    if (!waitingPhoto.current || p.uploading || !photoReady) return;
    waitingPhoto.current = false;
    setStep(nextAlmaStep(p.blocking));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.uploading, photoReady]);

  const valid = datesValid(p.startDate, p.endDate, today);
  const range = valid ? formatDateRangeFr(p.startDate, p.endDate) : null;
  const rangeLine = range ? range.charAt(0).toUpperCase() + range.slice(1) : null;
  const onDates = !missesDates(p.blocking);
  const paris = parisToday();
  const choices = returnChoices(about, p.startDate, paris);
  const chosen = choices.find((c) => c.days === days) ?? choices[Math.min(1, choices.length - 1)];

  const shortNotice = valid ? shortNoticeTip(p.startDate, today) : null;

  const later = (a: AlmaReturnAbout) => { setAbout(a); setDays(null); setFailed(false); setStep("plus_tard"); };
  const confirmLater = async () => {
    setBusy(true);
    setFailed(false);
    const r = await p.onReturn(about, chosen.days);
    setBusy(false);
    if (!r.ok) { setFailed(true); return; }
    void trackEvent("alma_publish_later", { source: "/sits/create", metadata: { about, days: chosen.days } });
    setNoted({ day: returnDay(chosen.days, paris), emails: r.emails });
  };
  const solved = async () => {
    setBusy(true);
    setFailed(false);
    const ok = await p.onSolution();
    setBusy(false);
    if (!ok) { setFailed(true); return; }
    void trackEvent("alma_publish_solution", { source: "/sits/create" });
    setStep("solution");
  };
  const back = () => {
    if (noted || step === "solution") p.onLeave();
    else if (step === "plus_tard") setStep(about);
    else if (step === "photo" && changing) setStep("relire");
    else if (step === "relire" || step === "photo") setStep("dates");
    else p.onBack();
  };
  // « Retour » du téléphone : la question précédente. Sur le premier écran, il quitte la page.
  useCloseOnBack(step !== firstStep && step !== "solution" && !noted, () => { back(); setBacks((n) => n + 1); }, backs);
  // Départ déjà passé (copie de l'appareil, page restée ouverte) : le calendrier repart de zéro.
  const startShown = p.startDate && p.startDate < today ? "" : p.startDate;
  const endShown = startShown ? p.endDate : "";
  const pickFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { waitingPhoto.current = true; p.onPhotoFile(f); }
    e.target.value = "";
  };

  const names = joinPetNames(p.pets);
  const petLine = names || (p.pets.length > 0 ? `${p.pets.length} ${p.pets.length > 1 ? "animaux" : "animal"} à garder` : null);
  const otherMissing = p.blocking.filter((b) => !b.id.startsWith("date") && b.id !== "photo");
  const failure = failed ? <p role="alert" className="text-center text-[16px] text-destructive">Votre réponse est restée en chemin. Réessayez dans un instant.</p> : null;

  const listing = (
    <article className="overflow-hidden rounded-[20px] border border-border bg-card" data-testid="alma-listing">
      {p.photoUrl
        ? <img src={p.photoUrl} alt="Votre logement" className="h-[180px] w-full object-cover md:h-[270px]" />
        : <div className="flex h-[120px] items-center justify-center bg-primary/10 text-[15px] font-medium text-primary md:h-[270px]">Votre photo ici</div>}
      <div className="flex flex-col gap-[10px] p-[18px] md:p-[28px]">
        <h2 className="break-words font-heading text-[20px] font-semibold leading-[1.3] text-foreground md:text-[26px]">{p.title}</h2>
        <p className="text-[16px] font-semibold text-foreground">{rangeLine ?? "Vos dates ici"}</p>
        {petLine && <p className="text-[16px] text-foreground/85">{petLine}</p>}
        <p className="whitespace-pre-line break-words text-[16px] leading-[1.5] text-foreground/85">{[p.absenceReason, p.sitterExpectations].map((t) => t.trim()).filter(Boolean).join(" ")}</p>
      </div>
    </article>
  );

  return (
    <div className="min-h-screen min-w-0 bg-background" data-testid="alma-publish">
      <header className="flex items-center gap-3 border-b border-border bg-secondary/10 px-3 py-3">
        <button type="button" onClick={back} aria-label="Retour" className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-primary/10"><AlmaAvatar size={40} mood="gentle" aria-hidden={true} /></span>
        <div className="min-w-0">
          <p className="truncate font-heading text-[19px] font-semibold text-foreground">Votre annonce{p.city ? ` à ${p.city}` : ""}</p>
          <p className="text-[14px] text-muted-foreground" data-testid="alma-status">{almaStatus(step, p.blocking)}</p>
        </div>
      </header>

      <main className="mx-auto grid w-full min-w-0 max-w-[1080px] gap-[64px] px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-6 md:grid-cols-2 md:pt-12">
        <div className="flex min-w-0 flex-col gap-[18px]">
          {p.publishedSitId && step === "dates" && (
            <p className="text-[15px] text-foreground/85">Votre annonce est déjà en ligne. <a href={`/sits/${p.publishedSitId}`} className="font-semibold underline underline-offset-4">Voir mon annonce</a></p>
          )}

          {step === "dates" && (
            <>
              <div className="flex flex-col gap-2">
                <h1 ref={headingRef} tabIndex={-1} className={cn(H1, "outline-none")}>{p.pastDates ? "Partez-vous une autre fois\u00a0?" : "Quand partez-vous\u00a0?"}</h1>
                <p className={LEAD}>
                  {p.pastDates
                    ? `Vos dates étaient ${formatDateRangeFr(p.pastDates.start, p.pastDates.end)}. Votre texte est toujours prêt : choisissez les nouvelles.`
                    : missesPhoto(p.blocking) ? "Votre texte est prêt. Il me manque vos dates et une photo, et votre annonce peut partir." : "Votre texte est prêt. Il me manque vos dates, et votre annonce peut partir."}
                </p>
              </div>
              <MonthPicker start={startShown} end={endShown} today={today} period={p.period} onPick={(d) => { const n = pickDay(d, startShown, endShown); p.onDates(n.start, n.end, "autres"); }} />
              <p aria-live="polite" className="min-h-[24px] text-center text-[16px] font-semibold text-foreground" data-testid="alma-range">
                {rangeLine ?? (startShown ? "Et le jour du retour ?" : "Touchez le jour du départ")}
              </p>
              {/* Lot CON1 : Alma parle déjà à cet écran, son conseil est une phrase. */}
              {shortNotice && <p className="text-[16px] leading-relaxed text-foreground" data-testid="alma-short-notice">{shortNotice}</p>}
              {failure}
              <div className="flex flex-col gap-1">
                <Button type="button" className={MAIN_BTN} disabled={!onDates} onClick={() => setStep(nextAlmaStep(p.blocking))}>Garder ces dates</Button>
                <button type="button" className={LINK} onClick={() => later("dates")}>Je ne les connais pas encore</button>
                {p.pastDates && <button type="button" className={LINK} disabled={busy} onClick={() => void solved()}>J'ai trouvé une solution</button>}
              </div>
            </>
          )}

          {step === "photo" && (
            <>
              <div className="flex flex-col gap-2">
                <h1 ref={headingRef} tabIndex={-1} className={cn(H1, "outline-none")}>{changing ? "Une autre photo\u00a0?" : "Et une photo de chez vous\u00a0?"}</h1>
                <p className={LEAD}>{changing && p.photoTip ? p.photoTip : "Prise maintenant au téléphone, elle convient très bien : le salon, le jardin, la pièce que vous préférez."}</p>
              </div>
              {changing
                ? <img src={p.photoUrl!} alt="Votre photo actuelle" className="h-[220px] w-full rounded-[20px] object-cover md:h-[200px]" />
                : <img src={arrivee} alt="" width={290} height={270} className="mx-auto h-[250px] w-[290px] object-contain md:h-[200px]" />}
              <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} onChange={pickFile} aria-label="Prendre une photo" />
              <input ref={galleryRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={pickFile} aria-label="Choisir dans ma galerie" />
              <div className="flex flex-col gap-[10px]">
                <Button type="button" className={cn(MAIN_BTN, "gap-2 md:hidden")} disabled={p.uploading} onClick={() => cameraRef.current?.click()}><Camera className="h-5 w-5" aria-hidden="true" /> {p.uploading ? "Envoi en cours…" : "Prendre une photo"}</Button>
                <Button type="button" variant="outline" className="h-[50px] w-full gap-2 rounded-full text-[16px] md:hidden" disabled={p.uploading} onClick={() => galleryRef.current?.click()}><ImagePlus className="h-5 w-5" aria-hidden="true" /> Choisir dans ma galerie</Button>
                <Button type="button" className={cn(MAIN_BTN, "hidden md:inline-flex")} disabled={p.uploading} onClick={() => galleryRef.current?.click()}>{p.uploading ? "Envoi en cours…" : "Choisir une photo"}</Button>
                {changing
                  ? <button type="button" className={LINK} disabled={p.uploading} onClick={() => setStep("relire")}>Garder cette photo</button>
                  : <>
                      <button type="button" className={LINK} disabled={p.uploading} onClick={() => { waitingPhoto.current = true; p.onDrawing(); }}>Continuer avec un dessin en attendant</button>
                      <button type="button" className={LINK} onClick={() => later("photo")}>Je l'ajoute plus tard</button>
                    </>}
              </div>
            </>
          )}

          {step === "relire" && (
            <>
              <h1 ref={headingRef} tabIndex={-1} className={cn(H1, "outline-none")}>Relisez, puis publiez</h1>
              {p.overlapSitId && <p role="status" className="text-[16px] text-foreground" data-testid="alma-overlap">Vous avez déjà une annonce à ces dates. <a href={`/sits/${p.overlapSitId}`} className="font-semibold underline underline-offset-4">La voir</a></p>}
              <div className="md:hidden">{listing}</div>
              {p.photoTip ? <p role="status" className="text-[15px] text-muted-foreground">{p.photoTip}</p> : null}
              {editing ? <div className="space-y-4 rounded-[20px] border border-border bg-card p-[18px]"><ExpressTextFields {...p} /></div> : null}
              <div className="flex flex-wrap gap-x-6">
                {!editing && <button type="button" className={LINK} onClick={() => setEditing(true)}>Modifier le texte</button>}
                <button type="button" className={LINK} onClick={() => setStep("dates")}>Changer les dates</button>
                {p.photoUrl && <button type="button" className={LINK} onClick={() => setStep("photo")}>Changer la photo</button>}
              </div>
              {p.pets.length === 0 && (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[16px] text-foreground">Des animaux à garder ?</p>
                  <Button type="button" variant="outline" className="h-[44px] rounded-full px-5 text-[16px]" onClick={p.onAddPets}>Les ajouter</Button>
                </div>
              )}
              {p.refusedElsewhere && <p role="alert" className="text-[16px] text-destructive">À revoir dans le formulaire détaillé : {p.refusedElsewhere}.</p>}
              {otherMissing.length > 0 && <p role="status" className="text-[16px] font-medium text-foreground" data-testid="alma-missing">Il reste à compléter : {otherMissing.map((b) => b.label.charAt(0).toLowerCase() + b.label.slice(1)).join(", ")}</p>}
              <div className="flex flex-col gap-2">
                {/* Un champ que cet écran ne porte pas (commune…) se complète dans le formulaire détaillé. */}
                {otherMissing.some((b) => !/^(title|desc-)/.test(b.id)) || p.refusedElsewhere
                  ? <Button type="button" className={MAIN_BTN} onClick={p.onComplete}>Compléter mon annonce</Button>
                  : <Button type="button" className={MAIN_BTN} disabled={p.publishing} onClick={otherMissing.length > 0 ? () => setEditing(true) : p.blocking.length > 0 ? () => setStep(nextAlmaStep(p.blocking)) : p.onPublish}>{p.publishing ? "Publication en cours…" : "Publier mon annonce"}</Button>}
                <p className="text-center text-[14px] text-muted-foreground">Vous choisissez votre gardien.</p>
              </div>
            </>
          )}

          {step === "plus_tard" && !noted && (
            <>
              <div className="flex flex-col gap-2">
                <h1 ref={headingRef} tabIndex={-1} className={cn(H1, "outline-none")}>{about === "photo" ? "Quand aurez-vous une photo\u00a0?" : "Quand pensez-vous les connaître\u00a0?"}</h1>
                <p className={LEAD}>Votre annonce est gardée dans vos brouillons.</p>
              </div>
              <div role="radiogroup" aria-label="Quand revenir vers vous" className="flex flex-col gap-[10px]">
                {choices.map((c) => {
                  const on = c.days === chosen.days;
                  return <button key={c.days} type="button" role="radio" aria-checked={on} onClick={() => setDays(c.days)} className={cn("min-h-[54px] rounded-2xl border-[1.5px] px-5 text-left text-[17px] font-medium text-foreground", on ? "border-primary bg-primary/10" : "border-border bg-card")}>{c.label}</button>;
                })}
              </div>
              <section aria-live="polite" className="flex flex-col gap-1 rounded-[20px] bg-primary/10 p-5" data-testid="alma-promise">
                <h2 className="font-heading text-[20px] font-semibold leading-[1.3] text-foreground">Je vous écris {returnDay(chosen.days, paris)}</h2>
                <p className="text-[16px] leading-[1.5] text-foreground/85">Un seul email. Le lien ouvre directement cette question.</p>
              </section>
              {failure}
              <div className="flex flex-col gap-1">
                <Button type="button" className={MAIN_BTN} disabled={busy} onClick={() => void confirmLater()}>{busy ? "Un instant…" : "C'est entendu"}</Button>
                <button type="button" className={LINK} onClick={() => setStep(about)}>Je continue maintenant</button>
              </div>
            </>
          )}

          {(step === "solution" || (step === "plus_tard" && noted)) && (
            <div role="status" className="flex flex-col items-center gap-4 text-center">
              <img src={bouquet} alt="" width={200} height={200} className="h-[200px] w-[200px] object-contain" />
              <h1 ref={headingRef} tabIndex={-1} className={cn(H1, "outline-none")}>{step === "solution" ? "Tant mieux, bon voyage" : noted?.emails ? `C'est noté, à ${noted.day}` : "Votre annonce vous attend"}</h1>
              <p className={LEAD}>{step === "solution" ? "Les rappels s'arrêtent. Votre annonce reste dans vos brouillons pour la prochaine fois." : noted?.emails ? "Je vous écris ce jour-là. Votre annonce est gardée dans vos brouillons, vous pouvez la reprendre avant." : "Vous avez coupé ces emails dans vos réglages : retrouvez-la dans vos brouillons quand vous voulez."}</p>
              <Button type="button" className={MAIN_BTN} onClick={p.onLeave}>Aller à mon accueil</Button>
            </div>
          )}

          {(step === "dates" || step === "photo" || step === "relire") && (
            <a href={p.stepsHref} onClick={(e) => { e.preventDefault(); p.onSwitchToSteps(); }} className="flex min-h-[44px] items-center justify-center text-center text-[14px] text-muted-foreground underline underline-offset-4 hover:text-foreground" data-testid="alma-switch-to-steps">
              Je préfère remplir mon annonce en détail
            </a>
          )}
        </div>
        <div className="hidden min-w-0 md:block">{listing}</div>
      </main>
    </div>
  );
}
