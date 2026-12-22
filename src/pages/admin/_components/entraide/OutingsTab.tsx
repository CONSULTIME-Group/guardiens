/**
 * Lot SORT15 : onglet « Sorties » de la page Entraide & sorties. Mêmes groupes
 * que les besoins (outingBoard.ts), puis les villes où une sortie réunirait du
 * monde, le chemin de la visite à la sortie, et les réglages repliés.
 */
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Archive, Eye, MoreHorizontal, PenLine, RotateCcw, Share2, UserRound } from "lucide-react";
import OutingMapSlot from "@/components/outings/OutingMapSlot";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import { ADMIN_OUTINGS_KEY, useAdminOutings } from "@/hooks/useAdminOutings";
import { ErrorState } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { properName } from "@/lib/admin/gestures";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { compareOutings, dayInWords, outingDay, outingLine, type OutingLine } from "@/lib/admin/outingBoard";
import { cityDisplay, outingAlertLine } from "@/lib/admin/outingLaunch";
import {
  ADMIN_OUTING_FLAGS, ADMIN_OUTING_SOURCES, adminPlacesLabel, fetchAdminOutingCities, logOutingGesture, setAdminOutingHidden, type AdminOutingRow,
} from "@/lib/admin/outingsAdmin";
import { reportAdminReadError } from "@/lib/admin/readError";
import { outingCategory, outingDateLabel } from "@/lib/outings";
import { fetchUpcomingOutings } from "@/lib/outingsData";
import { outingPoint } from "@/lib/outingPlace";
import { Link, useNavigate } from "@/lib/router-compat";
import { BoardChip } from "../listings/ListingsBoard";
import { WriteToMemberDialog, type WriteToMemberTarget } from "../users/WriteToMemberDialog";
import { OutingShareDialog } from "./OutingShareDialog";

interface Item { row: AdminOutingRow; line: OutingLine; name: string }

