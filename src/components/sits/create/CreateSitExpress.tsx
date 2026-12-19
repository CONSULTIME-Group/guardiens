/**
 * Écran unique du parcours express (lot N5), mobile d'abord.
 * Composant de présentation : tout l'état et la publication restent dans
 * CreateSit, qui passe les mêmes valeurs et le même handlePublish.
 */
import { useRef, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { ArrowLeft, Check, Camera, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { localTodayIso } from "@/lib/localDate";
import ExpressDatesCard from "./ExpressDatesCard";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { REASON_CHIPS, reasonIsReplaceable } from "@/lib/sitStory";
import { MAX_TITLE_LENGTH, type PublishBlocker } from "@/lib/sitPublishRules";
import {
  ALL_EXPRESS_REASONS, EXPRESS_PERIOD_HEADER, alreadyFilledPhrase, housingLabel, joinPetNames,
  type ExpressPet,
} from "@/lib/sitExpress";
import type { DeparturePeriod } from "@/lib/ownerDeparture";

export interface CreateSitExpressProps {
  period: DeparturePeriod;
  readinessPercent: number;
  propertyType: string | null;
  city: string;
  postalCode: string;
  pets: ExpressPet[];
  photoUrl: string | null;
  uploading: boolean;
  onPhotoFile: (file: File) => void;
  /** Lot PHOTO1 : conseil tiré de l'analyse de la photo ajoutée. */
  photoTip?: string | null;
  startDate: string;
  endDate: string;
  onDates: (start: string, end: string, method: "preset" | "autres") => void;
  dateError: string | null;
  flexibleDates: boolean;
  onFlexibleDates: (v: boolean) => void;
  title: string;
  onTitle: (v: string) => void;
  absenceReason: string;
  onAbsenceReason: (v: string) => void;
  sitterExpectations: string;
  onSitterExpectations: (v: string) => void;
  blocking: PublishBlocker[];
  publishing: boolean;
  onPublish: () => void;
  onBack: () => void;
  /** Bascule vers le formulaire détaillé, après enregistrement silencieux. */
  stepsHref: string;
  onSwitchToSteps: () => void;
  /** Verdict de modération sous chaque champ texte (même rendu que le formulaire classique). */
  moderationNotice?: (key: "title" | "absenceReason" | "sitterExpectations") => ReactNode;
  /** Annonce publiée à venir : bandeau et lien vers elle. */
  publishedSitId?: string | null;
}

/** Libellés du pied alignés sur les champs de l'écran express. */
export function expressBlockerLabel(b: PublishBlocker): string {
  if (b.id === "desc-reason") return "Quelques mots de plus sur votre départ";
  if (b.id === "desc-expectations") return "Quelques mots de plus sur vos attentes";
  if (b.id === "title") return "Titre";
  if (b.id === "dates") return "Vos dates";
  if (b.id === "photo") return "Une photo de chez vous";
  return b.label;
}

/**
 * Lot DEP2 (16/12/2026, audit claude/lots/audit-depot-annonce-16-decembre-2026.md) :
 * champ visé par chaque bloquant. Un toucher sur « Publier mon annonce » quand
 * il manque quelque chose amène à ce champ (le bouton reste lisible, jamais
 * pâle comme un bouton cassé).
 */
export const EXPRESS_BLOCKER_TARGET: Record<string, string> = {
  photo: "express-photo",
  dates: "express-dates",
  "date-past": "express-dates",
  "date-error": "express-dates",
  title: "express-title",
  "title-long": "express-title",
  "desc-reason": "express-reason",
  "desc-expectations": "express-expect",
  "desc-two-fields": "express-reason",
};

/** Ligne unique du pied : « Il manque : vos dates, une photo de chez vous ». */
export function expressMissingLine(labels: string[]): string {
  if (labels.length === 0) return "";
  const lower = labels.map((l) => l.charAt(0).toLowerCase() + l.slice(1));
  return `Il manque : ${lower.join(", ")}`;
}

/** L'erreur de dates s'affiche déjà sous les dates : jamais une seconde fois dans le pied. */
const DATE_ERROR_IDS = new Set(["date-past", "date-error"]);

// Lot L5 : jour du calendrier de l'appareil, comme le formulaire (PUB1).
const today = () => localTodayIso();

const Card = ({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) => (
  <section id={id} className={cn("scroll-mt-24 rounded-2xl border border-border bg-card p-5", className)}>{children}</section>
);

const CreateSitExpress = (p: CreateSitExpressProps) => {
  useHideBottomNav(true);
  const cameraRef = useRef<HTMLInputElement>(null);
  const footerBlockers = p.blocking.filter((b) => !(p.dateError && DATE_ERROR_IDS.has(b.id)));
  const goToFirstBlocker = () => {
    const first = p.blocking[0];
    const id = first ? EXPRESS_BLOCKER_TARGET[first.id] : null;
    const el = id ? document.getElementById(id) : null;
    trackEvent("sit_publish_blocked", { metadata: { flow: "express", blockers: p.blocking.map((b) => b.id), target: id } });
    if (!el) return;
    el.scrollIntoView?.({ behavior: "smooth", block: "center" });
    // Lot DEP4 : le curseur va au premier champ de la carte visée (dates : bouton « Début »).
    const field = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLButtonElement
      ? el
      : el.querySelector<HTMLElement>("input:not([type=hidden]), textarea, button");
    field?.focus?.({ preventScroll: true });
  };
  const galleryRef = useRef<HTMLInputElement>(null);
  const names = joinPetNames(p.pets);
  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) p.onPhotoFile(f);
    e.target.value = "";
  };

  return (
    <div className="min-h-screen min-w-0 bg-background pb-[calc(8rem+env(safe-area-inset-bottom))]" data-testid="sit-express">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
        <button type="button" onClick={p.onBack} aria-label="Retour" className="flex h-[44px] w-[44px] items-center justify-center rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <p className="min-w-0 flex-1 truncate text-[15px] font-semibold text-foreground">{EXPRESS_PERIOD_HEADER[p.period]}</p>
        <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-[13px] font-semibold text-primary" data-testid="express-readiness">
          Prête à {p.readinessPercent} %
        </span>
      </header>

      <main className="mx-auto w-full min-w-0 max-w-[640px] space-y-5 px-4 pt-6">
        <div>
          <h1 className="font-heading text-[30px] leading-tight text-foreground">Deux gestes, et elle est en ligne.</h1>
          <p className="mt-2 text-[15.5px] leading-relaxed text-muted-foreground">
            {alreadyFilledPhrase({ propertyType: p.propertyType, pets: p.pets, city: p.city })}
          </p>
        </div>

        {p.publishedSitId && (
          <section className="rounded-2xl border border-primary/30 bg-primary/5 p-5" data-testid="express-already-online">
            <p className="text-[16px] font-semibold text-foreground">Votre annonce est déjà en ligne</p>
            <Link to={`/sits/${p.publishedSitId}`} className="mt-1 inline-block text-[15px] font-semibold text-primary underline-offset-4 hover:underline">
              Voir mon annonce
            </Link>
          </section>
        )}

        {/* Bloc 1 : photo */}
        <Card id="express-photo">
          <h2 className="font-heading text-[19px] text-foreground">Une photo de chez vous</h2>
          {p.photoUrl ? (
            <div className="mt-3 flex items-center gap-3" data-testid="express-photo-done">
              <img src={p.photoUrl} alt="Photo de chez vous" className="h-[56px] w-[56px] rounded-xl object-cover" />
              <span className="flex items-center gap-2 text-[15px] text-foreground">
                <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Check className="h-[14px] w-[14px]" aria-hidden="true" />
                </span>
                Photo ajoutée
              </span>
            </div>
          ) : null}
          {p.photoUrl && p.photoTip ? (
            <p role="status" className="mt-2 text-[14px] text-muted-foreground" data-testid="express-photo-tip">{p.photoTip}</p>
          ) : null}
          {p.photoUrl ? null : (
            <div className="mt-3 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-4" data-testid="express-photo-empty">
              <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={pickFile} aria-label="Prendre une photo" />
              <input ref={galleryRef} type="file" accept="image/*" className="sr-only" onChange={pickFile} aria-label="Choisir dans ma galerie" />
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button type="button" className="h-[46px] flex-1 gap-2 rounded-full" disabled={p.uploading} onClick={() => cameraRef.current?.click()}>
                  <Camera className="h-4 w-4" aria-hidden="true" /> {p.uploading ? "Envoi en cours…" : "Prendre une photo"}
                </Button>
                <Button type="button" variant="outline" className="h-[46px] flex-1 gap-2 rounded-full" disabled={p.uploading} onClick={() => galleryRef.current?.click()}>
                  <ImagePlus className="h-4 w-4" aria-hidden="true" /> Choisir dans ma galerie
                </Button>
              </div>
              <p className="mt-3 text-[14px] text-muted-foreground">La maison vue de l'extérieur, la pièce de vie ou la chambre, prise en journée.</p>
            </div>
          )}
        </Card>

        {/* Bloc 2 : dates (lot L5, carte unique A-02) */}
        <ExpressDatesCard
          period={p.period}
          today={today()}
          startDate={p.startDate}
          endDate={p.endDate}
          onDates={p.onDates}
          dateError={p.dateError}
          flexibleDates={p.flexibleDates}
          onFlexibleDates={p.onFlexibleDates}
        />

        {/* Bloc 3 : texte */}
        <Card>
          <h2 className="font-heading text-[19px] text-foreground">Votre texte, proposé par Alma</h2>
          <div className="mt-3 space-y-4">
            <div>
              <Label htmlFor="express-title" className="mb-1 block text-sm">Titre</Label>
              <Input id="express-title" value={p.title} maxLength={MAX_TITLE_LENGTH} className="h-12 text-base" onChange={(e) => p.onTitle(e.target.value)} />
              {p.moderationNotice?.("title")}
            </div>
            <div>
              <Label htmlFor="express-reason" className="mb-1 block text-sm">Pourquoi vous partez</Label>
              {/* Lot DEP4 : le motif en une touche, la phrase reste modifiable. */}
              <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Motif du départ" data-testid="express-reason-chips">
                {REASON_CHIPS.map((c) => {
                  const on = c.sentence !== "" && p.absenceReason.trim() === c.sentence;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      aria-pressed={on}
                      data-testid={`express-reason-${c.key}`}
                      className={`min-h-[42px] rounded-full border-[1.5px] px-4 text-[15px] font-medium transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/60"}`}
                      onClick={() => {
                        void trackEvent("sits_express_reason_chip", { source: "/sits/create", metadata: { chip: c.key } });
                        if (c.sentence && reasonIsReplaceable(p.absenceReason, ALL_EXPRESS_REASONS)) p.onAbsenceReason(c.sentence);
                        if (!c.sentence) document.getElementById("express-reason")?.focus();
                      }}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
              <Textarea id="express-reason" value={p.absenceReason} className="min-h-[72px] text-base" onChange={(e) => p.onAbsenceReason(e.target.value)} />
              {p.moderationNotice?.("absenceReason")}
            </div>
            <div>
              <Label htmlFor="express-expect" className="mb-1 block text-sm">Ce que vous attendez du gardien</Label>
              <Textarea id="express-expect" value={p.sitterExpectations} className="min-h-[96px] text-base" onChange={(e) => p.onSitterExpectations(e.target.value)} />
              {p.moderationNotice?.("sitterExpectations")}
            </div>
            <p className="text-[14px] text-muted-foreground">Écrit à partir de votre profil. Modifiez-le librement.</p>
          </div>
        </Card>

        <section className="rounded-2xl bg-secondary/10 p-5" data-testid="express-already">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary">Déjà renseigné</h2>
          <ul className="mt-2 space-y-1 text-[15px] text-foreground">
            <li>{housingLabel(p.propertyType).replace(/^votre /, (m) => m.charAt(0).toUpperCase() + m.slice(1))}{p.city ? ` à ${p.city}` : ""}</li>
            {names && <li>{names}</li>}
            {p.postalCode && <li>Code postal {p.postalCode}</li>}
          </ul>
        </section>
        {/* Lot DEP2 : hors de la barre fixée, qui garde ce qui manque et le bouton. */}
        <div className="pb-2 text-center">
          <a
            href={p.stepsHref}
            data-testid="express-switch-to-steps"
            className="flex min-h-11 w-full items-center justify-center text-center text-[14px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
            onClick={(event) => {
              event.preventDefault();
              p.onSwitchToSteps();
            }}
          >
            Je préfère remplir mon annonce en détail
          </a>
          <p className="mt-1 text-center text-[13px] text-muted-foreground">Publier est gratuit. Les gardiens vous écrivent, et c'est vous qui choisissez.</p>
        </div>
      </main>

      <footer className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] z-40 md:bottom-[var(--cookie-banner-h,0px)] border-t border-border bg-background/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur" data-testid="express-footer">
        <div className="mx-auto w-full max-w-[640px]">
          {footerBlockers.length > 0 && !p.publishedSitId && (
            <p id="express-blockers-line" className="mb-1.5 text-center text-[14px] font-medium text-foreground/80" data-testid="express-blockers">
              {expressMissingLine(footerBlockers.map(expressBlockerLabel))}
            </p>
          )}
          <Button
            type="button"
            variant={p.publishedSitId ? "outline" : "default"}
            className="h-[50px] w-full rounded-full text-[16px]"
            disabled={p.publishing}
            aria-describedby={footerBlockers.length > 0 ? "express-blockers-line" : undefined}
            onClick={p.blocking.length > 0 && !p.publishedSitId ? goToFirstBlocker : p.onPublish}
            data-blocked={p.blocking.length > 0 ? "true" : undefined}
          >
            {p.publishing ? "Publication en cours…" : p.publishedSitId ? "Publier une autre annonce" : "Publier mon annonce"}
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default CreateSitExpress;
