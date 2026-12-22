/** Lot ERR3 : un dossier, ce que la personne a vécu, le geste utile, puis la technique repliée. */
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { MEMBER_PARAM } from "@/lib/admin/memberCard";
import { canRequestFix, fixRequestState, safePrUrl } from "@/lib/admin/errorPresentation";
import { THIRD_PARTY_LABELS, advice, afterVisit, contextLine, errorWhen, errorWho, errorWhoLine, repeatLine, whatHappened, type BoardError, type History } from "@/lib/admin/errorBoard";

interface Props {
  error: BoardError | null;
  history: History;
  busy: boolean;
  onClose: () => void;
  onFix: (rows: BoardError[]) => void;
  onCancelFix: (e: BoardError) => void;
  onResolve: (rows: BoardError[]) => void;
  onReopen: (e: BoardError) => void;
  onRemove: (e: BoardError) => void;
  onBrief: (e: BoardError) => void;
  onWrite: (e: BoardError) => void;
  onChanged: () => void;
}

export const ErrorSheet = (props: Props) => (
  <Sheet open={!!props.error} onOpenChange={(o) => !o && props.onClose()}>
    <SheetContent className="w-full overflow-y-auto px-5 sm:max-w-[600px] sm:px-8" onOpenAutoFocus={(ev) => ev.preventDefault()}>
      {props.error && <Dossier key={props.error.id} {...props} error={props.error} />}
    </SheetContent>
  </Sheet>
);

const Tech = ({ label, value }: { label: string; value: string | null | undefined }) => value ? (
  <div><p className="text-sm font-semibold text-foreground">{label}</p><pre className="mt-1 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted p-3 text-xs">{value}</pre></div>
) : null;

const Dossier = ({ error: e, history, busy, onFix, onCancelFix, onResolve, onReopen, onRemove, onBrief, onWrite, onChanged }: Props & { error: BoardError }) => {
  const [note, setNote] = useState(e.admin_notes ?? "");
  const name = errorWho(e);
  const after = afterVisit(e);
  const repeat = repeatLine(e, history);
  const fix = fixRequestState(e);
  const pr = safePrUrl(e.fix_pr_url);
  const outside = e.context?.filtered === true ? THIRD_PARTY_LABELS[e.context.filter_reason as string] : null;

  const saveNote = async () => {
    const value = note.trim() || null;
    if (value === (e.admin_notes ?? null)) return;
    const { error } = await supabase.from("error_logs").update({ admin_notes: value }).eq("id", e.id);
    if (error) toast.error("Note à enregistrer de nouveau."); else { toast.success("Note enregistrée."); onChanged(); }
  };

  return (
    <div className="space-y-5 pb-6">
      <SheetHeader className="text-left">
        <div className="flex items-center gap-3 pr-10">
          <Avatar className="h-14 w-14 shrink-0"><AvatarImage src={e.member?.avatar_url || undefined} alt="" /><AvatarFallback className="font-heading text-xl">{(name[0] ?? "M").toUpperCase()}</AvatarFallback></Avatar>
          <div className="min-w-0">
            <SheetTitle className="truncate font-heading text-2xl font-bold">{name}</SheetTitle>
            <SheetDescription className="text-[15px]">{errorWhoLine(e) || "Dossier d'erreur"}</SheetDescription>
            {e.member && <Link to={`/admin/users?${MEMBER_PARAM}=${e.member.id}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-primary underline underline-offset-4">Ouvrir sa fiche</Link>}
          </div>
        </div>
      </SheetHeader>

      <section>
        <p className="text-sm text-muted-foreground">{e.audience === "member" || e.audience === "visitor" ? "Ce que la personne a vu" : "Ce qui s'est passé"}, {errorWhen(e)}</p>
        <p className="mt-1.5 text-lg leading-relaxed text-foreground">{[`${whatHappened(e).replace(/\.$/, "")}.`, contextLine(e), after ? `${after.text}.` : null].filter(Boolean).join(" ")}</p>
      </section>
      {repeat && <p className="rounded-2xl bg-warning-soft p-4 text-base leading-snug text-foreground">{repeat}</p>}
      <section className="rounded-2xl bg-muted/60 p-4">
        <h3 className="text-[15px] font-semibold text-foreground">Le bon geste</h3>
        <p className="mt-1 text-base leading-relaxed text-foreground">{advice(e)}</p>
        {pr && <a href={pr} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">Voir la correction préparée</a>}
      </section>

      <div className="space-y-2.5">
        {canRequestFix(e) && e.audience !== "test" && <Button className="min-h-[52px] w-full rounded-full text-[17px]" disabled={busy} onClick={() => onFix([e])}>Confier à Claude</Button>}
        <div className="flex flex-wrap gap-2">
          {e.member && <Button variant="outline" className="min-h-11 flex-1 rounded-full" onClick={() => onWrite(e)}>Écrire à {name}</Button>}
          {!e.resolved_at && fix === "requested" && <Button variant="outline" className="min-h-11 flex-1 rounded-full" disabled={busy} onClick={() => onCancelFix(e)}>Retirer la demande</Button>}
          {e.resolved_at
            ? <Button variant="outline" className="min-h-11 flex-1 rounded-full" disabled={busy} onClick={() => onReopen(e)}>Rouvrir</Button>
            : <Button variant="outline" className="min-h-11 flex-1 rounded-full" disabled={busy} onClick={() => onResolve([e])}>Clore</Button>}
        </div>
      </div>

      <section className="space-y-1.5 border-t border-border pt-4">
        <Label htmlFor="error-note" className="text-base font-semibold">Note pour l'équipe</Label>
        <Textarea id="error-note" value={note} onChange={(ev) => setNote(ev.target.value)} onBlur={() => void saveNote()} className="min-h-[72px] text-base" />
        <p className="text-sm text-muted-foreground">Enregistrée quand vous quittez le champ.</p>
      </section>

      <details className="border-t border-border pt-1">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary">Détail technique</summary>
        <div className="space-y-4 pt-1">
          {outside && <p className="text-sm text-foreground">Origine : {outside}.</p>}
          <Tech label="Message" value={e.message} />
          <Tech label="Page" value={e.url} />
          <Tech label="Trace" value={e.stack} />
          <Tech label="Contexte" value={e.context ? JSON.stringify(e.context, null, 2) : null} />
          <Tech label="Navigateur" value={e.user_agent} />
          <Tech label="Suivi" value={`${e.occurrences} fois, empreinte ${e.fingerprint}`} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="min-h-11 rounded-full" onClick={() => onBrief(e)}>Copier le dossier pour Claude</Button>
            <ConfirmDialog trigger={<Button variant="ghost" className="min-h-11 rounded-full text-destructive">Supprimer</Button>} title="Supprimer ce dossier ?" description="Le dossier et son historique partent pour de bon." confirmLabel="Supprimer" destructive onConfirm={() => onRemove(e)} />
          </div>
        </div>
      </details>
    </div>
  );
};
