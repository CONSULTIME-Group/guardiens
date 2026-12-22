/**
 * Lot BAL2 (22/12/2026, maquettes « Balades, ouvrir la bonne porte ») : onglet
 * « Balades » de la page Entraide & sorties, à la place de /admin/balades. À
 * relire (plan du départ), chez l'auteur, publiées (voir, retirer), puis le
 * chemin de la porte à la publication.
 */
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import OutingMapSlot from "@/components/outings/OutingMapSlot";
import { ErrorState } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { dayMonth, properName } from "@/lib/admin/gestures";
import { ADMIN_WALKS_KEY, autoCheckLine, awaitingAuthor, toReview, useAdminWalks, walkWait, type AdminPublishedWalk } from "@/lib/admin/walksAdmin";
import { Link } from "@/lib/router-compat";
import { reviewWalk, walkErrorMessage, walkPath, walkTags, type AdminWalkRow, type WalkDecision } from "@/lib/walks";
import { BoardChip } from "../listings/ListingsBoard";

const DONE: Record<WalkDecision, string> = {
  publiee: "Balade publiée, son auteur est prévenu.",
  a_corriger: "Précision demandée à l'auteur.",
  refusee: "Balade refusée, son auteur est prévenu.",
  retiree: "Balade retirée du guide.",
};

async function decide(id: string, decision: WalkDecision, note: string | null): Promise<boolean> {
  try {
    const r = await reviewWalk(id, decision, note);
    const logged = await logAdminAction({ action: `walk_${decision}`, targetType: "walk", targetId: id, metadata: { slug: r.slug } });
    if (logged.ok) toast.success(DONE[decision]); else toast.warning(`${DONE[decision]} Journal à compléter.`);
    return true;
  } catch (e) {
    toast.error(walkErrorMessage(e));
    return false;
  }
}

const Fact = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex gap-4 text-[15px]"><dt className="w-24 shrink-0 text-muted-foreground">{label}</dt><dd className="min-w-0">{children}</dd></div>
);

function ReviewCard({ w, onDone }: { w: AdminWalkRow; onDone: () => Promise<unknown> }) {
  const [asking, setAsking] = useState<"a_corriger" | "refusee" | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const name = properName(w.author_first_name || "") || "Un membre";
  const wait = walkWait(w.updated_at);
  const run = async (d: WalkDecision) => {
    setBusy(true);
    if (await decide(w.id, d, note.trim() || null)) await onDone();
    setBusy(false);
  };
  return (
    <article className="grid gap-6 rounded-2xl border border-border bg-card p-4 md:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" data-testid="walk-review">
      <OutingMapSlot points={[{ id: w.id, lat: w.start_lat, lng: w.start_lng, exact: true, label: w.start_label }]} height={260} label={`Départ : ${w.start_label}`} />
      <div className="min-w-0 space-y-4">
        <div>
          <BoardChip tone={wait.urgent ? "urgent" : "calm"}>{wait.label}</BoardChip>
          <h3 className="mt-2 font-heading text-xl font-bold leading-snug text-foreground">{w.name || w.start_label}</h3>
          <p className="text-[15px] text-muted-foreground">
            Par <Link className="underline underline-offset-4" to={`/admin/users?user=${w.author_id}`}>{name}</Link>
            {w.kind === "chien" ? ", la balade de son chien" : w.from_sit ? ", après une garde" : ""}
            {w.guide_slug ? <>, pour le <Link className="underline underline-offset-4" to={`/guides/${w.guide_slug}`}>guide de {properName(w.city)}</Link></> : `, à ${properName(w.city)}`}
          </p>
        </div>
        <p className="whitespace-pre-line text-base leading-relaxed">{w.body}</p>
        {w.photos?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {w.photos.map((src) => <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt={`Photo envoyée par ${name}`} className="h-24 w-32 rounded-lg object-cover" /></a>)}
          </div>
        )}
        <dl className="space-y-1.5">
          <Fact label="Départ">{w.start_label}{w.start_from_guide ? ", lieu du guide" : ", posé sur la carte par l'auteur"}</Fact>
          <Fact label="Repères">{walkTags(w).join(" · ")}</Fact>
          {w.home_km != null && <Fact label="Logement">Départ à {String(w.home_km).replace(".", ",")} km du logement gardé</Fact>}
          <Fact label="Contrôle"><span className={w.auto_flags?.length ? "font-semibold text-warning" : ""}>{autoCheckLine(w)}</span></Fact>
        </dl>
        {asking ? (
          <div className="space-y-2">
            <label className="block space-y-1.5 text-[15px] font-semibold">
              {asking === "a_corriger" ? `Ce que ${name} peut préciser` : `Votre mot à ${name}`}
              <textarea rows={3} autoFocus value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2 text-base font-normal" data-testid="walk-note" />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button className="min-h-11 rounded-full" disabled={busy || !note.trim()} onClick={() => void run(asking)}>{asking === "a_corriger" ? "Envoyer la demande" : "Refuser et envoyer"}</Button>
              <Button variant="ghost" className="min-h-11 rounded-full" disabled={busy} onClick={() => setAsking(null)}>Retour</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button className="min-h-11 rounded-full" disabled={busy} onClick={() => void run("publiee")} data-testid="walk-publish">Publier</Button>
            <Button variant="outline" className="min-h-11 rounded-full" disabled={busy} onClick={() => setAsking("a_corriger")}>Demander une précision</Button>
            <Button variant="ghost" className="min-h-11 rounded-full" disabled={busy} onClick={() => setAsking("refusee")}>Refuser</Button>
          </div>
        )}
      </div>
    </article>
  );
}

