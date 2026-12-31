import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { saveOrWarn } from "@/lib/checkedWrite";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { properName } from "@/lib/admin/gestures";
import { parisToday } from "@/lib/admin/draftReadiness";
import { longDay } from "@/lib/admin/listingWithdraw";
import { republishBlockedByDates, republishListingUpdate } from "@/lib/admin/listingRepublish";

interface Props {
  listing: any | null;
  /** Null : décompte non lu. */
  applications: number | null;
  today: string;
  onClose: () => void;
  onDone: () => void;
  onAskDates: (listing: any) => void;
}

/** Lot ANN11 : remettre en ligne une annonce retirée par l'équipe. */
export function RepublishListingDialog({ listing: l, applications, today, onClose, onDone, onAskDates }: Props) {
  const [busy, setBusy] = useState(false);
  if (!l) return null;
  const first = properName(l.owner?.first_name ?? "").split(" ")[0];
  const blocked = republishBlockedByDates(l, today);
  const seen = l.owner?.last_seen_at ? longDay(parisToday(new Date(l.owner.last_seen_at))) : null;

  const submit = async () => {
    setBusy(true);
    const { data, error } = await supabase.from("sits").update(republishListingUpdate() as any)
      .eq("id", l.id).eq("status", "draft").eq("last_unpublished_reason", l.last_unpublished_reason).select("id");
    setBusy(false);
    if (error) { toast.error(`Remise en ligne refusée : ${error.message}`); return; }
    if (!data?.length) { toast.error("L'annonce a changé entre-temps. La liste est rechargée."); onClose(); onDone(); return; }
    const { data: u } = await supabase.auth.getUser();
    if (u?.user?.id) {
      await saveOrWarn(supabase.from("admin_action_logs").insert({ admin_id: u.user.id, action: "restore_listing", target_type: "sit", target_id: l.id } as any),
        "journal-equipe", "Action faite, journal de l'équipe à compléter.");
    }
    toast.success("Annonce remise en ligne");
    onClose(); onDone();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{blocked ? "Dates à revoir" : "Remettre cette annonce en ligne ?"}</DialogTitle>
          <DialogDescription>
            {blocked
              ? "Garde finie ou presque : remise en ligne telle quelle, l'annonce expirerait dans l'heure. Il lui faut de nouvelles dates."
              : "L'annonce redevient visible tout de suite et reçoit à nouveau des candidatures."}
          </DialogDescription>
        </DialogHeader>
        {!blocked && (
          <ul className="space-y-2 text-sm" data-testid="republish-effect">
            <li>Aucun message ne part à <strong>{first || "son propriétaire"}</strong>.{seen ? ` Dernière visite le ${seen} : une candidature risque de rester sans réponse.` : ""}</li>
            {applications !== null && applications > 0 && <li>{applications > 1 ? `Les ${applications} candidatures conservées reprennent` : "La candidature conservée reprend"} {applications > 1 ? "leur" : "sa"} place.</li>}
            <li>Les gardiens déjà alertés ne le sont pas une seconde fois. Ceux inscrits depuis peuvent l'être.</li>
          </ul>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>Annuler</Button>
          {blocked
            ? <Button onClick={() => onAskDates(l)}>Écrire{first ? ` à ${first}` : " au propriétaire"}</Button>
            : <Button onClick={submit} disabled={busy} data-testid="republish-submit">Remettre en ligne</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
