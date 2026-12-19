/**
 * Lot FICHE2 (16/12/2026, maquettes « v9 · Après la candidature ») : en tête
 * de la fiche, la carte qui dit où en est le gardien, et au téléphone la barre
 * fixée qui porte le geste de cet état.
 */
import { Link } from "@/lib/router-compat";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";
import { calendarDate } from "@/lib/calendarDate";
import { daysUntil, petNamesSentence, sitDay, untilLabel, type Fiche2State } from "@/lib/fiche2";
import { pinceauProps } from "@/lib/lookPreview";
import OwnerResponsePendingNote from "@/components/sits/OwnerResponsePendingNote";
import PushMomentOffer from "@/components/notifications/PushMomentOffer";

const day = (iso: string | null | undefined, withDay = true) => {
  if (!iso) return "";
  try {
    return format(calendarDate(iso), withDay ? "EEEE d MMMM" : "d MMMM", { locale: fr });
  } catch {
    return "";
  }
};

/** « du mardi 23 au jeudi 25 décembre » (mois répété seulement s'il change). */
export function sitRangeLabel(start: string | null | undefined, end: string | null | undefined): string {
  if (!start || !end) return "";
  try {
    const s = calendarDate(start);
    const e = calendarDate(end);
    const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
    const from = format(s, sameMonth ? "EEEE d" : "EEEE d MMMM", { locale: fr });
    const to = format(e, "EEEE d MMMM", { locale: fr });
    return `du ${from} au ${to}`;
  } catch {
    return "";
  }
}

export interface Fiche2CardProps {
  state: Fiche2State;
  sitId: string;
  ownerFirstName: string;
  startDate: string | null;
  endDate: string | null;
  petNames: string[];
  applicationStatus: string | null;
  applicationCreatedAt?: string | null;
  receiptLine?: string | null;
  closedTitle?: string;
  withdrawn?: boolean;
  hasReviewed?: boolean;
  guideExists?: boolean | null;
  guideHref?: string | null;
  searchHref: string;
  onOpenConversation: () => void;
  onWithdraw?: () => void;
  onAskGuide?: () => void;
  onReview?: () => void;
  onGuideOpened?: () => void;
  today?: Date;
}

const eyebrowCls = "text-[13px] font-bold uppercase tracking-[0.12em]";
const titleCls = "mt-1.5 font-heading text-[23px] md:text-[26px] font-semibold leading-tight";
const lineCls = "mt-2 text-[17px] leading-relaxed text-foreground/85";
const linkCls = "inline-flex min-h-[44px] items-center text-[17px] font-semibold text-primary hover:underline underline-offset-4";

