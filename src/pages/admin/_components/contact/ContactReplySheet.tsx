/** Lot MC1 : lire un message, savoir ce que la personne vit, répondre. */
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { dayMonth } from "@/lib/admin/gestures";
import { whenLabel } from "@/lib/admin/memberJourney";
import { MEMBER_PARAM } from "@/lib/admin/memberCard";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { logAdminMessageFailure } from "@/lib/admin/adminMessageFailure";
import { contactName, contactState, followUp, fromLabel, greetingName, replyDraft, replySubject, sendOutcome, situation, whoLine, type ContactRow } from "@/lib/admin/contactBoard";
import { REPLY_SIGNATURE, replyText, writtenByMember } from "../../../../../supabase/functions/_shared/contact-reply";
import type { ContactStatus } from "./ContactRows";

interface Props {
  row: ContactRow | null;
  onClose: () => void;
  onStatus: (r: ContactRow, status: ContactStatus) => Promise<void> | void;
  onChanged: () => void;
}

export const ContactReplySheet = ({ row, onClose, onStatus, onChanged }: Props) => (
  <Sheet open={!!row} onOpenChange={(o) => !o && onClose()}>
    {/* Lire d'abord : aucun champ actif à l'ouverture, le clavier du téléphone reste fermé. */}
    <SheetContent className="w-full overflow-y-auto px-5 sm:max-w-[600px] sm:px-8" onOpenAutoFocus={(e) => e.preventDefault()}>
      {row && <Reply key={row.id} row={row} onClose={onClose} onStatus={onStatus} onChanged={onChanged} />}
    </SheetContent>
  </Sheet>
);

