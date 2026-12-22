/**
 * Lot UTI1 : « À aider ». Chaque ligne dit ce qui bloque et propose un geste ;
 * une fois le geste fait, la personne passe en attente et revient seule.
 */
import { useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { HELP_GROUPS, helpLine, memberName, ROLE_WORDS, seenLabel, type HelpLine, type MemberAction, type MemberFacts } from "@/lib/admin/memberJourney";
import { properName } from "@/lib/admin/gestures";

interface Props {
  rows: MemberFacts[];
  onAction: (f: MemberFacts, a: MemberAction) => void;
  onOpen: (id: string) => void;
  onSetAside: (f: MemberFacts) => void;
  /** Lot MC1 : une mise de côté se reprend. */
  onBack: (f: MemberFacts) => void;
}
const FIRST = 5;

const Portrait = ({ f }: { f: MemberFacts }) => (
  <Avatar className="h-11 w-11 shrink-0"><AvatarImage src={f.avatar_url || undefined} alt="" /><AvatarFallback className="font-heading">{(f.first_name || "M")[0].toUpperCase()}</AvatarFallback></Avatar>
);

export const MembersBoard = ({ rows, onAction, onOpen, onSetAside, onBack }: Props) => {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const lines = rows.map((f) => ({ f, l: helpLine(f) })).filter((x): x is { f: MemberFacts; l: HelpLine } => !!x.l);
  const waiting = lines.filter((x) => x.l.waiting);

  // Bouton peint réservé à qui attend une réponse de l'équipe ; les autres gestes restent calmes.
  const line = ({ f, l }: { f: MemberFacts; l: HelpLine }, rest = false): ReactNode => (
    <li key={f.id} className="grid gap-3 border-t border-border py-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.5fr)_240px] md:items-center md:gap-6" data-testid="help-line">
      <div className="flex min-w-0 items-center gap-3">
        <Portrait f={f} />
        <div className="min-w-0">
          <button type="button" className="block max-w-full truncate text-left font-semibold text-foreground underline-offset-4 hover:underline" aria-label={`Ouvrir la fiche de ${memberName(f)}`} onClick={() => onOpen(f.id)}>{memberName(f)}</button>
          <p className="truncate text-sm text-muted-foreground">
            {l.group === "confirm" || !f.city ? `${f.email ?? ""} · ${ROLE_WORDS[f.role ?? ""] ?? "Membre"}` : `${properName(f.city)} · ${ROLE_WORDS[f.role ?? ""] ?? "Membre"} · visite ${seenLabel(f.last_seen_at).toLowerCase()}`}
          </p>
        </div>
      </div>
      <div className="min-w-0">
        <p className="leading-snug text-foreground">{l.title}</p>
        <p className="text-sm text-muted-foreground">{l.detail}{rest && l.returnLabel ? `. ${l.returnLabel}` : ""}</p>
      </div>
      <div className="flex items-center gap-1.5 md:justify-end">
        <Button variant={!rest && l.action.kind === "read_reply" ? "default" : "outline"} className="min-h-11 flex-1 rounded-full md:flex-none" onClick={() => onAction(f, l.action)}>{l.action.label}</Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0" aria-label={`Autres gestes pour ${memberName(f)}`}><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            {/* Après la fermeture du menu : ouverte pendant, la feuille ajoute son entrée « Retour » avant la nouvelle adresse, et le routeur la referme. */}
            <DropdownMenuItem onSelect={() => { setTimeout(() => onOpen(f.id), 0); }}>Ouvrir sa fiche</DropdownMenuItem>
            {l.action.kind === "open_twin" && <DropdownMenuItem onSelect={() => onAction(f, { kind: "resend", label: "Renvoyer l'email" })}>Renvoyer l'email de confirmation</DropdownMenuItem>}
            {!rest && <DropdownMenuItem onSelect={() => onSetAside(f)}>Mettre de côté 60 jours</DropdownMenuItem>}
            {rest && <DropdownMenuItem onSelect={() => onBack(f)}>Remettre dans la liste</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );

  const card = (key: string, title: string, hint: string, items: typeof lines, rest = false) => {
    const shown = open[key] ? items : items.slice(0, FIRST);
    return (
      <section key={key} className="rounded-2xl border border-border bg-card px-5 pb-2 pt-5 sm:px-6" data-testid={`help-${key}`}>
        <h2 className="font-heading text-xl font-bold text-foreground">{title} · {items.length}</h2>
        <p className="mb-3 mt-1 text-sm text-muted-foreground">{hint}</p>
        <ul>{shown.map((x) => line(x, rest))}</ul>
        {items.length > FIRST && (
          <button type="button" aria-expanded={!!open[key]} className="min-h-11 text-sm font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setOpen((o) => ({ ...o, [key]: !o[key] }))}>
            {open[key] ? "Replier la liste" : `Voir les ${items.length}`}
          </button>
        )}
      </section>
    );
  };

  const todo = HELP_GROUPS.map((g) => ({ g, items: lines.filter((x) => x.l.group === g.key && !x.l.waiting).sort((a, b) => Number(!!b.f.replied_conversation) - Number(!!a.f.replied_conversation)) })).filter((x) => x.items.length > 0);
  return (
    <div className="space-y-5" data-testid="members-board">
      {todo.length === 0 && <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">Tout est fait. Une personne remonte ici dès qu'un geste de votre part peut l'aider.</p>}
      {todo.map(({ g, items }) => card(g.key, g.title, g.hint, items))}
      {waiting.length > 0 && card("waiting", "En attente", "Votre geste est fait. Chaque personne remonte seule à la date prévue, ou dès qu'elle vous répond.", waiting, true)}
    </div>
  );
};
