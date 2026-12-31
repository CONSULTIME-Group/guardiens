/** Lot ANN8 : brouillons rangés par ce qu'ils demandent : prêts, à compléter, départ passé. */
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { DraftFollowup } from "@/lib/admin/draftFollowup";
import { draftReadiness, type OwnerDraftContext } from "@/lib/admin/draftReadiness";
import { draftPhotoVerdict, type CoverTrace, type OwnerPhotos } from "@/lib/admin/draftPhotos";
import { chipOf, datesLabel, shortDay } from "@/lib/admin/listingBoard";
import { daysUntil } from "@/lib/admin/listingUrgency";
import { ownerAbsentDays } from "@/lib/admin/ownerAbsence";
import { properName } from "@/lib/admin/gestures";
import { BoardChip } from "./ListingsBoard";

interface Props {
  drafts: any[];
  contexts: Map<string, OwnerDraftContext>;
  followups: Map<string, DraftFollowup> | null;
  followupError: boolean;
  /** Lot PHOTO11 : null tant que les photos ne sont pas lues, "erreur" si la lecture échoue. */
  photoInfo: { photos: Map<string, OwnerPhotos>; traces: Map<string, CoverTrace> } | "erreur" | null;
  today: string;
  cityOf: (l: any) => string;
  renderCover: (l: any) => ReactNode;
  renderMenu: (l: any) => ReactNode;
  onWrite: (l: any, missing: string[], past: boolean) => void;
  onPublish: (l: any) => void;
  onRead: (l: any) => void;
}
const FIRST = 7;
/** Libellés courts, à la troisième personne : ceux du formulaire s'adressent au propriétaire. */
const MISSING: Record<string, string> = {
  title: "un titre", dates: "les dates", "desc-reason": "la raison du départ", "desc-expectations": "les attentes envers le gardien",
  photo: "une photo", city: "la commune", property: "le logement",
};