const Reply = ({ row, onClose, onStatus, onChanged }: Props & { row: ContactRow }) => {
  const [hello, setHello] = useState(() => greetingName(row));
  const state = contactState(row);
  const [body, setBody] = useState(() => (state === "waiting" || state === "unproven" ? replyDraft(row) : ""));
  const [note, setNote] = useState(row.admin_notes ?? "");
  const [refused, setRefused] = useState(row.email_refused);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [requestId] = useState(() => crypto.randomUUID());
  const name = contactName(row);
  const first = name.split(" ")[0];
  const now = situation(row);
  const written = writtenByMember(row.message);
  const extra = row.message.slice(written.length).trim();
  const onSite = refused && !!row.member;
  const blocked = refused && !row.member;
  useEffect(() => { setPreview(null); }, [body, hello]);

  const templateData = { firstName: hello.trim(), originalMessage: written, originalDate: dayMonth(row.created_at), replyBody: body.trim(), subject: replySubject(row) };

  /** « Répondu » s'écrit seulement après un envoi accepté. */
  const markReplied = async (channel: "email" | "message") => {
    const log = `[Réponse envoyée le ${new Date().toLocaleString("fr-FR")}]\n${body.trim()}`;
    const { error } = await supabase.from("contact_messages")
      .update({ status: "replied", admin_notes: note.trim() ? `${note.trim()}\n\n${log}` : log, resolved_at: new Date().toISOString() })
      .eq("id", row.id);
    if (error) toast.warning("Réponse partie. La ligne reste à classer : « Déjà réglé ».");
    else await logAdminAction({ action: "contact_message_replied", targetType: "contact_message", targetId: row.id, metadata: { channel } });
    onChanged();
    onClose();
  };

  const send = async () => {
    if (!body.trim() || busy || blocked) return;
    setBusy(true);
    try {
      if (onSite) {
        const content = replyText(hello, body);
        const { error } = await supabase.rpc("admin_send_message_to_user", { p_target_user_id: row.member!.id, p_content: content });
        if (error) {
          await logAdminMessageFailure(row.member!.id, content, error.message);
          toast.error("Le message est resté ici. Réessayez dans un instant.");
          return;
        }
        toast.success(`Message envoyé à ${name} sur Guardiens.`);
        await markReplied("message");
        return;
      }
      const { data, error } = await supabase.functions.invoke("send-transactional-email", {
        body: { templateName: "contact-reply", recipientEmail: row.email, idempotencyKey: `contact-reply-${row.id}-${requestId}`, templateData },
      });
      const out = error ? sendOutcome(null) : sendOutcome(data);
      if (out.sent) {
        toast.success(`Email envoyé à ${name}.`);
        await markReplied("email");
        return;
      }
      if (out.refused) setRefused(true);
      toast.error(out.refused && row.member ? `${out.reason} Votre texte est prêt à partir sur Guardiens.` : out.reason);
    } finally {
      setBusy(false);
    }
  };

  const showPreview = async () => {
    if (preview) return setPreview(null);
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("admin-preview-email", { body: { templateName: "contact-reply", templateData } });
    setBusy(false);
    if (error || !data?.html) toast.error("Aperçu indisponible pour le moment."); else setPreview(String(data.html));
  };

  const saveNote = async () => {
    const value = note.trim() || null;
    if (value === (row.admin_notes ?? null)) return;
    const { error } = await supabase.from("contact_messages").update({ admin_notes: value }).eq("id", row.id);
    if (error) toast.error("Note à enregistrer de nouveau."); else { toast.success("Note enregistrée."); onChanged(); }
  };

  const classify = async (status: ContactStatus) => { await onStatus(row, status); onClose(); };

  return (
    <div className="space-y-5 pb-6">
      <SheetHeader className="text-left">
        <div className="flex items-center gap-3 pr-10">
          <Avatar className="h-14 w-14 shrink-0"><AvatarImage src={row.member?.avatar_url || undefined} alt="" /><AvatarFallback className="font-heading text-xl">{(name[0] ?? "M").toUpperCase()}</AvatarFallback></Avatar>
          <div className="min-w-0">
            <SheetTitle className="truncate font-heading text-2xl font-bold">{name}</SheetTitle>
            <SheetDescription className="text-[15px]">{whoLine(row)}</SheetDescription>
            <p className="break-all text-sm text-muted-foreground">{row.email}</p>
            {row.member && <Link to={`/admin/users?${MEMBER_PARAM}=${row.member.id}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-primary underline underline-offset-4">Ouvrir sa fiche</Link>}
          </div>
        </div>
      </SheetHeader>

      <section>
        <p className="mb-1.5 text-sm text-muted-foreground">Son message, {whenLabel(row.created_at)}, depuis {fromLabel(row)}{row.source === "contact" && row.subject ? `. Sujet : ${row.subject}` : ""}</p>
        <div className="whitespace-pre-wrap break-words rounded-2xl bg-muted/60 p-4 text-[17px] leading-relaxed text-foreground">{written}</div>
        {extra && (
          <details className="mt-2 text-sm text-muted-foreground"><summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary">Ses derniers échanges avec Alma</summary><p className="whitespace-pre-wrap break-words">{extra}</p></details>
        )}
      </section>

      {now.lines.length > 0 && (
        <section className="rounded-2xl bg-warning-soft p-4" data-testid="contact-situation">
          <h3 className="text-sm font-semibold text-foreground">En ce moment pour {first}</h3>
          {now.lines.map((l) => <p key={l} className="mt-1.5 text-base leading-snug text-foreground">{l}</p>)}
          {now.sitId && <Link to={`/sits/${now.sitId}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-primary underline underline-offset-4">Voir l'annonce</Link>}
        </section>
      )}

      {followUp(row) && <p className="text-[15px] text-muted-foreground">{followUp(row)}.</p>}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Label htmlFor="contact-hello" className="shrink-0 text-base font-semibold">Bonjour</Label>
          <Input id="contact-hello" value={hello} maxLength={60} onChange={(e) => setHello(e.target.value)} className="h-11 max-w-[240px] text-base" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-reply" className="text-base font-semibold">Votre réponse</Label>
          <Textarea id="contact-reply" value={body} maxLength={5000} onChange={(e) => setBody(e.target.value)} className="min-h-[340px] text-base sm:min-h-[260px] leading-relaxed" placeholder="Une ligne vide sépare deux paragraphes." />
          <p className="text-sm text-muted-foreground">Signé « {REPLY_SIGNATURE} ». {onSite ? "Son adresse refuse nos emails : le message part dans sa messagerie Guardiens." : blocked ? "Son adresse refuse nos emails, et aucun compte n'y est rattaché." : "Envoyé par email."}</p>
        </div>
        {preview && <iframe title="Aperçu de l'email" srcDoc={preview} sandbox="" className="h-[60vh] w-full rounded-2xl border border-border bg-background" />}
        <Button className="min-h-[52px] w-full rounded-full text-[17px]" onClick={() => void send()} disabled={!body.trim() || busy || blocked}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{onSite ? `Écrire à ${first} sur Guardiens` : `Envoyer à ${first}`}
        </Button>
        <div className="flex flex-wrap gap-2">
          {!refused && <Button variant="outline" className="min-h-11 flex-1 rounded-full" onClick={() => void showPreview()} disabled={!body.trim() || busy}>{preview ? "Fermer l'aperçu" : "Voir l'email"}</Button>}
          {(state === "waiting" || state === "unproven") && <Button variant="outline" className="min-h-11 flex-1 rounded-full" onClick={() => void classify("closed")} disabled={busy}>Déjà réglé</Button>}
          {state !== "spam"
            ? <Button variant="outline" className="min-h-11 flex-1 rounded-full" onClick={() => void classify("spam")} disabled={busy}>Démarchage</Button>
            : <Button variant="outline" className="min-h-11 flex-1 rounded-full" onClick={() => void classify("new")} disabled={busy}>Remettre à répondre</Button>}
        </div>
      </section>

      <section className="space-y-1.5 border-t border-border pt-4">
        <Label htmlFor="contact-note" className="text-base font-semibold">Note pour l'équipe</Label>
        <Textarea id="contact-note" value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => void saveNote()} className="min-h-[72px] text-base" />
        <p className="text-sm text-muted-foreground">Enregistrée quand vous quittez le champ. Elle reste entre nous.</p>
      </section>
    </div>
  );
};
