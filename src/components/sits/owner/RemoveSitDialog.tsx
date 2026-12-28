/**
 * Lot SUPPR1 : fenêtre unique « Supprimer l'annonce », depuis la fiche
 * (Gérer cette garde) et depuis Mes annonces. Règles dans src/lib/removeSit.ts.
 * Lot SUPPR2 (25/12/2026) : avec des candidats ouverts, elle demande d'abord
 * si le gardien est choisi. « Oui » confirme la garde au lieu de tout décliner.
 */
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAcceptApplication } from "@/hooks/useAcceptApplication";
import { trackEvent } from "@/lib/analytics";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { logger } from "@/lib/logger";
import type { PlatformCandidate } from "@/lib/platformCandidates";
import ChosenSitterList, { CHOSEN_SITTER_COPY, candidatesCountLine, chosenSitterNotice } from "./ChosenSitterList";
import {
  asksChosenSitter,
  loadOpenCandidates,
  loadSitApplications,
  removalPlan,
  removeSit,
  type RemovalPlan,
} from "@/lib/removeSit";

export const REMOVE_SIT_COPY = {
  title: "Supprimer cette annonce ?",
  delete: "L'annonce disparaît de Guardiens, définitivement.",
  withdraw: (n: number) =>
    `L'annonce disparaît de Guardiens. ${n === 1 ? "La personne qui a candidaté reçoit" : `Les ${n} personnes qui ont candidaté reçoivent`} un message : l'annonce n'est plus d'actualité. Vos échanges restent dans la messagerie.`,
  cancelFirst: "Un gardien est confirmé pour cette garde. Annulez d'abord la garde : il sera prévenu, puis l'annonce sera close.",
  confirmDelete: "Supprimer",
  confirmWithdraw: "Supprimer et prévenir",
  goCancel: "Annuler la garde",
  doneDeleted: "Annonce supprimée",
  doneWithdrawn: "Annonce supprimée, les candidats sont prévenus",
} as const;

interface RemoveSitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sit: { id: string; title: string | null; status: string; start_date?: string | null; end_date?: string | null };
  ownerId: string;
  /** Appelé après suppression ou retrait réussi. */
  onRemoved: () => void;
  /** Garde confirmée avec un candidat, une fois l'accord de garde refermé. */
  onConfirmed: () => void;
  /** Gardien confirmé : ouvre le parcours d'annulation existant. */
  onCancelGarde?: () => void;
}

