/**
 * Lot CLE5b2a (09/12/2026, maquette « Relecture des balades », GO de Jérémie) :
 * /admin/balades. Balades en attente (en relecture et à corriger), la plus
 * ancienne d'abord, contrôle automatique, distance au logement gardé, message
 * à l'auteur ; Publier, Demander une correction (mot obligatoire), Refuser
 * (mot obligatoire). La publication paie 10 points à l'auteur, le prévient et
 * remet en file Prerender le guide et la fiche (walk_review).
 */
import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { logAdminAction } from "@/lib/admin/adminJournal";
import {
  fetchAdminWalkQueue,
  reviewWalk,
  walkErrorMessage,
  walkTags,
  type AdminWalkRow,
  type WalkDecision,
} from "@/lib/walks";

/** Âge lisible d'une balade en attente : « il y a 3 h », « il y a 2 j ». */
export function waitingLabel(iso: string, now: Date = new Date()): string {
  const h = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 3_600_000));
  if (h < 1) return "à l'instant";
  if (h < 48) return `il y a ${h} h`;
  return `il y a ${Math.floor(h / 24)} j`;
}

export function autoCheckLine(w: Pick<AdminWalkRow, "auto_flags" | "body">): string {
  if (w.auto_flags?.includes("coordonnees_retirees")) return "À vérifier : un numéro, une adresse mail ou un lien retiré du texte.";
  return `Contrôle automatique : rien à signaler (${w.body.length} caractères).`;
}

function WalkReviewCard({ w, onDone }: { w: AdminWalkRow; onDone: () => void }) {
  const [note, setNote] = useState(w.review_note ?? "");
  const [busy, setBusy] = useState<WalkDecision | null>(null);
  const decide = async (decision: WalkDecision) => {
    setBusy(decision);
    try {
      const r = await reviewWalk(w.id, decision, note.trim() || null);
      void logAdminAction({ action: `walk_${decision}`, targetType: "walk", targetId: w.id, metadata: { slug: r.slug } });
      toast.success(decision === "publiee" ? "Balade publiée." : decision === "a_corriger" ? "Correction demandée." : "Balade refusée.");
      onDone();
    } catch (e) {
      toast.error(walkErrorMessage(e));
    } finally {
      setBusy(null);
    }
  };
  return (
    <article className="space-y-3 rounded-2xl border border-border bg-card p-4" data-testid="admin-walk-card">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-lg font-semibold">{w.name ?? w.start_label}</h2>
          <p className="text-sm text-muted-foreground">
            {[w.city, w.author_first_name, w.kind === "chien" ? "balade du chien" : w.from_sit ? "après une garde" : "depuis le guide", waitingLabel(w.updated_at)].filter(Boolean).join(" · ")}
          </p>
        </div>
        {w.status === "a_corriger" && <span className="rounded-full bg-[#F6EFE6] px-3 py-1 text-xs font-semibold text-[#8A5D3B]">Correction demandée</span>}
      </header>
      <p className={`text-sm ${w.auto_flags?.length ? "font-semibold text-[#8A5D3B]" : "text-muted-foreground"}`}>{autoCheckLine(w)}</p>
      <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[120px_1fr]">
        <dt className="text-muted-foreground">Départ</dt>
        <dd>{w.start_label}{w.start_from_guide ? " (guide)" : " (posé sur la carte)"} · {w.start_lat.toFixed(4)}, {w.start_lng.toFixed(4)}</dd>
        <dt className="text-muted-foreground">Repères</dt>
        <dd>{walkTags(w).join(" · ")}</dd>
        {w.home_km != null && (<><dt className="text-muted-foreground">Logement gardé</dt><dd>départ à {String(w.home_km).replace(".", ",")} km</dd></>)}
        <dt className="text-muted-foreground">Guide</dt>
        <dd>{w.guide_slug ? <Link className="text-primary underline-offset-4 hover:underline" to={`/guides/${w.guide_slug}`}>/guides/{w.guide_slug}</Link> : "aucun"}</dd>
      </dl>
      <p className="whitespace-pre-line rounded-xl bg-muted/40 p-3 text-[15px] leading-relaxed">{w.body}</p>
      {w.photos?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {w.photos.map((src) => <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt="Photo envoyée" className="h-24 w-32 rounded-lg object-cover" /></a>)}
        </div>
      )}
      <label className="block space-y-1 text-sm font-semibold">
        Message à l'auteur (correction ou refus)
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={`Bonjour ${w.author_first_name ?? ""}, merci pour cette balade. Pouvez-vous préciser…`}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-normal"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button className="min-h-11" disabled={!!busy} onClick={() => decide("publiee")} data-testid="admin-walk-publish">Publier</Button>
        <Button variant="outline" className="min-h-11" disabled={!!busy || note.trim().length === 0} onClick={() => decide("a_corriger")}>Demander une correction</Button>
        <Button variant="ghost" className="min-h-11" disabled={!!busy || note.trim().length === 0} onClick={() => decide("refusee")}>Refuser</Button>
      </div>
      <p className="text-xs text-muted-foreground">Publier : 10 points à l'auteur, un message, la fiche et le guide remis en file Prerender.</p>
    </article>
  );
}

export default function AdminWalks() {
  const qc = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["admin-walks"], queryFn: fetchAdminWalkQueue });
  const rows = data ?? [];
  const oldest = rows[0];
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Balades"
        description="Les balades à relire : celles partagées par les membres et les balades du chien partagées dans un guide. Publier les ajoute au guide de la ville."
      />
      {isLoading && <LoadingState />}
      {error && <ErrorState detail={String((error as Error).message)} onRetry={() => void refetch()} />}
      {!isLoading && !error && rows.length === 0 && <EmptyState>Aucune balade en attente.</EmptyState>}
      {rows.length > 0 && (
        <p className="text-sm text-muted-foreground" data-testid="admin-walks-summary">
          {rows.length} en attente · plus ancienne : {oldest ? waitingLabel(oldest.updated_at) : ""}
        </p>
      )}
      <div className="space-y-4">
        {rows.map((w) => <WalkReviewCard key={w.id} w={w} onDone={() => void qc.invalidateQueries({ queryKey: ["admin-walks"] })} />)}
      </div>
    </div>
  );
}
