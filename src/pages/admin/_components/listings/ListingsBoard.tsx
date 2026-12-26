/**
 * Lot ANN8 : annonces en ligne rangées en trois groupes (listingBoard.ts).
 * Même contenu sur ordinateur et téléphone ; les gestes sont portés par la page.
 */
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { boardActionLabel, datesLabel, type BoardLine, type ChipTone } from "@/lib/admin/listingBoard";
import { ownerAbsentDays } from "@/lib/admin/ownerAbsence";
import type { MailProblem } from "@/lib/admin/memberMail";
import { MailProblemBadge } from "@/components/admin/MemberMailNotice";

export interface BoardRow {
  listing: any;
  line: BoardLine;
  city: string;
  ownerFirst: string;
  views: number | null;
  /** Lot ANN10 : adresse coupée ou email refusé. */
  mail?: MailProblem | null;
}

interface Props {
  rows: BoardRow[];
  isMobile: boolean;
  renderCover: (listing: any) => ReactNode;
  renderMenu: (listing: any) => ReactNode;
  onAction: (row: BoardRow) => void;
  onOpenCandidates: (listing: any) => void;
  onGroupBroadcast?: () => void;
  groupBroadcastCount: number;
}

/** Sur téléphone, les premières lignes seulement : la suite se déplie. */
export const MOBILE_FIRST = 7;

const CHIP: Record<ChipTone, string> = {
  urgent: "bg-destructive/10 text-destructive",
  soon: "bg-secondary/15 text-foreground",
  calm: "bg-muted text-foreground",
};

export const BoardChip = ({ tone, children }: { tone: ChipTone; children: ReactNode }) => (
  <span className={`inline-block rounded-xl px-2.5 py-0.5 text-[13px] font-semibold ${CHIP[tone]}`} data-testid="board-chip">{children}</span>
);