export function Fiche2StatusCard(p: Fiche2CardProps) {
  const today = p.today ?? new Date();
  const owner = p.ownerFirstName;
  const pets = petNamesSentence(p.petNames);
  const range = sitRangeLabel(p.startDate, p.endDate);

  const desktopPrimary = (label: string, onClick: () => void, testid: string) => (
    <Button className="mt-4 hidden md:inline-flex h-12 rounded-full px-8 text-base font-semibold" onClick={onClick} data-testid={testid}>
      {label}
    </Button>
  );

  if (p.state === "waiting") {
    return (
      <section className="mt-4 mb-6 rounded-[18px] border border-border border-l-[5px] border-l-primary bg-card p-5" data-testid="fiche2-card" data-state="waiting">
        <p className={cn(eyebrowCls, "text-primary")}>Votre candidature</p>
        <h2 className={titleCls}>Votre mot est chez {owner}</h2>
        {p.receiptLine && <p className={lineCls} data-testid="application-receipt-line">{p.receiptLine}</p>}
        <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">
          {owner} choisit son gardien parmi les candidatures. Sa réponse arrive dans vos messages et sur ce téléphone.
        </p>
        <OwnerResponsePendingNote sitId={p.sitId} applicationStatus={p.applicationStatus} className="mt-2 text-left" />
        <div className="mt-2 flex flex-col items-start">
          <button type="button" className={linkCls} onClick={p.onOpenConversation} data-testid="fiche2-read-message">
            Relire mon message
          </button>
          {p.onWithdraw && (
            <button type="button" className="inline-flex min-h-[44px] items-center text-[16px] text-muted-foreground hover:underline underline-offset-4" onClick={p.onWithdraw} data-testid="fiche2-withdraw">
              Retirer ma candidature
            </button>
          )}
        </div>
        <PushMomentOffer moment="application_sent" className="mt-2 text-left md:max-w-md" />
      </section>
    );
  }

  if (p.state === "chosen") {
    const until = untilLabel(daysUntil(p.startDate, today));
    return (
      <section className="mt-4 mb-6 rounded-[18px] bg-primary/10 p-5" data-testid="fiche2-card" data-state="chosen">
        <p className={cn(eyebrowCls, "text-primary")}>Garde confirmée{until ? ` · ${until}` : ""}</p>
        <h2 className={titleCls}>{owner} vous a choisi</h2>
        <p className={lineCls}>
          {pets ? `${pets} ${p.petNames.length > 1 ? "vous attendent" : "vous attend"} ${range}.` : range ? `La garde a lieu ${range}.` : "Votre garde est confirmée."}
        </p>
        {desktopPrimary(`Écrire à ${owner}`, p.onOpenConversation, "fiche2-write-owner")}
      </section>
    );
  }

  if (p.state === "in_progress") {
    const d = sitDay(p.startDate, p.endDate, today);
    return (
      <section className="mt-4 mb-6 rounded-[18px] bg-primary/10 p-5" data-testid="fiche2-card" data-state="in_progress">
        <p className={cn(eyebrowCls, "text-primary")}>Garde en cours{d ? ` · jour ${d.day} sur ${d.total}` : ""}</p>
        <h2 className={titleCls}>Bonne garde chez {owner}</h2>
        {p.endDate && <p className={lineCls}>Jusqu'au {day(p.endDate)}.</p>}
        <div className="mt-2 flex flex-col items-start">
          {p.guideExists && p.guideHref ? (
            <Link to={p.guideHref} className={linkCls} onClick={p.onGuideOpened} data-testid="fiche2-open-guide">
              Ouvrir le guide de la maison
            </Link>
          ) : p.guideExists === false && p.onAskGuide ? (
            <button type="button" className={linkCls} onClick={p.onAskGuide} data-testid="fiche2-ask-guide">
              Demander le guide à {owner}
            </button>
          ) : null}
        </div>
        {desktopPrimary(`Écrire à ${owner}`, p.onOpenConversation, "fiche2-write-owner")}
      </section>
    );
  }

  if (p.state === "after") {
    return (
      <section className="mt-4 mb-6 rounded-[18px] border border-border bg-card p-5" data-testid="fiche2-card" data-state="after">
        <p className={cn(eyebrowCls, "text-primary")}>Garde terminée</p>
        <h2 className={titleCls}>{p.hasReviewed ? "Merci pour votre avis" : `Comment s'est passée la garde chez ${owner} ?`}</h2>
        <p className={lineCls}>
          {p.hasReviewed
            ? "Il aide les prochains membres à se choisir."
            : "Votre avis aide les prochains propriétaires et les prochains gardiens à se choisir."}
        </p>
        {!p.hasReviewed && p.onReview && desktopPrimary("Laisser mon avis", p.onReview, "fiche2-review")}
      </section>
    );
  }

  // closed
  const sentOn = p.applicationCreatedAt ? day(p.applicationCreatedAt, false) : "";
  return (
    <section className="mt-4 mb-6 rounded-[18px] bg-muted/60 p-5" data-testid="fiche2-card" data-state="closed">
      <p className={cn(eyebrowCls, "text-muted-foreground")}>{sentOn ? `Votre candidature du ${sentOn}` : "Votre candidature"}</p>
      <h2 className={titleCls}>{p.closedTitle}</h2>
      <p className={lineCls}>
        {p.withdrawn ? "" : "Merci pour votre mot. "}D'autres maisons cherchent un gardien près de chez vous.
      </p>
      <Button asChild className="mt-4 hidden md:inline-flex h-12 rounded-full px-8 text-base font-semibold">
        <Link to={p.searchHref} data-testid="fiche2-similar">Voir les gardes près de chez vous</Link>
      </Button>
    </section>
  );
}

/** Barre fixée du téléphone : le geste de l'état. */
export function Fiche2StickyBar(p: {
  state: Fiche2State;
  ownerFirstName: string;
  applicationCreatedAt?: string | null;
  hasReviewed?: boolean;
  searchHref: string;
  lookPhone: boolean;
  onOpenConversation: () => void;
  onReview?: () => void;
}) {
  const wrap = (children: React.ReactNode) => (
    <>
      <div className="md:hidden h-24" aria-hidden="true" />
      <div
        className="md:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.15)]"
        role="region"
        aria-label="Action sur cette garde"
        data-testid="fiche2-sticky"
        data-state={p.state}
      >
        {children}
      </div>
    </>
  );
  const main = (label: string, onClick: () => void) => (
    <Button className="w-full rounded-full text-base font-bold" size="lg" onClick={onClick} {...(p.lookPhone ? pinceauProps(label) : {})}>
      {label}
    </Button>
  );

  if (p.state === "waiting") {
    const sentOn = p.applicationCreatedAt ? day(p.applicationCreatedAt, false) : "";
    return wrap(
      <div className="flex items-center gap-3">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="inline-flex items-center gap-1.5 text-[16px] font-semibold text-primary">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> Candidature envoyée
          </span>
          {sentOn && <span className="text-[14px] text-muted-foreground">le {sentOn}</span>}
        </span>
        <Button variant="outline" className="h-12 rounded-full border-2 border-primary px-5 text-[16px] font-semibold text-primary" onClick={p.onOpenConversation}>
          Voir mon message
        </Button>
      </div>,
    );
  }
  if (p.state === "chosen" || p.state === "in_progress") return wrap(main(`Écrire à ${p.ownerFirstName}`, p.onOpenConversation));
  if (p.state === "after") return !p.hasReviewed && p.onReview ? wrap(main("Laisser mon avis", p.onReview)) : null;
  return wrap(
    <Button asChild className="w-full rounded-full text-base font-bold" size="lg" {...(p.lookPhone ? pinceauProps("Voir les gardes près de chez vous") : {})}>
      <Link to={p.searchHref}>Voir les gardes près de chez vous</Link>
    </Button>,
  );
}
