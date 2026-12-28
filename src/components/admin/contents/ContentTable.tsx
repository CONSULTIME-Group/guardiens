/**
 * Lot OUT4 : une liste au même modèle pour tous les contenus. Ce que chaque page
 * amène, et trois gestes repliés : voir, reprendre une ancienne version, masquer.
 * Aucune suppression définitive, aucune réécriture automatique.
 */
import { useState, type ReactNode } from "react";
import { Eye, EyeOff, History, MoreHorizontal, RotateCcw } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmptyState, ErrorState, LoadingState, PAGE_SIZE, Pager, SearchInput } from "@/components/admin/ui";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { VersionsDialog } from "@/components/admin/contents/VersionsDialog";
import { useContentActions, useContentRows } from "@/hooks/useContents";
import { contentFilters, fr, KINDS, listHeadline, searchRows, STATE_TEXT, type ContentFilter, type ContentKind, type ContentRow } from "@/lib/admin/contents";
import { cn } from "@/lib/utils";

export const PANEL = "rounded-2xl border border-border bg-card px-4 py-4 sm:px-6 sm:py-5";

export interface ContentTableProps {
  kind: ContentKind;
  /** Geste principal, en haut à droite. */
  action?: ReactNode;
  /** Ce qui se décide avant la liste. */
  children?: ReactNode;
  moreFilters?: ContentFilter[];
  /** Précision sous le titre d'une ligne. */
  note?: (r: ContentRow) => string;
  /** Page ouverte par le titre : l'éditeur d'un article, sinon la page publique. */
  href?: (r: ContentRow) => string;
  menu?: (r: ContentRow) => ReactNode;
  /** Une fiche de race n'a pas d'état hors ligne. */
  canHide?: boolean;
  hideText?: string;
}

const View = ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
  to.startsWith("/admin/") ? <Link to={to} className={className}>{children}</Link> : <a href={to} target="_blank" rel="noopener" className={className}>{children}</a>;

const MenuLine = ({ icon, title, text }: { icon: ReactNode; title: string; text: string }) => (
  <span className="flex items-start gap-3"><span aria-hidden="true" className="mt-1">{icon}</span><span><span className="block text-base font-semibold text-foreground">{title}</span><span className="block text-sm text-muted-foreground">{text}</span></span></span>
);
export const ContentMenuItem = ({ icon, title, text, onSelect }: { icon: ReactNode; title: string; text: string; onSelect: () => void }) => (
  <DropdownMenuItem className="min-h-11 py-2.5" onSelect={onSelect}><MenuLine icon={icon} title={title} text={text} /></DropdownMenuItem>
);

