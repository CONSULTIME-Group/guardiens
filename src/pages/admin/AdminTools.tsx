/** Lot OUT1 : la page « Outils ». Quatre groupes, l'état réel sur chaque ligne, une recherche. */
import { Fragment, useState } from "react";
import { Link } from "@/lib/router-compat";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ErrorState } from "@/components/admin/ui";
import { Input } from "@/components/ui/input";
import { useToolsSummary } from "@/hooks/useToolsSummary";
import { lineWaiting, searchTools, toolsHeadline, type ToolGroup, type ToolLine, type ToolLink, type ToolsSummary } from "@/lib/admin/toolsCatalog";
import { cn } from "@/lib/utils";

const PANEL = "rounded-2xl border border-border bg-card px-4 pb-1 pt-4 sm:px-6 sm:pb-2 sm:pt-5";
const LINK = "inline-flex min-h-11 items-center font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded";

const Row = ({ line, summary }: { line: ToolLine; summary?: ToolsSummary }) => {
  const waiting = summary ? lineWaiting(line, summary) : "";
  const alone = line.links.length === 1;
  return (
    <li className={cn("relative flex flex-col py-1.5 sm:min-h-14 sm:flex-row sm:items-center sm:justify-between sm:gap-5", alone && "hover:bg-accent/40")} data-testid="tool-line">
      <span className="flex flex-wrap items-center gap-x-1.5 text-[17px]">
        {line.links.map((l, i) => (
          <Fragment key={l.to}>
            {i > 0 && <span className="text-muted-foreground">et</span>}
            {/* Un seul lien : toute la ligne se touche. */}
            <Link to={l.to} className={cn(LINK, alone && "after:absolute after:inset-0")}>{l.short ?? l.label}</Link>
          </Fragment>
        ))}
      </span>
      {summary && (
        <span className={cn("pb-1.5 text-[15px] sm:pb-0 sm:text-right", waiting ? "font-semibold text-foreground" : "text-muted-foreground")}>
          {waiting ? <><span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-full bg-destructive align-middle" />{waiting}</> : line.state(summary)}
        </span>
      )}
    </li>
  );
};

const Panel = ({ group, summary, order }: { group: ToolGroup; summary?: ToolsSummary; order: number }) => (
  <section style={{ order }} className={cn(PANEL, "min-w-0")} aria-label={group.title}>
    <h2 className="font-heading text-xl font-semibold text-foreground sm:text-[22px]">{group.title}</h2>
    {group.intro && summary && <p className="mt-1 text-base text-foreground">{group.intro(summary)}</p>}
    <ul className="mt-3 divide-y divide-border border-t border-border">
      {group.lines.map((l) => <Row key={l.links[0].to} line={l} summary={summary} />)}
    </ul>
  </section>
);

const Rare = ({ links }: { links: ToolLink[] }) => (
  <section className={PANEL} aria-label="Pages trouvées">
    <h2 className="font-heading text-xl font-semibold text-foreground sm:text-[22px]">Pages trouvées</h2>
    <ul className="mt-3 divide-y divide-border border-t border-border">
      {links.map((l) => <li key={l.to} className="flex min-h-14 items-center text-[17px]"><Link to={l.to} className={LINK}>{l.label}</Link></li>)}
    </ul>
  </section>
);

const AdminTools = () => {
  const [query, setQuery] = useState("");
  const { data, isError, refetch } = useToolsSummary();
  const { groups, rare } = searchTools(query);
  const head = data ? toolsHeadline(data) : null;
  // Deux colonnes à l'ordinateur, rangées sans trou : premier et troisième groupe à gauche, les deux autres à droite.
  const columns = query.trim() ? [groups] : [groups.filter((_, i) => i % 2 === 0), groups.filter((_, i) => i % 2 === 1)];

  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title="Outils" />
      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-14">
        <p className="max-w-[620px] text-[17px] leading-relaxed text-foreground sm:text-lg" data-testid="tools-headline">
          {head ? <><strong>{head.lead}</strong> {head.detail}</> : isError ? "Chaque outil reste ouvert, son état se relira." : "Lecture de l'état des outils…"}
        </p>
        <label className="block w-full lg:w-[340px] lg:shrink-0">
          <span className="text-[15px] text-muted-foreground">Chercher un outil</span>
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Exemple : campagne, ville" className="mt-1.5 h-12 rounded-full px-5 text-base" />
        </label>
      </div>
      {isError && !data && <ErrorState detail="État des outils" onRetry={() => void refetch()} className="mb-6" />}
      <div className={cn("grid items-start gap-5", !query.trim() && "xl:grid-cols-2")}>
        {columns.map((col, i) => (
          <div key={i} className="contents xl:grid xl:min-w-0 xl:gap-5">
            {/* Au téléphone, une seule colonne dans l'ordre des groupes. */}
            {col.map((g) => <Panel key={g.title} group={g} summary={data} order={groups.indexOf(g)} />)}
          </div>
        ))}
        {rare.length > 0 && <Rare links={rare} />}
      </div>
      {query.trim() && groups.length === 0 && rare.length === 0 && (
        <p className="text-base text-muted-foreground" role="status">Aucun outil pour « {query.trim()} ». Essayez un mot plus court.</p>
      )}
    </div>
  );
};

export default AdminTools;
