/** Lot PER3 : l'étape du moment, en tête du groupe. */
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Link } from "@/lib/router-compat";
import { LINK } from "@/components/perrons/PerronUI";
import { count, monthName } from "@/lib/perrons";
import { outingDateLabel, outingPath } from "@/lib/outings";
import { joinOuting } from "@/lib/outingsData";
import { answerCaptain, answerRequest, postpone, sorry, type GestureResult } from "@/lib/perronRoomData";
import { mapsUrl, nameOf, outingIcs, personOf, roomRefusal, stageOf, waitingFor, type Room } from "@/lib/perronRoom";
import { sitterProfileHref } from "@/lib/sitterProfileV2";
import { Armband, NOTE, Portrait, StageBand, TEXT } from "./RoomParts";

interface Props { room: Room; onChanged: () => void; onAnswer: () => void; onFix: () => void; onInvite: () => void }

export default function Stage({ room, onChanged, onAnswer, onFix, onInvite }: Props) {
  const [busy, setBusy] = useState(false);
  const run = async (act: () => Promise<GestureResult | { ok: boolean; reason?: string }>, done?: string) => {
    if (busy) return;
    setBusy(true);
    const r = await act();
    setBusy(false);
    if (r.ok) { if (done) toast.success(done); } else toast.error(roomRefusal(r.reason));
    onChanged();
  };
  const main = "px-10 text-lg";
  const stage = stageOf(room);
  const request = room.status === "open" || room.status === "waiting" ? room.requests.find((r) => r.my_answer === null) : undefined;

  if (request && stage !== "offer") {
    const n = nameOf(request);
    return (
      <StageBand title={`${n} aimerait venir.`}>
        {request.message && <p className={TEXT}>« {request.message} »</p>}
        <div className="flex items-center gap-3.5"><Portrait person={request} size={56} /><span className="text-base">{request.verified ? "Identité vérifiée" : "Membre de Guardiens"}<br /><Link to={sitterProfileHref(request.user_id, "sortie")} className={LINK}>Son profil</Link></span></div>
        <Button size="lg" className={main} disabled={busy} onClick={() => void run(() => answerRequest(request.id, true), `${n} rejoint le groupe.`)}>Bienvenue</Button>
        <button type="button" className={LINK} disabled={busy} onClick={() => void run(() => answerRequest(request.id, false))}>Une prochaine fois</button>
        <p className={NOTE}>Un seul oui suffit. {n} lira les messages à partir de son arrivée.</p>
      </StageBand>
    );
  }

  switch (stage) {
    case "closed":
      return <StageBand title="Ce groupe est fermé."><p className={TEXT}>D'autres idées vous attendent près de chez vous.</p><Button asChild size="lg" className={main}><Link to="/sorties">Voir les sorties</Link></Button></StageBand>;
    case "waiting":
      return (
        <StageBand title="Votre envie est notée.">
          <p className={TEXT}>On vous prévient dès qu'une deuxième personne dit oui{room.scope === "near" ? ", à 30 km à la ronde" : ""}.</p>
          <Button size="lg" className={main} onClick={onInvite}>Inviter quelqu'un</Button>
          {room.can_postpone && <button type="button" className={LINK} disabled={busy} onClick={() => void run(() => postpone(room.id), "L'idée passe au mois suivant.")}>Plutôt le mois suivant</button>}
        </StageBand>
      );
    case "answer":
      return (
        <StageBand title={`${count(room.people.length, "personne", "personnes")} dans le groupe. Quand partez-vous ?`}>
          <p className={TEXT}>{room.people.length > 2 ? "Donnez vos jours et votez pour un capitaine. Deux minutes." : "Donnez vos jours : le premier qui vous va à tous les deux l'emporte."}</p>
          <Button size="lg" className={main} onClick={onAnswer}>Donner mes jours</Button>
        </StageBand>
      );
    case "wait":
      return <StageBand title="Vos jours sont donnés." tone="sage"><p className={TEXT}>{waitingFor(room)}</p><button type="button" className={LINK} onClick={onAnswer}>Changer mes réponses</button></StageBand>;
    case "asking":
      return <StageBand title="Le groupe a voté." tone="sage"><p className={TEXT}>Le brassard est proposé. Le rendez-vous arrive ensuite.</p></StageBand>;
    case "captain_works":
      return <StageBand title={`Capitaine ${nameOf(personOf(room, room.captain))} prépare le rendez-vous.`} tone="sage"><p className={TEXT}>L'heure et le lieu arrivent. Une notification vous préviendra.</p><button type="button" className={LINK} onClick={onAnswer}>Changer mes jours</button></StageBand>;
    case "offer":
      return (
        <StageBand title="Le groupe vous choisit. Vous prenez le brassard ?">
          <Armband size={74} />
          <p className={TEXT}>Vous fixez l'heure et le lieu du départ, et veillez à l'ambiance.</p>
          <Button size="lg" className={main} disabled={busy} onClick={() => void run(async () => { const r = await answerCaptain(room.id, true); if (r.ok) onFix(); return r; })}>Je prends le brassard</Button>
          <button type="button" className={LINK} disabled={busy} onClick={() => void run(() => answerCaptain(room.id, false))}>Je passe mon tour</button>
          <p className={NOTE}>Vous êtes la seule personne prévenue. Si vous passez votre tour, on demande à la suivante, sans en parler aux autres.</p>
        </StageBand>
      );
    case "fix":
      return <StageBand title="Capitaine, à vous de jouer."><p className={TEXT}>Il reste à donner l'heure et le lieu.</p><Button size="lg" className={main} onClick={onFix}>Fixer la sortie</Button></StageBand>;
    case "brassard":
      return (
        <StageBand title="Le brassard est libre.">
          <Armband size={74} />
          <p className={TEXT}>{room.outing ? `La sortie tient : ${outingDateLabel(room.outing.starts_at)}, ${room.outing.place}. Qui veille sur le groupe ?` : "Qui fixe l'heure et le lieu ?"}</p>
          <Button size="lg" className={main} disabled={busy} onClick={() => void run(async () => { const r = await answerCaptain(room.id, true); if (r.ok && !room.outing) onFix(); return r; })}>Je le prends</Button>
        </StageBand>
      );
    case "past":
      return (
        <StageBand title="C'était bien ?" tone="sage">
          <p className={TEXT}>La conversation reste ouverte une semaine après la sortie.</p>
          <Button asChild size="lg" className={main}><Link to="/sorties">On remet ça</Link></Button>
        </StageBand>
      );
    default: {
      const o = room.outing;
      if (!o) return null;
      const agenda = () => {
        const url = URL.createObjectURL(new Blob([outingIcs(o, `${window.location.origin}${outingPath(o.slug)}`)], { type: "text/calendar;charset=utf-8" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "sortie-guardiens.ics";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10_000);
      };
      return (
        <StageBand title={outingDateLabel(o.starts_at).replace(/(\d+) (\p{L}+)/u, "$1\u00a0$2")} tone="sage">
          <p className={TEXT}>{o.place}. {o.going ? "Votre place est prise." : o.left > 0 ? "Votre place vous attend." : "La sortie est complète."}</p>
          {o.going ? <Button size="lg" className={main} onClick={agenda}>Ajouter à mon agenda</Button>
            : o.left > 0 ? <Button size="lg" className={main} disabled={busy} onClick={() => void run(() => joinOuting(o.id, "site"), "Votre place est prise.")}>Je viens</Button> : null}
          <div className="flex flex-wrap gap-x-6">
            <a href={mapsUrl(o, room.place_label)} target="_blank" rel="noopener noreferrer" className={LINK}>Y aller</a>
            {o.going && <ConfirmDialog trigger={<button type="button" className={LINK}>Ça ne me convient pas</button>} title="Libérer votre place ?" description="Le groupe est prévenu, sans motif. Vous restez dans la conversation." confirmLabel="Libérer ma place" onConfirm={() => run(() => sorry(room.id, true), "Votre place est libérée.")} />}
          </div>
        </StageBand>
      );
    }
  }
}

export const roomWhen = (room: Room) => `En ${monthName(room.month)} ${room.month.slice(0, 4)}`;
