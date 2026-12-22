/** Lot MC1 : une ligne par message, ce que la personne vit, un geste. */
import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { useNavigate } from "@/lib/router-compat";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { contactName, contactState, excerpt, followUp, fromLabel, situation, whoLine, type ContactRow } from "@/lib/admin/contactBoard";
import { whenLabel } from "@/lib/admin/memberJourney";
import { MEMBER_PARAM } from "@/lib/admin/memberCard";

export type ContactStatus = "new" | "closed" | "spam";
interface Props {
  title: string;
  hint?: string;
  rows: ContactRow[];
  first?: number;
  onOpen: (r: ContactRow) => void;
  onStatus: (r: ContactRow, status: ContactStatus) => void;
}

export const ContactRows = ({ title, hint, rows, first = 5, onOpen, onStatus }: Props) => {
  const [all, setAll] = useState(false);
  const navigate = useNavigate();
  return (
    <section className="rounded-2xl border border-border bg-card px-4 pb-2 pt-5 sm:px-6">
      <h2 className="font-heading text-xl font-bold text-foreground">{title} · {rows.length}</h2>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      <ul className="mt-3">
        {(all ? rows : rows.slice(0, first)).map((r) => {
          const state = contactState(r);
          const todo = state === "waiting" || state === "unproven";
          const name = contactName(r);
          const now = state === "waiting" ? situation(r).lines[0] : undefined;
          const label = !todo ? "Lire" : r.email_refused && r.member ? "Lui écrire sur le site" : state === "waiting" ? `Répondre à ${name.split(" ")[0]}` : "Répondre";
          return (
            <li key={r.id} data-testid="contact-line" className="grid gap-3 border-t border-border py-4 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1.7fr)_240px] md:items-center md:gap-6">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar className="h-11 w-11 shrink-0"><AvatarImage src={r.member?.avatar_url || undefined} alt="" /><AvatarFallback className="font-heading">{(name[0] ?? "M").toUpperCase()}</AvatarFallback></Avatar>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{name}</p>
                  <p className="text-sm text-muted-foreground">{whoLine(r)}</p>
                </div>
              </div>
              <div className="min-w-0">
                <p className="break-words leading-snug text-foreground">« {excerpt(r)} »</p>
                <p className="mt-1 text-sm text-muted-foreground">Écrit depuis {fromLabel(r)}, {whenLabel(r.created_at)}{followUp(r) ? `. ${followUp(r)}` : ""}</p>
                {now && <p className="mt-2 rounded-xl bg-warning-soft px-3 py-2 text-[15px] leading-snug text-foreground">{now}</p>}
              </div>
              <div className="flex items-center gap-1.5 md:justify-end">
                <Button variant={state === "waiting" ? "default" : "outline"} className="min-h-11 min-w-0 flex-1 rounded-full md:flex-none" onClick={() => onOpen(r)}><span className="truncate">{label}</span></Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0" aria-label={`Autres gestes pour ${name}`}><MoreHorizontal className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    {todo && <DropdownMenuItem onSelect={() => onStatus(r, "closed")}>Déjà réglé</DropdownMenuItem>}
                    {state !== "spam" && <DropdownMenuItem onSelect={() => onStatus(r, "spam")}>Classer en démarchage</DropdownMenuItem>}
                    {!todo && <DropdownMenuItem onSelect={() => onStatus(r, "new")}>Remettre à répondre</DropdownMenuItem>}
                    {r.member && <DropdownMenuItem onSelect={() => navigate(`/admin/users?${MEMBER_PARAM}=${r.member!.id}`)}>Ouvrir sa fiche</DropdownMenuItem>}
                  </DropdownMenuContent>
                </DropdownMenu>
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