const Figures = ({ title, hint, rows }: { title: string; hint: string; rows: [string, number][] }) => (
  <section className="rounded-2xl border border-border bg-card p-5">
    <h2 className="font-heading text-xl font-bold text-foreground">{title}</h2>
    <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
    <dl className="mt-3 divide-y divide-border border-t border-border">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-3 py-3"><dt className="text-[15px]">{label}</dt><dd className="font-heading text-2xl font-bold tabular-nums">{value}</dd></div>
      ))}
    </dl>
  </section>
);

export const WalksTab = ({ search }: { search: string }) => {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useAdminWalks();
  const [confirm, setConfirm] = useState<AdminPublishedWalk | null>(null);
  const [busy, setBusy] = useState(false);
  if (isLoading) return <p role="status" className="py-8 text-center text-muted-foreground">Chargement…</p>;
  if (isError || !data) return <ErrorState detail="Balades" onRetry={() => refetch()} />;

  const refresh = () => { refreshAdminBadges(); return queryClient.invalidateQueries({ queryKey: ADMIN_WALKS_KEY }); };
  const q = search.trim().toLowerCase();
  const match = (w: { name: string | null; city: string; author_first_name: string | null; start_label?: string }) =>
    !q || [w.name, w.city, w.author_first_name, w.start_label].some((v) => v?.toLowerCase().includes(q));
  const review = toReview(data.queue).filter(match);
  const waiting = awaitingAuthor(data.queue).filter(match);
  const published = data.published.filter(match);
  const c = data.counters;

  return (
    <div className="space-y-6" data-testid="walks-tab">
      {review.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-heading text-2xl font-bold text-foreground">À relire · {review.length}</h2>
          {review.map((w) => <ReviewCard key={w.id} w={w} onDone={refresh} />)}
        </section>
      )}
      {waiting.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-5" data-testid="walks-waiting">
          <h2 className="font-heading text-xl font-bold text-foreground">Chez leur auteur · {waiting.length}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Une précision est demandée. La balade revient à relire dès son renvoi.</p>
          <ul className="mt-3 divide-y divide-border border-t border-border">
            {waiting.map((w) => (
              <li key={w.id} className="py-3">
                <p className="font-semibold">{w.name || w.start_label}</p>
                <p className="text-sm text-muted-foreground">{properName(w.author_first_name || "") || "Un membre"}, {properName(w.city)} · demandé le {dayMonth(w.updated_at)}{w.review_note ? ` : ${w.review_note}` : ""}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {published.length > 0 && (
        <section className="space-y-3" data-testid="walks-published">
          <h2 className="font-heading text-2xl font-bold text-foreground">Publiées · {published.length}</h2>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {published.map((w) => (
              <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0 flex-1 basis-60">
                  <p className="font-semibold leading-snug">{w.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {[properName(w.author_first_name || "") || "Un membre", `guide de ${properName(w.city)}`, w.published_at ? `publiée le ${dayMonth(w.published_at)}` : "", w.thanks_count > 0 ? `${w.thanks_count} merci${w.thanks_count > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex gap-2">
                  {w.guide_slug && w.slug && <Button asChild variant="outline" className="min-h-11 rounded-full"><Link to={walkPath(w.guide_slug, w.slug)}>Voir</Link></Button>}
                  <Button variant="ghost" className="min-h-11 rounded-full" onClick={() => setConfirm(w)} data-testid="walk-withdraw">Retirer</Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Figures title="De la porte à la publication" hint="Membres, hors équipe, depuis le 9 décembre. Le formulaire est compté depuis le 22." rows={[
          ["Ont ouvert « Partager une balade »", c.opened], ["Sont arrivés sur le formulaire", c.form_shown], ["Ont envoyé une balade", c.sent], ["Balades publiées", c.published],
        ]} />
        <Figures title="Ce que les balades peuvent remplir" hint="Situation du jour" rows={[
          ["Guides de ville en ligne", c.guides], ["Guides avec une balade", c.guides_with_walk], ["Annonces en ligne avec un chien", c.dog_sits], ["Dont la balade est décrite", c.dog_sits_with_walk],
        ]} />
      </div>
      <Dialog open={!!confirm} onOpenChange={(o) => { if (!o && !busy) setConfirm(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Retirer « {confirm?.name} » ?</DialogTitle></DialogHeader>
          <DialogDescription>La balade quitte le guide et sa page se ferme. Les points de son auteur restent acquis.</DialogDescription>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="min-h-11 rounded-full" disabled={busy} onClick={() => setConfirm(null)}>Annuler</Button>
            <Button variant="destructive" className="min-h-11 rounded-full" disabled={busy} onClick={async () => {
              if (!confirm) return;
              setBusy(true);
              if (await decide(confirm.id, "retiree", null)) { await refresh(); setConfirm(null); }
              setBusy(false);
            }}>{busy ? "En cours…" : "Retirer"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