export const ListingsBoard = ({ rows, isMobile, renderCover, renderMenu, onAction, onOpenCandidates, onGroupBroadcast, groupBroadcastCount }: Props) => {
  const [all, setAll] = useState(false);
  const todo = rows.filter((r) => r.line.group === "todo");
  const shown = isMobile && !all ? todo.slice(0, MOBILE_FIRST) : todo;
  const rest = todo.length - shown.length;

  const detail = (r: BoardRow) => {
    const text = `${r.line.detail}${r.views !== null && !isMobile ? ` · ${r.views} vue${r.views > 1 ? "s" : ""}` : ""}`;
    return /candidat|discussion/i.test(r.line.detail) && !/^Aucune candidature/.test(r.line.detail) ? (
      <button type="button" className="min-h-11 text-left text-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground sm:min-h-0" onClick={() => onOpenCandidates(r.listing)}>{text}</button>
    ) : <p className="text-sm text-muted-foreground">{text}</p>;
  };
  const action = (r: BoardRow, wide = false) => r.line.action && (
    <Button variant={r.line.strong ? "default" : "outline"} className={`min-h-11 rounded-full ${wide ? "flex-1 whitespace-normal" : "whitespace-nowrap"}`} onClick={() => onAction(r)} data-testid="board-action" data-action={r.line.action}>
      {boardActionLabel(r.line, r.ownerFirst)}
    </Button>
  );
  const owner = (r: BoardRow) => {
    const away = ownerAbsentDays(r.listing.owner?.last_seen_at);
    return `${r.ownerFirst || "Propriétaire"}${away ? `, dernière visite il y a ${away} jours` : ""}`;
  };

  const quietGroup = (group: "waiting" | "moving", title: string, hint: string) => {
    const list = rows.filter((r) => r.line.group === group);
    if (!list.length) return null;
    return (
      <section className="space-y-1" data-testid={`board-${group}`}>
        <h2 className="font-heading text-xl font-bold text-foreground">{title} · {list.length}</h2>
        <p className="text-sm text-muted-foreground">{hint}</p>
        <ul className="divide-y divide-border">
          {list.map((r) => (
            <li key={r.listing.id} className="flex items-center gap-3 py-3" data-testid="board-line">
              {renderCover(r.listing)}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground" title={r.listing.title ?? undefined}>{r.city} · {r.ownerFirst || "Propriétaire"}</p>
                <p className="text-sm text-muted-foreground">{r.line.chip}{group === "waiting" ? `. ${r.line.lastGesture}, ${r.line.returnLabel}` : ""}</p>
                {group === "moving" && detail(r)}
                {r.mail && <MailProblemBadge problem={r.mail} />}
              </div>
              {renderMenu(r.listing)}
            </li>
          ))}
        </ul>
      </section>
    );
  };

  return (
    <div className="space-y-8" data-testid="listings-board">
      <section className="space-y-3" data-testid="board-todo">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-2xl font-bold text-foreground">À vous de jouer · {todo.length}</h2>
          {onGroupBroadcast && groupBroadcastCount > 1 && (
            <Button variant="outline" className="min-h-11 rounded-full" onClick={onGroupBroadcast} data-testid="board-group-broadcast">
              Diffuser en groupe · {groupBroadcastCount} annonces
            </Button>
          )}
        </div>
        {todo.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">Tout est fait. Les annonces remontent ici à leur date de retour.</p>
        ) : isMobile ? (
          <div className="divide-y divide-border border-t border-border">
            {shown.map((r) => (
              <article key={r.listing.id} className="space-y-2.5 py-3.5" data-testid="board-row">
                <div className="flex items-start gap-3">
                  {renderCover(r.listing)}
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold leading-snug text-foreground">{r.city} · {r.ownerFirst || "Propriétaire"}</p>
                    <BoardChip tone={r.line.chipTone}>{r.line.chip}</BoardChip>
                    {detail(r)}
                    <p className="text-sm text-muted-foreground">{r.line.lastGesture}</p>
                    {r.mail && <MailProblemBadge problem={r.mail} />}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">{action(r, true)}{renderMenu(r.listing)}</div>
              </article>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="text-sm text-muted-foreground">
                  <th scope="col" className="w-[136px] px-4 py-3"><span className="sr-only">Photo</span></th>
                  <th scope="col" className="px-4 py-3 font-semibold">Annonce</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Ce qui se passe</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Dernier geste</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Geste conseillé</span></th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.listing.id} className="border-t border-border" data-testid="board-row">
                    <td className="px-4 py-3.5">{renderCover(r.listing)}</td>
                    <th scope="row" className="px-4 py-3.5 font-normal">
                      <p className="font-semibold text-foreground" title={r.listing.title ?? undefined}>{r.city}</p>
                      <p className="text-sm text-muted-foreground">{owner(r)}</p>
                      <p className="text-sm text-muted-foreground">{datesLabel(r.listing.start_date, r.listing.end_date)}</p>
                    </th>
                    <td className="space-y-1 px-4 py-3.5"><BoardChip tone={r.line.chipTone}>{r.line.chip}</BoardChip>{detail(r)}</td>
                    <td className="px-4 py-3.5 text-sm text-muted-foreground">{r.line.lastGesture}{r.mail && <MailProblemBadge problem={r.mail} />}</td>
                    <td className="px-4 py-3.5"><div className="flex items-center justify-end gap-1.5">{action(r)}{renderMenu(r.listing)}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {rest > 0 && (
          <Button variant="outline" className="min-h-11 w-full rounded-full" onClick={() => setAll(true)} data-testid="board-more">
            {rest > 1 ? `Voir les ${rest} suivantes` : "Voir la suivante"}
          </Button>
        )}
      </section>
      {quietGroup("waiting", "En attente d'une réponse", "Votre geste est fait. L'annonce remonte seule à la date prévue.")}
      {quietGroup("moving", "Suit son cours", "Propriétaires et gardiens échangent entre eux.")}
    </div>
  );
};