export const DraftsBoard = ({ drafts, contexts, followups, followupError, photoInfo, today, cityOf, renderCover, renderMenu, onWrite, onPublish, onRead }: Props) => {
  const [all, setAll] = useState(false);
  const rows = drafts.map((l) => {
    const r = draftReadiness(l, contexts.get(l.user_id), today);
    const missing = r.blocked === "no_city" ? [MISSING.city] : r.missing.map((m) => MISSING[m.id] ?? m.label);
    const photo = photoInfo && photoInfo !== "erreur" ? draftPhotoVerdict({
      photos: photoInfo.photos.get(l.user_id), cover: l.cover_photo_url, trace: photoInfo.traces.get(l.id),
      missesPhoto: !contexts.get(l.user_id)?.hasPhoto && !l.cover_photo_url,
      others: r.blocked ? 1 : r.missing.filter((m) => m.id !== "photo").length,
    }) : null;
    return { l, r, missing, photo, days: l.start_date ? daysUntil(l.start_date) : null };
  }).sort((a, b) => (a.days ?? 99_999) - (b.days ?? 99_999));
  type Row = (typeof rows)[number];
  const live = rows.filter((x) => x.r.blocked !== "past");
  const stopped = live.filter((x) => x.photo?.state === "bloque");
  const lacking = live.filter((x) => x.photo?.state === "manque").length;
  const free = live.filter((x) => x.photo?.state === "ok").length;
  const photoLine = (x: Row) => x.photo
    ? <p className={x.photo.state === "bloque" ? "font-medium text-destructive" : "text-muted-foreground"} data-testid="draft-photo">{x.photo.text}</p>
    : <p className="text-muted-foreground">{photoInfo === "erreur" ? "Photos : lecture indisponible" : "Lecture des photos…"}</p>;
  const ready = rows.filter((x) => x.r.ready);
  const past = rows.filter((x) => x.r.blocked === "past").reverse();
  const todo = rows.filter((x) => !x.r.ready && x.r.blocked !== "past");
  const shown = all ? todo : todo.slice(0, FIRST);

  const first = (l: any) => properName(l.owner?.first_name ?? "");
  const owner = (l: any) => {
    const away = ownerAbsentDays(l.owner?.last_seen_at);
    return `${first(l) || "Propriétaire"}${away ? `, dernière visite il y a ${away} jours` : ""}`;
  };
  const relance = (l: any) => {
    const f = followups?.get(l.id);
    if (!f) return followupError ? "Relances indisponibles" : "Lecture des relances…";
    if (f.productEmailsAllowed === false) return "Relances coupées par le propriétaire";
    return f.lastReminder ? `Relance du ${shortDay(f.lastReminder.created_at)}` : "Première relance à venir";
  };
  const write = (x: Row) => (
    <Button variant={x.days !== null && x.days >= 0 && x.days <= 3 ? "default" : "outline"} className="min-h-11 rounded-full" disabled={!x.l.user_id} onClick={() => onWrite(x.l, x.missing, x.r.blocked === "past")} data-testid="draft-write">
      {first(x.l) ? `Écrire à ${first(x.l)}` : "Écrire au propriétaire"}
    </Button>
  );
  const line = (x: Row) => {
    const chip = chipOf(x.days, x.l.start_date);
    return (
      <li key={x.l.id} className="flex flex-col gap-2 py-3.5 md:grid md:grid-cols-[1.3fr_1fr_1.4fr_250px] md:items-center md:gap-4" data-testid="draft-row">
        <div className="min-w-0">
          <p className="font-semibold text-foreground" title={x.l.title ?? undefined}>{cityOf(x.l)}</p>
          <p className="text-sm text-muted-foreground">{owner(x.l)}</p>
          {followups?.get(x.l.id)?.ownerHasPublished && <p className="text-sm text-muted-foreground">A déjà publié une autre annonce</p>}
        </div>
        <div className="space-y-1">
          <BoardChip tone={x.r.blocked === "past" || x.days === null ? "calm" : chip.chipTone}>{x.r.blocked === "past" ? "Départ passé" : x.days === null ? "Dates à choisir" : chip.chip}</BoardChip>
          {x.l.start_date && <p className="text-sm text-muted-foreground">{datesLabel(x.l.start_date, x.l.end_date)}</p>}
        </div>
        <div className="text-sm">
          {x.missing.length > 0 && !(x.missing.length === 1 && x.missing[0] === MISSING.photo && x.photo) && <p className="text-foreground">Il manque : {x.missing.join(", ")}</p>}
          {photoLine(x)}
          <p className="text-muted-foreground">{relance(x.l)}</p>
        </div>
        <div className="flex items-center gap-1.5 md:justify-end">{write(x)}{renderMenu(x.l)}</div>
      </li>
    );
  };

  return (
    <div className="space-y-8" data-testid="drafts-board">
      {photoInfo && photoInfo !== "erreur" && live.length > 0 && (
        <p className="text-[17px] text-foreground" data-testid="drafts-photo-summary">
          <strong className={stopped.length > 0 ? "font-semibold text-destructive" : "font-semibold"}>{stopped.length === 0 ? "Personne n'est arrêté par les photos seules." : stopped.length === 1 ? "1 personne est arrêtée par la photo seule." : `${stopped.length} personnes sont arrêtées par la photo seule.`}</strong>
          {" "}{lacking} sans photo, avec d'autres choses à compléter. {free} où les photos ne bloquent rien. Départs passés non comptés.
        </p>
      )}
      {ready.length > 0 && (
        <section className="space-y-3" data-testid="drafts-ready">
          <h2 className="font-heading text-2xl font-bold text-foreground">{ready.length > 1 ? "Prêts" : "Prêt"} à publier · {ready.length}</h2>
          <ul className="space-y-3">
            {ready.map((x) => (
              <li key={x.l.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4">
                {renderCover(x.l)}
                <div className="min-w-0 flex-[1_1_220px]">
                  <p className="font-semibold text-foreground">{cityOf(x.l)}</p>
                  <p className="text-sm text-muted-foreground">{owner(x.l)}</p>
                  <p className="text-sm text-muted-foreground">{datesLabel(x.l.start_date, x.l.end_date)} · {relance(x.l)}</p>
                  <div className="text-sm">{photoLine(x)}</div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button variant="outline" className="min-h-11 rounded-full" onClick={() => onRead(x.l)}>Relire l'annonce</Button>
                  <Button className="min-h-11 rounded-full" onClick={() => onPublish(x.l)} data-testid="publish-on-behalf">Publier à sa place</Button>
                  {renderMenu(x.l)}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="space-y-2" data-testid="drafts-todo">
        <h2 className="font-heading text-2xl font-bold text-foreground">À compléter · {todo.length}</h2>
        <ul className="divide-y divide-border border-t border-border">{shown.map(line)}</ul>
        {todo.length > shown.length && (
          <Button variant="outline" className="min-h-11 rounded-full" onClick={() => setAll(true)}>Voir les {todo.length - shown.length} suivants</Button>
        )}
      </section>
      {past.length > 0 && (
        <details data-testid="drafts-past">
          <summary className="flex min-h-11 cursor-pointer items-center font-heading text-xl font-bold text-foreground">Départ passé · {past.length}</summary>
          <p className="text-sm text-muted-foreground">Le geste utile : proposer de nouvelles dates.</p>
          <ul className="divide-y divide-border">{past.map(line)}</ul>
        </details>
      )}
    </div>
  );
};
