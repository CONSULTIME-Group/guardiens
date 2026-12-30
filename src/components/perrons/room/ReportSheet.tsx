/** Lot PER3 : signaler un message ou une personne du groupe, et bloquer dans la foulée. */
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { reportMessage, reportPerson } from "@/lib/perronRoomData";

export interface ReportTarget { person: string; name: string; message?: { id: string; body: string } }
const REASONS = [
  { value: "harassment", label: "Des propos blessants, ou une insistance qui me gêne" },
  { value: "scam", label: "Une demande d'argent" },
  { value: "fake", label: "Un faux profil" },
  { value: "inappropriate", label: "Un contenu déplacé" },
  { value: "other", label: "Autre chose" },
];

export default function ReportSheet({ target, reporter, onClose, onBlock }: { target: ReportTarget | null; reporter: string; onClose: () => void; onBlock: (t: ReportTarget) => void }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [block, setBlock] = useState(true);
  const [busy, setBusy] = useState(false);
  const close = () => { setReason(""); setDetails(""); setBlock(true); onClose(); };

  const send = async () => {
    if (!target || !reason || busy) return;
    setBusy(true);
    const ok = target.message ? await reportMessage(reporter, target.message.id, reason, details) : await reportPerson(reporter, target.person, reason, details);
    setBusy(false);
    if (!ok) { toast.error("Le signalement n'est pas parti. Réessayez dans un instant."); return; }
    toast.success("Merci, votre signalement est entre nos mains.");
    const t = target;
    close();
    if (block) onBlock(t);
  };

  return (
    <Dialog open={!!target} onOpenChange={(o) => { if (!o) close(); }}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="pr-8 font-heading text-2xl leading-tight">Que s'est-il passé avec {target?.name} ?</DialogTitle>
          <DialogDescription className="text-base leading-relaxed">{target?.message ? <>Le message : « {target.message.body.length > 140 ? `${target.message.body.slice(0, 140)}…` : target.message.body} »</> : "Votre signalement reste entre vous et nous."}</DialogDescription>
        </DialogHeader>
        <RadioGroup value={reason} onValueChange={setReason} className="gap-0" aria-label="Le motif">
          {REASONS.map((r) => (
            <div key={r.value} className="flex items-start gap-3 py-2.5">
              <RadioGroupItem value={r.value} id={`room-report-${r.value}`} className="mt-0.5" />
              <Label htmlFor={`room-report-${r.value}`} className="cursor-pointer text-[17px] font-medium leading-snug">{r.label}</Label>
            </div>
          ))}
        </RadioGroup>
        <Textarea aria-label="Quelques mots" placeholder="Quelques mots, si vous voulez" rows={3} maxLength={300} value={details} onChange={(e) => setDetails(e.target.value)} className="text-base" />
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[17px]"><input type="checkbox" checked={block} onChange={(e) => setBlock(e.target.checked)} className="h-5 w-5 accent-primary" />Bloquer {target?.name} aussi</label>
        <DialogFooter className="gap-2">
          <Button variant="ghost" className="min-h-11" onClick={close}>Annuler</Button>
          <Button className="min-h-11" disabled={!reason || busy} onClick={() => void send()}>{busy ? "Envoi…" : "Envoyer"}</Button>
        </DialogFooter>
        <p className="text-[15px] leading-relaxed text-muted-foreground">Elisa et Jérémie lisent chaque signalement. {target?.name} ne sait pas qui l'a envoyé. En danger immédiat, appelez le 17 ou le 112.</p>
      </DialogContent>
    </Dialog>
  );
}