export const ContentTable = ({ kind, action, children, moreFilters, note, href, menu, canHide = true, hideText }: ContentTableProps) => {
  const k = KINDS[kind];
  const { data, isError, refetch } = useContentRows(kind);
  const { refresh, setVisible } = useContentActions();
  const [filter, setFilter] = useState("top");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [hiding, setHiding] = useState<ContentRow | null>(null);
  const [versions, setVersions] = useState<ContentRow | null>(null);

  const rows = data ?? [];
  const filters = contentFilters(kind, rows, moreFilters);
  const current = filters.find((f) => f.key === filter) ?? filters[0];
  // Une recherche regarde partout, quel que soit le filtre.
  const found = query.trim() ? searchRows(rows, query) : rows.filter(current.test);
  const at = Math.min(page, Math.max(0, Math.ceil(found.length / PAGE_SIZE) - 1));
  const visible = found.slice(at * PAGE_SIZE, (at + 1) * PAGE_SIZE);
  const head = data ? listHeadline(kind, rows) : null;
  const visits = kind !== "faq";

  const sub = (r: ContentRow) => [note ? note(r) : r.detail, STATE_TEXT[r.state]].filter(Boolean).join(" · ");

  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title={k.title} />
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-14">
        <p className="max-w-[640px] text-[17px] leading-relaxed text-foreground sm:text-lg" data-testid="content-headline">
          {head ? <><strong>{head.lead}</strong> {head.detail}</> : isError ? "La liste se relira." : "Lecture de la liste…"}
        </p>
        {action}
      </div>
      {children}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer la liste">
          {data && filters.map((f) => {
            const on = !query.trim() && f.key === current.key;
            return (
              <button key={f.key} type="button" aria-pressed={on} onClick={() => { setFilter(f.key); setQuery(""); setPage(0); }}
                className={cn("min-h-11 rounded-full border px-4 text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent/40")}>
                {f.key === "top" ? f.label : `${f.label}, ${fr(f.count)}`}
              </button>
            );
          })}
        </div>
        <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(0); }} placeholder="Trouver une page" className="h-12 w-full max-w-none rounded-full px-5 text-base lg:w-[300px]" />
      </div>
      {isError && !data ? <ErrorState detail={k.title} onRetry={() => void refetch()} /> : !data ? <LoadingState /> : visible.length === 0
        ? <EmptyState className="text-base">{query.trim() ? `Aucune page pour « ${query.trim()} ». Essayez un mot plus court.` : "La liste se remplira dès la première page."}</EmptyState>
        : (
          <section className={PANEL} aria-label={`Liste : ${k.title}`}>
            <table className="w-full text-base">
              <caption className="sr-only">Premières pages vues par les visiteurs, sur 28 jours</caption>
              <thead className="text-[13px] text-muted-foreground max-sm:sr-only">
                <tr>
                  <th scope="col" className="pb-2 text-left font-medium">Page</th>
                  {visits && <><th scope="col" className="pb-2 pl-4 text-right font-medium">Visites</th><th scope="col" className="pb-2 pl-4 text-right font-medium">par Google</th></>}
                  {k.extra && <th scope="col" className="pb-2 pl-4 text-right font-medium max-md:hidden">{k.extra}</th>}
                  <th scope="col"><span className="sr-only">Gestes</span></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id} className="border-t border-border tabular-nums max-sm:first:border-t-0" data-testid="content-row">
                    <th scope="row" className="py-3 pr-2 text-left font-normal">
                      <View to={href ? href(r) : r.path} className="text-[17px] font-semibold text-foreground underline underline-offset-4">{r.label}</View>
                      <span className="block text-[15px] text-muted-foreground">{sub(r)}</span>
                    </th>
                    {visits && <><td className="pl-4 text-right font-semibold text-foreground">{fr(r.visits)}<span className="sr-only"> visites</span></td><td className="pl-4 text-right max-sm:hidden">{fr(r.google)}</td></>}
                    {k.extra && <td className="pl-4 text-right max-md:hidden">{fr(r.extra ?? 0)}</td>}
                    <td className="w-14 pl-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="outline" size="icon" className="h-11 w-11 rounded-full" aria-label={`Gestes pour ${r.label}`}><MoreHorizontal className="h-5 w-5" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[300px]">
                          {r.state !== "hidden" && <DropdownMenuItem asChild className="min-h-11 py-2.5"><a href={r.path} target="_blank" rel="noopener"><MenuLine icon={<Eye className="h-4 w-4" />} title="Voir la page" text="Telle que les visiteurs la lisent" /></a></DropdownMenuItem>}
                          {menu?.(r)}
                          {kind !== "associations" && <ContentMenuItem icon={<History className="h-4 w-4" />} title="Versions précédentes" text="Remettre un ancien texte" onSelect={() => setVersions(r)} />}
                          {canHide && r.state !== "redirected" && (r.state === "hidden"
                            ? <ContentMenuItem icon={<RotateCcw className="h-4 w-4" />} title="Remettre en ligne" text="La page revient sur le site" onSelect={() => void setVisible(r, true)} />
                            : <ContentMenuItem icon={<EyeOff className="h-4 w-4" />} title="Masquer du site" text="La page se remet en un geste" onSelect={() => setHiding(r)} />)}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pager page={at} total={found.length} onPage={setPage} />
          </section>
        )}
      <AlertDialog open={!!hiding} onOpenChange={(o) => { if (!o) setHiding(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{`Masquer « ${hiding?.label ?? ""} » ?`}</AlertDialogTitle>
            <AlertDialogDescription>
              {hiding && hiding.visits > 0 ? `Elle a reçu ${fr(hiding.visits)} visite${hiding.visits > 1 ? "s" : ""} en 28 jours. ` : ""}
              {hideText ?? "La page quitte le site et, peu à peu, Google. Son texte est gardé et se remet en ligne en un geste."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const r = hiding; setHiding(null); if (r) void setVisible(r, false); }}>Masquer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <VersionsDialog target={versions && { table: k.table, id: versions.id, label: versions.label }} onClose={() => setVersions(null)} onRestored={refresh} />
    </div>
  );
};
