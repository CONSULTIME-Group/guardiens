/** Lot ERR3 : une ligne par erreur, la personne d'abord, un geste. */
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { canRequestFix } from "@/lib/admin/errorPresentation";
import { afterVisit, contextLine, errorWhen, errorWho, errorWhoLine, repeatLine, whatHappened, type BoardError, type History } from "@/lib/admin/errorBoard";

interface Props {
  title: string;
  hint?: string;
  rows: BoardError[];
  history: History;
  first?: number;
  /** Bouton « Confier à Claude » sur la ligne (onglet À regarder). */
  offerFix?: boolean;
  busy: boolean;
  onOpen: (e: BoardError) => void;
  onFix: (rows: BoardError[]) => void;
}

export const ErrorRows = ({ title, hint, rows, history, first = 6, offerFix, busy, onOpen, onFix }: Props) => {
  const [all, setAll] = useState(false);
  return (
    <section className="rounded-2xl border border-border bg-card px-4 pb-2 pt-5 sm:px-6">
      <h2 className="font-heading text-xl font-bold text-foreground">{title}</h2>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      <ul className="mt-3">
        {(all ? rows : rows.slice(0, first)).map((e) => {
          const name = errorWho(e);
          const line = errorWhoLine(e);
          const after = e.resolved_at ? null : afterVisit(e);
          const more = [contextLine(e), repeatLine(e, history)].filter(Boolean).join(" ");
          return (
            <li key={e.id} data-testid="error-line" className="grid gap-3 border-t border-border py-4 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1.7fr)_auto] md:items-center md:gap-6">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar className="h-11 w-11 shrink-0"><AvatarImage src={e.member?.avatar_url || undefined} alt="" /><AvatarFallback className="font-heading">{(name[0] ?? "M").toUpperCase()}</AvatarFallback></Avatar>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{name}</p>
                  {line && <p className="text-sm text-muted-foreground">{line}</p>}
                  <p className="text-sm text-muted-foreground">{errorWhen(e)}</p>
                </div>
              </div>
              <div className="min-w-0">
                <p className="break-words text-[17px] font-medium leading-snug text-foreground">{whatHappened(e)}</p>
                {more && <p className="mt-1 text-sm text-muted-foreground">{more}</p>}
                {after && <p className={`mt-2 inline-block rounded-xl px-3 py-1.5 text-[15px] font-medium text-foreground ${after.calm ? "bg-primary/10" : "bg-warning-soft"}`}>{after.text}</p>}
                {e.resolved_at && e.admin_notes && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{e.admin_notes}</p>}
              </div>
              <div className="flex items-center gap-2 md:justify-end">
                {offerFix && canRequestFix(e) && <Button className="min-h-11 min-w-0 flex-1 rounded-full md:flex-none" disabled={busy} onClick={() => onFix([e])}>Confier à Claude</Button>}
                <Button variant="outline" className={`min-h-11 rounded-full ${offerFix ? "" : "flex-1 md:flex-none"}`} aria-label={`Voir le dossier : ${name}, ${whatHappened(e)}`} onClick={() => onOpen(e)}>Voir</Button>
              </div>
            </li>
          );
        })}
      </ul>
      {rows.length > first && (
        <button type="button" aria-expanded={all} className="min-h-11 text-sm font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setAll((v) => !v)}>
          {all ? "Replier la liste" : `Voir les ${rows.length}`}
        </button>
      )}
    </section>
  );
};