const RemoveSitDialog = ({ open, onOpenChange, sit, ownerId, onRemoved, onConfirmed, onCancelGarde }: RemoveSitDialogProps) => {
  const { toast } = useToast();
  const [plan, setPlan] = useState<RemovalPlan | null>(null);
  const [candidates, setCandidates] = useState(0);
  const [loading, setLoading] = useState(false);
  const [working, setWorking] = useState(false);
  const [step, setStep] = useState<"ask" | "pick" | "confirm">("confirm");
  const [people, setPeople] = useState<PlatformCandidate[]>([]);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  // Garde confirmée : la fenêtre se ferme, l'accord de garde prend sa place.
  const [confirmed, setConfirmed] = useState(false);
  const { acceptApplication, accordDialog } = useAcceptApplication({
    onAccordClosed: () => { setConfirmed(false); onOpenChange(false); onConfirmed(); },
  });
  const answer = (value: "shown" | "yes" | "no" | "confirmed") =>
    void trackEvent("sit_remove_sitter_question", { source: "remove_dialog", metadata: { sit_id: sit.id, answer: value } });

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setPlan(null);
    setStep("confirm");
    loadSitApplications(sit.id)
      .then(async (apps) => {
        const asks = asksChosenSitter(sit.status, apps);
        const found = asks ? await loadOpenCandidates(apps.open) : [];
        if (cancelled) return;
        setPeople(found);
        setStep(asks ? "ask" : "confirm");
        if (asks) void trackEvent("sit_remove_sitter_question", { source: "remove_dialog", metadata: { sit_id: sit.id, answer: "shown" } });
        setCandidates(apps.open.length);
        setPlan(removalPlan({ status: sit.status, applicationCount: apps.total, hasAccepted: apps.hasAccepted }));
      })
      .catch((e) => {
        logger.warn("[RemoveSitDialog] applications load failed", { error: String(e) });
        if (!cancelled) setPlan(null);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [open, sit.id, sit.status]);

  const confirm = async () => {
    if (working) return;
    setWorking(true);
    try {
      const outcome = await removeSit({ sitId: sit.id, sitTitle: sit.title ?? "", status: sit.status, ownerId });
      if (outcome.kind === "cancel_first") {
        setPlan("cancel_first");
        return;
      }
      toast({ title: outcome.kind === "deleted" ? REMOVE_SIT_COPY.doneDeleted : REMOVE_SIT_COPY.doneWithdrawn });
      onOpenChange(false);
      onRemoved();
    } catch (e) {
      logger.error("[RemoveSitDialog] remove failed", { sitId: sit.id, error: String(e) });
      toast({
        variant: "destructive",
        title: "Suppression impossible",
        description: "La suppression a échoué. Réessayez dans un instant.",
      });
    } finally {
      setWorking(false);
    }
  };

  const pick = async (c: PlatformCandidate) => {
    if (!c.applicationId || confirmingId) return;
    setConfirmingId(c.sitterId);
    const ok = await acceptApplication({ applicationId: c.applicationId, sitId: sit.id, sitterId: c.sitterId, sitterFirstName: c.firstName });
    setConfirmingId(null);
    if (!ok) return;
    answer("confirmed");
    setConfirmed(true);
  };

  const busy = working || !!confirmingId;
  const title = step === "ask" ? CHOSEN_SITTER_COPY.question : step === "pick" ? CHOSEN_SITTER_COPY.pick : REMOVE_SIT_COPY.title;

  const description = loading
    ? null
    : step === "ask"
      ? candidatesCountLine(people.length, formatDateRangeFr(sit.start_date, sit.end_date))
    : step === "pick"
      ? chosenSitterNotice(people.length)
    : plan === "delete"
      ? REMOVE_SIT_COPY.delete
      : plan === "withdraw"
        ? REMOVE_SIT_COPY.withdraw(candidates)
        : plan === "cancel_first"
          ? REMOVE_SIT_COPY.cancelFirst
          : "La suppression est momentanément indisponible. Réessayez dans un instant.";

  return (
    <>
    <AlertDialog open={open && !confirmed} onOpenChange={(o) => { if (!busy && !confirmed) onOpenChange(o); }}>
      <AlertDialogContent className="max-h-[90dvh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Chargement" /> : description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {step === "ask" ? (
          <div className="flex flex-col gap-2">
            <Button className="h-auto min-h-12 w-full whitespace-normal" onClick={() => { answer("yes"); setStep("pick"); }}>{CHOSEN_SITTER_COPY.yes}</Button>
            <Button variant="outline" className="h-auto min-h-12 w-full whitespace-normal" onClick={() => { answer("no"); setStep("confirm"); }}>{CHOSEN_SITTER_COPY.no}</Button>
            <AlertDialogCancel className="mt-0 min-h-12 w-full border-0">Annuler</AlertDialogCancel>
          </div>
        ) : step === "pick" ? (
          <div className="flex flex-col gap-2">
            <ChosenSitterList people={people} confirmingId={confirmingId} onPick={(c) => void pick(c)} />
            <Button variant="ghost" className="min-h-12 w-full" disabled={busy} onClick={() => setStep("ask")}>Retour</Button>
          </div>
        ) : (
        <AlertDialogFooter>
          <AlertDialogCancel disabled={working}>Annuler</AlertDialogCancel>
          {plan === "cancel_first" ? (
            onCancelGarde && (
              <Button onClick={() => { onOpenChange(false); onCancelGarde(); }}>
                {REMOVE_SIT_COPY.goCancel}
              </Button>
            )
          ) : (
            <Button
              variant="destructive"
              disabled={loading || working || plan === null}
              onClick={() => void confirm()}
            >
              {working && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {plan === "withdraw" ? REMOVE_SIT_COPY.confirmWithdraw : REMOVE_SIT_COPY.confirmDelete}
            </Button>
          )}
        </AlertDialogFooter>
        )}
      </AlertDialogContent>
    </AlertDialog>
    {accordDialog}
    </>
  );
};

export default RemoveSitDialog;
