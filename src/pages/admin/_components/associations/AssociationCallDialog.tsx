/**
 * Lot ASSO-5c : prévenir les volontaires d'une association. Le nombre de personnes vient de la base ;
 * on s'envoie l'email avant de l'envoyer, et l'envoi se confirme avec ce nombre.
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { mainNeed } from "@/lib/associationRhythm";
import type { PublicAssociation } from "@/components/associations/types";

export type CalledAssociation = { id: string; name: string } & Pick<PublicAssociation, "needs_details">;
type Answer = { count?: number; sent?: number; failed?: number; left?: number; to?: string };

const people = (n: number) => (n > 1 ? `${n} personnes` : `${n} personne`);

export const AssociationCallDialog = ({ association, onClose }: { association: CalledAssociation; onClose: () => void }) => {
  const [count, setCount] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [title, setTitle] = useState(`${association.name} cherche de l'aide près de chez vous`.slice(0, 90));
  const [message, setMessage] = useState(mainNeed(association)?.summary ?? "");
  const [tested, setTested] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const draft = `${title}\n${message}`;

  const call = async (body: Record<string, unknown>): Promise<Answer | null> => {
    const { data, error } = await supabase.functions.invoke("send-association-call", { body: { association_id: association.id, ...body } });
    return error ? null : (data as Answer);
  };

  useEffect(() => {
    let left = false;
    void call({ mode: "count" }).then((r) => {
      if (left) return;
      setCount(r?.count ?? null);
      setFailed(r?.count === undefined);
    });
    return () => { left = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [association.id]);

  const test = async () => {
    setBusy(true);
    const r = await call({ mode: "test", title, message });
    setBusy(false);
    if (!r?.sent) return void toast.error("L'email de test n'est pas parti");
    setTested(draft);
    toast.success(`Email de test envoyé à ${r.to}`);
  };

  const send = async () => {
    setBusy(true);
    const r = await call({ mode: "send", title, message, expected_count: count });
    setBusy(false);
    if (!r) return void toast.error("L'envoi s'est arrêté. Fermez cette fenêtre et rouvrez-la : le nombre de personnes à prévenir sera à jour.");
    const rest = (r.failed ?? 0) + (r.left ?? 0);
    toast.success(`${people(r.sent ?? 0)} : email envoyé${rest ? `, ${rest} à reprendre` : ""}`);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Prévenir les volontaires, {association.name}</DialogTitle>
          <DialogDescription>
            {failed ? "Le nombre de personnes n'a pas pu être lu."
              : count === null ? "Lecture des personnes à prévenir…"
              : count === 0 ? "Personne à prévenir pour l'instant : il faut avoir coché la case email, dans ses départements et pour cette cause, et n'avoir rien reçu depuis 30 jours."
              : `${people(count)} à prévenir.`}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="call-title">Objet et titre</Label>
            <Input id="call-title" value={title} maxLength={90} onChange={(e) => setTitle(e.target.value)} className="mt-2 min-h-11" />
          </div>
          <div>
            <Label htmlFor="call-message">Message</Label>
            <Textarea id="call-message" value={message} maxLength={1200} rows={5} onChange={(e) => setMessage(e.target.value)} className="mt-2" />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" disabled={busy || !title.trim() || !message.trim()} onClick={test}>M'envoyer un test</Button>
            <Button type="button" disabled={busy || !count || tested !== draft} onClick={send}>{count ? `Envoyer à ${people(count)}` : "Envoyer"}</Button>
          </div>
          <p className="text-sm text-muted-foreground">L'envoi s'ouvre après un test de ce texte.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
