import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { blockMember, fetchShared, leaveLines, type SharedWithMember } from "@/lib/blocking";

interface Props {
  userId: string | null | undefined;
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBlocked?: () => void;
}

/** Lot BLK1 : bloquer, depuis une conversation ou une fiche. Dit ce qui change, et ce que l'on partage encore. */
export default function BlockMemberDialog({ userId, name, open, onOpenChange, onBlocked }: Props) {
  const [shared, setShared] = useState<SharedWithMember | null>(null);
  const [ready, setReady] = useState(false);
  const [leave, setLeave] = useState("leave");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open || !userId) return;
    let live = true;
    setReady(false);
    setLeave("leave");
    fetchShared(userId).then((s) => {
      if (!live) return;
      setShared(s);
      setReady(true);
    });
    return () => { live = false; };
  }, [open, userId]);

  const lines = leaveLines(shared, name);

  const confirm = async () => {
    if (!userId || sending) return;
    setSending(true);
    const result = await blockMember(userId, leave === "leave");
    setSending(false);
    if (!result.ok) {
      toast.error("Le blocage a échoué. Réessayez dans un instant.");
      return;
    }
    toast.success(result.already ? `${name} était déjà dans vos membres bloqués.` : `C'est fait : ${name} est dans vos membres bloqués.`);
    onOpenChange(false);
    onBlocked?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="pr-8 font-heading text-2xl leading-tight">Bloquer {name} ?</DialogTitle>
          <DialogDescription className="text-base leading-relaxed">
            {shared?.sit
              ? `Votre garde${shared.sit.title ? ` « ${shared.sit.title} »` : ""} est acceptée : vos messages restent ouverts jusqu'à sa fin, pour les animaux et la maison. Ensuite, vous ne vous verrez plus sur Guardiens.`
              : "Ses messages s'arrêtent. Vous ne vous verrez plus dans la recherche, les annonces, l'entraide et les sorties. Le blocage reste entre vous et nous."}
          </DialogDescription>
        </DialogHeader>
        {lines.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="font-heading text-lg font-semibold">Vous avez prévu de vous retrouver</p>
            <RadioGroup value={leave} onValueChange={setLeave} className="gap-1">
              <div className="flex items-start gap-3 py-2">
                <RadioGroupItem value="leave" id="block-leave" className="mt-1" />
                <Label htmlFor="block-leave" className="cursor-pointer text-base font-semibold leading-snug">
                  Je préfère l'éviter
                  {lines.map((l) => <span key={l} className="mt-1 block font-normal text-muted-foreground">{l}</span>)}
                </Label>
              </div>
              <div className="flex items-start gap-3 py-2">
                <RadioGroupItem value="stay" id="block-stay" className="mt-1" />
                <Label htmlFor="block-stay" className="cursor-pointer text-base font-semibold leading-snug">
                  Je garde ma place
                  <span className="mt-1 block font-normal text-muted-foreground">{name} garde aussi la sienne, et peut venir ce jour-là.</span>
                </Label>
              </div>
            </RadioGroup>
          </div>
        )}
        <DialogFooter className="gap-2">
          <Button variant="ghost" className="min-h-11" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button variant="destructive" className="min-h-11" disabled={!ready || sending} onClick={confirm}>{sending ? "Un instant…" : `Bloquer ${name}`}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
