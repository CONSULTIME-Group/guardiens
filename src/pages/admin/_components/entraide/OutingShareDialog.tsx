/** Lot SORT15 : partager une sortie dans un groupe Facebook du coin, texte à relire. */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { outingAdminShareText, outingAdminShareUrl, outingDetail } from "@/lib/admin/outingBoard";
import type { AdminOutingRow } from "@/lib/admin/outingsAdmin";
import { outingDateLabel } from "@/lib/outings";

export const OutingShareDialog = ({ row, onClose, onShared }: { row: AdminOutingRow | null; onClose: () => void; onShared: (row: AdminOutingRow) => void }) => {
  const [text, setText] = useState("");
  const [opened, setOpened] = useState(false);
  useEffect(() => { if (row) { setText(outingAdminShareText(row)); setOpened(false); } }, [row]);

  const share = async (open: boolean) => {
    if (!row) return;
    const url = outingAdminShareUrl(row);
    // La fenêtre s'ouvre dans le clic, avant la copie : un navigateur bloque l'inverse.
    if (open) window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer,width=600,height=600");
    setOpened(true);
    try { await navigator.clipboard.writeText(`${text.trim()}\n${url}`); toast.success("Texte et lien copiés, à coller dans votre publication."); }
    catch { toast.error("Copie impossible : sélectionnez le texte à la main."); }
  };

  return (
    <Dialog open={!!row} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Faire connaître la sortie</DialogTitle>
          <DialogDescription>{row && [row.title, row.city, outingDateLabel(row.starts_at)].filter(Boolean).join(" · ")}</DialogDescription>
        </DialogHeader>
        {row && (
          <>
            <p className="rounded-xl bg-muted px-4 py-3 text-[15px] text-foreground">{outingDetail(row)}.</p>
            <label htmlFor="os-text" className="block text-sm font-semibold text-muted-foreground">Le texte, prêt à relire</label>
            <Textarea id="os-text" rows={6} value={text} onChange={(e) => setText(e.target.value)} className="text-[15px] leading-relaxed" />
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" className="min-h-11 rounded-full" onClick={() => void share(false)}>Copier le texte et le lien</Button>
              <Button className="min-h-11 rounded-full" onClick={() => void share(true)}>Ouvrir Facebook</Button>
            </div>
            {opened && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <p className="text-sm text-muted-foreground">Une fois votre publication en ligne, la sortie passe en attente.</p>
                <Button variant="outline" className="min-h-11 rounded-full" onClick={() => { onShared(row); onClose(); }} data-testid="outing-shared">C'est partagé</Button>
              </div>
            )}
          </>
        )}
        <DialogFooter><Button variant="ghost" className="min-h-11 rounded-full" onClick={onClose}>Fermer</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
