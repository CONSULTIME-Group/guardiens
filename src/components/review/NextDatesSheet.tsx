/**
 * Lot FIN1 : feuille « Vos prochaines dates » (maquette v11b, FinDatesTel).
 * Dates, puis « À qui la proposer ? » : d'abord au gardien recommandé
 * (brouillon privé et proposition I2, 5 jours pour répondre) ou aux gardiens
 * à proximité tout de suite (formulaire de publication, annonce reprise).
 */
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackEvent } from "@/lib/analytics";
import { localTodayIso } from "@/lib/localDate";
import { pinceauProps } from "@/lib/lookPreview";
import { describeRetainedText, moderateContent } from "@/lib/moderation";
import {
  NEXT_DATES_ERROR_TEXT,
  createNextDatesDraft,
  nextDatesError,
  nextDatesMessage,
  nextDatesPublishHref,
  type NextDatesChoice,
} from "@/lib/nextDates";
import {
  SIT_PROPOSAL_LIMITS,
  createSitProposal,
  fetchProposalBlockers,
  proposalErrorMessage,
} from "@/lib/sitProposal";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceSitId: string;
  userId: string;
  sitter: { id: string; firstName: string } | null;
  /** Vrai quand l'avis du propriétaire recommande le gardien. */
  canProposeFirst: boolean;
  petsLine?: string;
}

type Sent = { draftId: string };

