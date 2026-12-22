/**
 * Lot ENT8 : besoins d'entraide en cours, rangés en trois groupes (missionBoard.ts).
 * Même contenu sur ordinateur et téléphone ; les gestes sont portés par la page.
 */
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Scissors } from "lucide-react";
import { MISSION_SPOT_SMALL } from "@/components/entraide/missionSpotImages";
import { missionSpotKey } from "@/lib/missionSpot";
import { storageImageUrl } from "@/lib/storageImage";
import { missionActionLabel, missionDates, type MissionFollow, type MissionLine } from "@/lib/admin/missionBoard";
import { ownerAbsentDays } from "@/lib/admin/ownerAbsence";
import { BoardChip } from "../listings/ListingsBoard";

export interface MissionRow {
  mission: any;
  follow: MissionFollow;
  line: MissionLine;
  title: string;
  author: string;
  city: string;
  isNew: boolean;
}

interface Props {
  rows: MissionRow[];
  isMobile: boolean;
  renderMenu: (row: MissionRow) => ReactNode;
  onAction: (row: MissionRow) => void;
}

const SEWING = /\b(coud|coutur|ourlet|rideau)/i;

/** Photo du besoin, sinon la gouache de sa catégorie. */
export const MissionThumb = ({ mission }: { mission: any }) => {
  const box = "h-[74px] w-[74px] shrink-0 rounded-xl bg-muted";
  const photo = Array.isArray(mission.photos) ? mission.photos.find((p: unknown) => typeof p === "string" && p) : null;
  if (photo) return <img src={storageImageUrl(photo, { width: 160, height: 160 })} alt="" loading="lazy" className={`${box} object-cover`} />;
  if (SEWING.test(mission.title ?? "")) return <span aria-hidden="true" className={`${box} flex items-center justify-center text-secondary`}><Scissors className="h-8 w-8" strokeWidth={1.5} /></span>;
  return <img src={MISSION_SPOT_SMALL[missionSpotKey(mission.category, mission.title, mission.description)]} alt="" loading="lazy" className={`${box} object-contain`} />;
};

export const EntraideBoard = ({ rows, isMobile, renderMenu, onAction }: Props) => {
  const todo = rows.filter((r) => r.line.group === "todo");
  const where = (r: MissionRow) => {
    const away = ownerAbsentDays(r.mission.poster?.last_seen_at);
    return [`${r.author || "Membre"}${r.city ? `, ${r.city}` : ""}`, away ? `dernière visite il y a ${away} jours` : "", missionDates(r.mission)].filter(Boolean).join(" · ");
  };
  const name = (r: MissionRow) => (
    <p className="line-clamp-2 font-semibold leading-snug text-foreground" title={r.title}>
      {r.title}{r.isNew && <span className="ml-2 rounded-xl bg-primary/10 px-2 py-0.5 text-[13px] font-semibold text-primary">Nouveau</span>}
    </p>
  );
  const action = (r: MissionRow, wide = false) => r.line.action && (
    <Button variant={r.line.strong ? "default" : "outline"} className={`min-h-11 rounded-full ${wide ? "flex-1 whitespace-normal" : "whitespace-nowrap"}`} onClick={() => onAction(r)} data-testid="mission-action" data-action={r.line.action}>
      {missionActionLabel(r.line, r.author, r.follow)}
    </Button>
  );

  const quiet = (group: "waiting" | "moving", title: string, hint: string) => {
    const list = rows.filter((r) => r.line.group === group);
    return (
      <section className="rounded-2xl border border-border bg-card p-5" data-testid={`mission-${group}`}>
        <h2 className="font-heading text-xl font-bold text-foreground">{title} · {list.length}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
        {list.length > 0 && (
          <ul className="mt-3 divide-y divide-border border-t border-border">
            {list.map((r) => (
              <li key={r.mission.id} className="flex items-center gap-3 py-3" data-testid="mission-line">
                <div className="min-w-0 flex-1">
                  {name(r)}
                  <p className="text-sm text-muted-foreground">{where(r)}</p>
                  <p className="text-sm text-muted-foreground">{group === "waiting" ? `${r.line.chip}. ${r.line.lastGesture}` : r.line.detail}</p>
                  {group === "waiting" && <p className="mt-1"><BoardChip tone="calm">{r.line.returnLabel}</BoardChip></p>}
                </div>
                {renderMenu(r)}
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  };

  return (
    <div className="space-y-6" data-testid="mission-board">
      <section className="space-y-3" data-testid="mission-todo">
        <h2 className="font-heading text-2xl font-bold text-foreground">À vous de jouer · {todo.length}</h2>
        {todo.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">Tout est fait. Les besoins remontent ici à leur date de retour.</p>
        ) : isMobile ? (
          <div className="divide-y divide-border border-t border-border">
            {todo.map((r) => (
              <article key={r.mission.id} className="space-y-2.5 py-3.5" data-testid="mission-row">
                <div className="flex items-start gap-3">
                  <MissionThumb mission={r.mission} />
                  <div className="min-w-0 flex-1 space-y-1">
                    {name(r)}
                    <p className="text-sm text-muted-foreground">{where(r)}</p>
                    <BoardChip tone={r.line.chipTone}>{r.line.chip}</BoardChip>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{r.line.detail}{r.follow.gestureKind ? `. ${r.line.lastGesture}` : ""}</p>
                <div className="flex items-center gap-1.5">{action(r, true)}{renderMenu(r)}</div>
              </article>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[900px] table-fixed text-left">
              <thead>
                <tr className="text-sm text-muted-foreground">
                  <th scope="col" className="w-[106px] px-4 py-3"><span className="sr-only">Photo</span></th>
                  <th scope="col" className="px-4 py-3 font-semibold">Besoin</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Ce qui se passe</th>
                  <th scope="col" className="w-[15%] px-4 py-3 font-semibold">Dernier geste</th>
                  <th scope="col" className="w-[290px] px-4 py-3"><span className="sr-only">Geste conseillé</span></th>
                </tr>
              </thead>
              <tbody>
                {todo.map((r) => (
                  <tr key={r.mission.id} className="border-t border-border" data-testid="mission-row">
                    <td className="px-4 py-3.5"><MissionThumb mission={r.mission} /></td>
                    <th scope="row" className="px-4 py-3.5 font-normal">{name(r)}<p className="mt-0.5 text-sm text-muted-foreground">{where(r)}</p></th>
                    <td className="space-y-1 px-4 py-3.5"><BoardChip tone={r.line.chipTone}>{r.line.chip}</BoardChip><p className="text-sm text-muted-foreground">{r.line.detail}</p></td>
                    <td className="px-4 py-3.5 text-sm text-muted-foreground">{r.line.lastGesture}</td>
                    <td className="px-4 py-3.5"><div className="flex items-center justify-end gap-1.5">{action(r)}{renderMenu(r)}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {quiet("waiting", "En attente d'une réponse", "Votre geste est fait. Le besoin remonte seul à la date prévue.")}
        {quiet("moving", "Suit son cours", "L'auteur et la personne qui aide se répondent, ou le besoin vient d'être publié.")}
      </div>
    </div>
  );
};