const Card = ({ title, hint, children, testId }: { title: string; hint?: string; children: React.ReactNode; testId?: string }) => (
  <section className="rounded-2xl border border-border bg-card p-5" data-testid={testId}>
    <h2 className="font-heading text-xl font-bold text-foreground">{title}</h2>
    {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    {children}
  </section>
);

export const OutingsTab = ({ search, isMobile, focusId }: { search: string; isMobile: boolean; focusId: string | null }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useAdminOutings();
  const cities = useQuery({
    queryKey: ["admin-outing-cities"],
    staleTime: 10 * 60_000,
    retry: 1,
    queryFn: async () => {
      try { return await fetchAdminOutingCities(); } catch (error) { reportAdminReadError("Sorties : villes", error); throw error; }
    },
  });
  // Le plan lit la vue des membres : l'administration voit les mêmes points qu'eux.
  const upcoming = useQuery({ queryKey: ["upcoming-outings"], queryFn: () => fetchUpcomingOutings() });
  const [writeTo, setWriteTo] = useState<{ row: AdminOutingRow; target: WriteToMemberTarget } | null>(null);
  const [share, setShare] = useState<AdminOutingRow | null>(null);
  const [confirm, setConfirm] = useState<AdminOutingRow | null>(null);
  const [busy, setBusy] = useState(false);

  const items: Item[] = useMemo(() => {
    const now = new Date();
    const q = search.trim().toLowerCase();
    return (data?.outings ?? [])
      .filter((r) => (focusId ? r.id === focusId : !q || [r.title, r.city, r.organizer_first_name].some((v) => v?.toLowerCase().includes(q))))
      .sort((a, b) => compareOutings(a, b, now))
      .map((row) => ({ row, line: outingLine(row, now), name: properName(row.organizer_first_name || "") }));
  }, [data, search, focusId]);

  if (isLoading) return <p role="status" className="py-8 text-center text-muted-foreground">Chargement…</p>;
  if (isError || !data) return <ErrorState detail="Sorties" onRetry={() => refetch()} />;
  const c = data.counters;

  const refresh = () => { refreshAdminBadges(); return queryClient.invalidateQueries({ queryKey: ADMIN_OUTINGS_KEY }); };
  const gesture = async (row: AdminOutingRow, kind: "organizer_written" | "shared") => {
    if (!(await logOutingGesture(row.id, kind))) toast.error("Le geste est fait, mais il n'est pas inscrit : la sortie reste dans la liste.");
    await refresh();
  };

  const openWrite = ({ row, name }: Item) => {
    const past = Date.parse(row.starts_at) <= Date.now();
    const oldest = data.outings.length <= c.published_total && data.outings.every((o) => o.created_at >= row.created_at);
    setWriteTo({
      row,
      target: {
        userId: row.organizer_id,
        userName: name || "l'organisateur",
        channel: "email",
        drafts: memberMessageDrafts(past ? "outing_past_alone" : "outing_upcoming", {
          name, city: row.city ? properName(row.city) : null, missionTitle: row.title, datesLabel: outingDay(row.starts_at), firstOuting: oldest,
          otherName: !row.left_told && row.last_left_name ? properName(row.last_left_name) : null,
          startedOn: row.last_left_at ? dayInWords(row.last_left_at) : null,
        }),
        context: {
          lines: [
            `« ${row.title} », ${outingDateLabel(row.starts_at).toLowerCase()}.`,
            `${outingLine(row).detail}.`,
            row.organizer_last_seen_at ? `Dernière visite de ${name || "l'organisateur"} le ${dayInWords(row.organizer_last_seen_at)}.` : "",
          ].filter(Boolean),
          link: { label: "Voir la sortie", to: `/sorties/${row.slug}` },
        },
        link: past
          ? { linkLabel: "Choisir une nouvelle date", linkUrl: `https://guardiens.fr/sorties/proposer?depuis=${row.slug}` }
          : { linkLabel: "Voir ma sortie", linkUrl: `https://guardiens.fr/sorties/${row.slug}` },
      },
    });
  };

  const act = (item: Item) => {
    if (item.line.action === "share") setShare(item.row);
    else if (item.line.action === "reports") navigate("/admin/reports");
    else openWrite(item);
  };

  const toggleHidden = async () => {
    if (!confirm) return;
    const hidden = !confirm.hidden_at;
    setBusy(true);
    const res = await setAdminOutingHidden(confirm.id, hidden);
    if (!res.ok) {
      setBusy(false);
      toast.error(hidden ? "Masquage impossible pour le moment." : "Rétablissement impossible pour le moment.");
      return;
    }
    const logged = await logAdminAction({ action: hidden ? "outing_hidden" : "outing_restored", targetType: "outing", targetId: confirm.id, metadata: { title: confirm.title, reports_open: confirm.reports_open } });
    const done = hidden ? "Sortie masquée" : "Sortie rétablie";
    if (logged.ok) toast.success(done); else toast.warning(`${done}, journal à compléter.`);
    setBusy(false);
    setConfirm(null);
    await refresh();
  };

  const where = ({ row, name }: Item) => [`${name || "Membre"}${row.place_kind === "online" ? ", en ligne" : row.city ? `, ${properName(row.city)}` : ""}`, outingDateLabel(row.starts_at)].join(" · ");
  const thumb = (row: AdminOutingRow) => <img src={outingCategory(row.category).art} alt="" loading="lazy" className="h-[74px] w-[74px] shrink-0 rounded-xl bg-muted object-contain" />;
  const action = (item: Item, wide = false) => item.line.action && (
    <Button variant={item.line.strong || item.line.action === "reports" ? "default" : "outline"} className={`min-h-11 rounded-full ${wide ? "flex-1 whitespace-normal" : "whitespace-nowrap"}`} onClick={() => act(item)} data-testid="outing-action" data-action={item.line.action}>
      {item.line.action === "share" ? "Faire connaître" : item.line.action === "reports" ? "Lire le signalement" : `Écrire à ${item.name || "l'organisateur"}`}
    </Button>
  );
  const menu = (item: Item) => {
    const { row, name } = item;
    const live = !row.hidden_at && row.status === "open" && Date.parse(row.starts_at) > Date.now();
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Autres gestes, ${row.title}`} className="h-11 w-11 shrink-0"><MoreHorizontal className="h-4 w-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          {!row.hidden_at && <DropdownMenuItem onSelect={() => navigate(`/sorties/${row.slug}`)}><Eye className="mr-2 h-4 w-4" /> Voir la sortie</DropdownMenuItem>}
          <DropdownMenuItem onSelect={() => navigate(`/admin/users?user=${row.organizer_id}`)}><UserRound className="mr-2 h-4 w-4" /> Fiche de l'organisateur</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => openWrite(item)}><PenLine className="mr-2 h-4 w-4" /> Écrire à {name || "l'organisateur"}</DropdownMenuItem>
          {live && <DropdownMenuItem onSelect={() => setShare(row)}><Share2 className="mr-2 h-4 w-4" /> Faire connaître</DropdownMenuItem>}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setConfirm(row)}>{row.hidden_at ? <><RotateCcw className="mr-2 h-4 w-4" /> Rétablir</> : <><Archive className="mr-2 h-4 w-4" /> Masquer</>}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };
  const of = (g: OutingLine["group"]) => items.filter((i) => i.line.group === g);
  const todo = of("todo");
  const list = (rows: Item[], waiting = false) => (
    <ul className="mt-3 divide-y divide-border border-t border-border">
      {rows.map((i) => (
        <li key={i.row.id} className="flex items-center gap-3 py-3" data-testid="outing-line">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 font-semibold leading-snug text-foreground">{i.row.title}</p>
            <p className="text-sm text-muted-foreground">{where(i)}</p>
            <p className="text-sm text-muted-foreground">{waiting ? `${i.line.chip}. ${i.line.lastGesture}` : `${i.line.chip}. ${i.line.detail}, ${adminPlacesLabel(i.row)} places prises`}</p>
            {i.line.returnLabel && <p className="mt-1"><BoardChip tone="calm">{i.line.returnLabel}</BoardChip></p>}
          </div>
          {menu(i)}
        </li>
      ))}
    </ul>
  );
  const points = (upcoming.data?.data ?? []).flatMap((o) => {
    const p = outingPoint(o);
    return p ? [{ id: o.id, lat: p[0], lng: p[1], exact: true, label: o.title }] : [];
  });
  const maxReach = Math.max(1, ...(cities.data ?? []).map((x) => x.reach));
  const waiting = of("waiting");
  const moving = of("moving");
  const done = of("done");

  return (
    <div className="space-y-6" data-testid="outings-tab">
      <section className="space-y-3" data-testid="outing-todo">
        <h2 className="font-heading text-2xl font-bold text-foreground">À vous de jouer · {todo.length}</h2>
        {todo.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">Tout est fait. Une sortie remonte ici quand elle attend son premier inscrit.</p>
        ) : isMobile ? (
          <div className="divide-y divide-border border-t border-border">
            {todo.map((i) => (
              <article key={i.row.id} className="space-y-2.5 py-3.5" data-testid="outing-row">
                <div className="flex items-start gap-3">
                  {thumb(i.row)}
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold leading-snug text-foreground">{i.row.title}</p>
                    <p className="text-sm text-muted-foreground">{where(i)}</p>
                    <BoardChip tone={i.line.chipTone}>{i.line.chip}</BoardChip>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{i.line.detail}{i.row.gesture_kind ? `. ${i.line.lastGesture}` : ""}</p>
                <div className="flex items-center gap-1.5">{action(i, true)}{menu(i)}</div>
              </article>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[900px] table-fixed text-left">
              <thead>
                <tr className="text-sm text-muted-foreground">
                  <th scope="col" className="w-[106px] px-4 py-3"><span className="sr-only">Image</span></th>
                  <th scope="col" className="px-4 py-3 font-semibold">Sortie</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Ce qui se passe</th>
                  <th scope="col" className="w-[15%] px-4 py-3 font-semibold">Dernier geste</th>
                  <th scope="col" className="w-[260px] px-4 py-3"><span className="sr-only">Geste conseillé</span></th>
                </tr>
              </thead>
              <tbody>
                {todo.map((i) => (
                  <tr key={i.row.id} className="border-t border-border" data-testid="outing-row">
                    <td className="px-4 py-3.5">{thumb(i.row)}</td>
                    <th scope="row" className="px-4 py-3.5 font-normal"><p className="font-semibold leading-snug text-foreground">{i.row.title}</p><p className="mt-0.5 text-sm text-muted-foreground">{where(i)}</p></th>
                    <td className="space-y-1 px-4 py-3.5"><BoardChip tone={i.line.chipTone}>{i.line.chip}</BoardChip><p className="text-sm text-muted-foreground">{i.line.detail}</p></td>
                    <td className="px-4 py-3.5 text-sm text-muted-foreground">{i.line.lastGesture}</td>
                    <td className="px-4 py-3.5"><div className="flex items-center justify-end gap-1.5">{action(i)}{menu(i)}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {(waiting.length > 0 || moving.length > 0) && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {waiting.length > 0 && <Card title={`En attente · ${waiting.length}`} hint="Votre geste est fait. La sortie remonte seule à la date prévue.">{list(waiting, true)}</Card>}
          {moving.length > 0 && <Card title={`Suit son cours · ${moving.length}`} testId="outing-moving">{list(moving)}</Card>}
          {points.length > 0 && !focusId && (
            <div className="lg:col-span-2">
                <OutingMapSlot points={points} height={320} label="Plan des sorties à venir" />
            </div>
          )}
        </div>
      )}

      {!focusId && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card title="Où une sortie réunirait du monde" hint="Personnes que l'alerte préviendrait à 15 km aujourd'hui" testId="outing-cities">
            {cities.isLoading ? <p className="mt-3 text-sm text-muted-foreground">Lecture des villes…</p>
              : cities.isError ? <p className="mt-3 text-sm text-muted-foreground">Villes indisponibles pour le moment.</p> : (
                <ul className="mt-4 space-y-3">
                  {(cities.data ?? []).map((x) => (
                    <li key={x.city} className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] items-center gap-3 text-[15px]">
                      <span className="font-semibold text-foreground">{cityDisplay(x.city)}</span>
                      <div>
                        <div className="h-2 rounded-full bg-muted" aria-hidden="true"><div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(3, Math.round((x.reach / maxReach) * 100))}%` }} /></div>
                        <p className="mt-1 text-sm text-muted-foreground"><b className="font-semibold tabular-nums text-foreground">{x.reach} personne{x.reach > 1 ? "s" : ""}</b>, dont {x.active} venue{x.active > 1 ? "s" : ""} ce mois-ci</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
          </Card>
          <Card title="De la visite à la sortie" hint="Membres, hors équipe, depuis le 13 novembre" testId="outing-funnel">
            <dl className="mt-3 divide-y divide-border border-t border-border">
              {([["Ont ouvert le formulaire", c.forms_opened], ["Ont publié", c.members_published], ["Sont inscrits à une sortie", c.members_joined]] as const).map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3 py-3"><dt className="text-[15px]">{label}</dt><dd className="font-heading text-2xl font-bold tabular-nums">{value}</dd></div>
              ))}
            </dl>
            <Button asChild className="mt-4 min-h-11 rounded-full"><Link to="/sorties/proposer">Proposer une sortie</Link></Button>
          </Card>
        </div>
      )}

      {done.length > 0 && (
        <details open={!!focusId} className="rounded-2xl border border-border bg-card p-5" data-testid="outing-done">
          <summary className="cursor-pointer font-semibold">Passées, annulées ou masquées · {done.length}</summary>
          {list(done)}
        </details>
      )}

      <details className="rounded-2xl border border-border bg-card p-5" data-testid="outing-settings">
        <summary className="cursor-pointer font-semibold">Réglages et chiffres</summary>
        <div className="mt-4 space-y-4 text-sm">
          <p className="flex flex-wrap gap-2">
            {ADMIN_OUTING_FLAGS.map((f) => <BoardChip key={f.key} tone="calm">{f.label} : {c.flags[f.key] === true ? "allumé" : "éteint"}</BoardChip>)}
          </p>
          <p>{outingAlertLine(c.alerts_stopped)}</p>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {([
              ["Sorties publiées", `${c.published_total}, dont ${c.published_30d} sur 30 jours`],
              ["Avec au moins un inscrit", String(c.with_attendee)],
              ["Alertes envoyées", `${c.alerts_sent}, dont ${c.alerts_sent_7d} sur 7 jours`],
              ["Places libérées", String(c.left_total)],
              ...ADMIN_OUTING_SOURCES.map((x) => [`Inscrits, origine ${x.label.toLowerCase()}`, String(Number(c.joins_by_source[x.value] ?? 0))]),
            ] as [string, string][]).map(([label, value]) => (
              <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="text-base font-semibold tabular-nums">{value}</dd></div>
            ))}
          </dl>
        </div>
      </details>

      <WriteToMemberDialog target={writeTo?.target ?? null} onClose={() => setWriteTo(null)} onSent={() => { if (writeTo) void gesture(writeTo.row, "organizer_written"); }} />
      <OutingShareDialog row={share} onClose={() => setShare(null)} onShared={(row) => void gesture(row, "shared")} />
      <Dialog open={!!confirm} onOpenChange={(o) => { if (!o && !busy) setConfirm(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{confirm?.hidden_at ? "Rétablir" : "Masquer"} « {confirm?.title} » ?</DialogTitle></DialogHeader>
          <DialogDescription>{confirm?.hidden_at ? "La sortie revient dans les listes et sa fiche redevient lisible." : "La sortie quitte les listes et sa fiche se ferme. Les inscrits restent à prévenir de votre part."}</DialogDescription>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="min-h-11 rounded-full" disabled={busy} onClick={() => setConfirm(null)}>Annuler</Button>
            <Button variant={confirm?.hidden_at ? "default" : "destructive"} className="min-h-11 rounded-full" disabled={busy} onClick={() => void toggleHidden()}>{busy ? "En cours…" : confirm?.hidden_at ? "Rétablir" : "Masquer"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