export default function NextDatesSheet({ open, onOpenChange, sourceSitId, userId, sitter, canProposeFirst, petsLine }: Props) {
  const navigate = useNavigate();
  const first = canProposeFirst && !!sitter;
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [choice, setChoice] = useState<NextDatesChoice>(first ? "first" : "nearby");
  const [message, setMessage] = useState("");
  const [messageTouched, setMessageTouched] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const today = useMemo(() => localTodayIso(), []);

  useEffect(() => {
    if (!open) return;
    setChoice(first ? "first" : "nearby");
    setShowErrors(false);
    setFailure(null);
    void trackEvent("review_next_dates_opened", { metadata: { sit_id: sourceSitId, can_propose_first: first } });
  }, [open, first, sourceSitId]);

  const error = nextDatesError(start, end, today);
  const ready = !error;
  const sitterName = sitter?.firstName || "";

  useEffect(() => {
    if (!messageTouched && ready && sitterName) setMessage(nextDatesMessage(sitterName, start, end));
  }, [messageTouched, ready, sitterName, start, end]);

  const onContinue = async () => {
    if (!ready) {
      setShowErrors(true);
      return;
    }
    setFailure(null);
    if (choice === "nearby" || !sitter) {
      void trackEvent("review_next_dates_publish", { metadata: { sit_id: sourceSitId } });
      onOpenChange(false);
      navigate(nextDatesPublishHref(sourceSitId, start, end));
      return;
    }
    setBusy(true);
    try {
      const body = message.trim();
      if (body) {
        const verdict = await moderateContent("message", body);
        if (verdict.status === "block") {
          setFailure(describeRetainedText("message", verdict));
          return;
        }
      }
      const draftId = await createNextDatesDraft(sourceSitId, userId, start, end);
      const blockers = await fetchProposalBlockers(draftId);
      if (blockers.length) {
        void trackEvent("review_next_dates_draft_incomplete", { metadata: { sit_id: sourceSitId, draft_id: draftId, blockers } });
        onOpenChange(false);
        navigate(`/sits/create?resume=${draftId}`);
        return;
      }
      await createSitProposal(draftId, sitter.id, body);
      void trackEvent("review_next_dates_proposed", {
        metadata: { sit_id: sourceSitId, draft_id: draftId, edited: messageTouched },
      });
      setSent({ draftId });
    } catch (e) {
      setFailure(proposalErrorMessage(e, sitterName));
    } finally {
      setBusy(false);
    }
  };

  const label = choice === "first" && sitter ? `Proposer à ${sitterName}` : "Continuer vers mon annonce";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[92dvh] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:mx-auto md:max-w-xl"
        data-testid="next-dates-sheet"
      >
        {sent ? (
          <div className="space-y-4" data-testid="next-dates-sent">
            <SheetHeader className="pr-10 text-left">
              <SheetTitle className="font-heading text-[24px]">Proposition envoyée à {sitterName}</SheetTitle>
              <SheetDescription className="text-[16px] text-foreground/85">
                {sitterName} a {SIT_PROPOSAL_LIMITS.expiryDays} jours pour répondre. Votre annonce reste privée d'ici là ;
                vous pouvez la publier aux gardiens à proximité quand vous le souhaitez.
              </SheetDescription>
            </SheetHeader>
            <Button asChild variant="outline" className="h-12 w-full rounded-full text-base">
              <Link to={`/sits/create?resume=${sent.draftId}`}>Voir mon annonce</Link>
            </Button>
            <Button variant="ghost" className="h-11 w-full" onClick={() => onOpenChange(false)}>Fermer</Button>
          </div>
        ) : (
          <div className="space-y-5">
            <SheetHeader className="pr-10 text-left">
              <SheetTitle className="font-heading text-[24px]">Vos prochaines dates</SheetTitle>
              <SheetDescription className="text-[15px]">
                La même maison{petsLine ? `, ${petsLine}` : ""} : tout est repris et reste modifiable.
              </SheetDescription>
            </SheetHeader>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1.5">
                <span className="text-[15px] font-semibold">Arrivée</span>
                <Input type="date" min={today} value={start} onChange={(e) => setStart(e.target.value)} className="h-12 text-[16px]" data-testid="next-dates-start" />
              </label>
              <label className="space-y-1.5">
                <span className="text-[15px] font-semibold">Départ</span>
                <Input type="date" min={start || today} value={end} onChange={(e) => setEnd(e.target.value)} className="h-12 text-[16px]" data-testid="next-dates-end" />
              </label>
            </div>
            {showErrors && error && <p className="text-[14px] text-destructive-text" data-testid="next-dates-error">{NEXT_DATES_ERROR_TEXT[error]}</p>}

            {first && sitter && (
              <fieldset className="space-y-3" data-testid="next-dates-choice">
                <legend className="mb-2 text-[16px] font-semibold">À qui la proposer ?</legend>
                {([
                  ["first", `D'abord à ${sitterName}`, `${sitterName} a ${SIT_PROPOSAL_LIMITS.expiryDays} jours pour répondre. Ensuite, vous publiez l'annonce aux gardiens à proximité en une touche.`],
                  ["nearby", "Aux gardiens à proximité, tout de suite", `Publiée maintenant, ${sitterName} la voit aussi.`],
                ] as const).map(([value, title, detail]) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer gap-3 rounded-2xl border bg-card p-4 ${choice === value ? "border-primary border-[1.5px]" : "border-border"}`}
                  >
                    <input type="radio" name="next-dates-choice" value={value} checked={choice === value} onChange={() => setChoice(value)} className="mt-1 h-5 w-5 accent-[hsl(var(--primary))]" />
                    <span className="space-y-0.5">
                      <span className="block text-[16px] font-semibold">{title}</span>
                      <span className="block text-[14px] leading-snug text-muted-foreground">{detail}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            )}

            {first && sitter && choice === "first" && ready && (
              <label className="block space-y-1.5">
                <span className="text-[15px] font-semibold">Votre mot à {sitterName}</span>
                <Textarea
                  value={message}
                  onChange={(e) => { setMessage(e.target.value.slice(0, 1000)); setMessageTouched(true); }}
                  rows={4}
                  className="text-[16px] leading-relaxed"
                  data-testid="next-dates-message"
                />
              </label>
            )}

            {failure && <p className="text-[14px] text-destructive-text" data-testid="next-dates-failure">{failure}</p>}

            {/* Lot FIN1b : bouton fixé au bas de la feuille (sous le pli à 390 px avec le mot). */}
            <div className="sticky bottom-0 -mx-5 -mb-5 border-t border-border bg-background px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3" data-testid="next-dates-footer">
              <Button className="h-[52px] w-full rounded-full text-[16px]" disabled={busy} onClick={onContinue} data-testid="next-dates-continue" {...pinceauProps(label)}>
                {busy ? "Envoi…" : label}
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
