import { useState } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { QUESTIONS_COPY } from "@/lib/communityQuestions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/**
 * Lot QDC1 (08/12/2026) : « Signaler » une question ou une réponse.
 * report_community_item compte un signalement par membre ; au troisième,
 * le déclencheur existant masque le contenu (is_hidden) en attendant l'équipe.
 * Rien à signaler sur son propre contenu : le bouton ne s'affiche pas.
 */
const ReportButton = ({ itemType, itemId, authorId }: {
  itemType: "question" | "answer";
  itemId: string;
  authorId: string;
}) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user || user.id === authorId) return null;

  const send = async () => {
    setBusy(true);
    const { data, error } = await (supabase.rpc as any)("report_community_item", {
      p_type: itemType,
      p_id: itemId,
      p_reason: reason.trim() || null,
    });
    setBusy(false);
    if (error) {
      toast.error("Envoi interrompu. Réessayez dans un instant.");
      return;
    }
    const already = Boolean((data as { already?: boolean } | null)?.already);
    trackEvent("community_report", { metadata: { item_type: itemType, item_id: itemId, already } });
    toast.success(already ? QUESTIONS_COPY.reportAlready : QUESTIONS_COPY.reportDone);
    setOpen(false);
    setReason("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-1.5 px-1 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        data-testid={`report-${itemType}`}
      >
        <Flag aria-hidden="true" className="h-4 w-4" />
        {QUESTIONS_COPY.report}
      </button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{QUESTIONS_COPY.reportTitle}</AlertDialogTitle>
            <AlertDialogDescription>{QUESTIONS_COPY.reportText}</AlertDialogDescription>
          </AlertDialogHeader>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            {QUESTIONS_COPY.reportReasonLabel}
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} rows={3} />
          </label>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Annuler</AlertDialogCancel>
            <Button onClick={send} disabled={busy} data-testid="report-confirm">{QUESTIONS_COPY.reportConfirm}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ReportButton;
