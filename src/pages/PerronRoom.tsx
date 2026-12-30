/**
 * Lot PER3 (30/12/2026, maquettes https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp, versions 16 et 17) :
 * l'écran du groupe. Une étape à la fois en haut, la conversation toujours là. Réservé aux personnes du groupe,
 * derrière le drapeau « perrons » (l'équipe voit l'aperçu).
 */
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import PageMeta from "@/components/PageMeta";
import LoadFailed from "@/components/shared/LoadFailed";
import BlockMemberDialog from "@/components/members/BlockMemberDialog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useParams } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { usePerronsEnabled } from "@/hooks/usePerronsEnabled";
import { LINK } from "@/components/perrons/PerronUI";
import AnswerPanel from "@/components/perrons/room/AnswerPanel";
import FixPanel from "@/components/perrons/room/FixPanel";
import ReportSheet, { type ReportTarget } from "@/components/perrons/room/ReportSheet";
import Stage, { roomWhen } from "@/components/perrons/room/Stage";
import Thread from "@/components/perrons/room/Thread";
import { NOTE, Portrait, TEXT, TITLE } from "@/components/perrons/room/RoomParts";
import { fetchRoom, groupNews, leaveRoom, markSeen, postpone } from "@/lib/perronRoomData";
import { ROOM_REFRESH_MS, dayLabel, nameOf, peopleLine, roomRefusal, stageOf, whoGoes, type Room, type RoomPerson } from "@/lib/perronRoom";
import { activityLabel, capital, isNamedActivity } from "@/lib/perrons";
import { sitterProfileHref } from "@/lib/sitterProfileV2";

type View = "room" | "answer" | "fix" | "settings";
/** « Une randonnée près de Lyon en février 2027 » : le titre court garde l'activité. */
const shortTitle = (room: Room) => (isNamedActivity(room.activity) ? activityLabel(room.activity) : capital(room.title.replace(/ (près d|à |au |aux ).*$/, "")));

function Settings({ room, onInvite, onLeft, onChanged }: { room: Room; onInvite: () => void; onLeft: () => void; onChanged: () => void }) {
  const act = async (name: "leave" | "postpone") => {
    const r = name === "leave" ? await leaveRoom(room.id) : await postpone(room.id);
    if (!r.ok) { toast.error(roomRefusal(r.reason)); return; }
    if (name === "leave") onLeft(); else { toast.success("L'idée passe au mois suivant."); onChanged(); }
  };
  const alone = room.people.length === 1;
  const live = room.status === "open" || room.status === "waiting";
  return (
    <div className="flex flex-col items-start gap-4" data-testid="room-settings">
      <h2 className={TITLE}>Réglages du groupe</h2>
      <p className={TEXT}>{room.capacity} places au plus.{live ? ` Sans date, le groupe se ferme après le ${dayLabel(room.closes_on).toLowerCase()}.` : ""}</p>
      <div className="flex flex-col items-start">
        {room.status !== "closed" && <button type="button" className={LINK} onClick={onInvite}>Inviter quelqu'un</button>}
        {live && room.can_postpone && <button type="button" className={LINK} onClick={() => void act("postpone")}>Garder l'idée pour le mois suivant</button>}
        <ConfirmDialog trigger={<button type="button" className={LINK}>{alone ? "Retirer mon envie" : "Quitter le groupe"}</button>} title={alone ? "Retirer votre envie ?" : "Quitter le groupe ?"} description={alone ? "Le groupe se ferme. Vous pourrez en proposer un autre quand vous voulez." : "Votre place se libère tout de suite. Les autres voient votre départ, sans explication."} confirmLabel={alone ? "Retirer" : "Quitter"} onConfirm={() => act("leave")} />
      </div>
      <MailSwitch />
      <p className={NOTE}>Pour signaler ou bloquer quelqu'un, touchez son portrait. Chaque message porte aussi son propre signalement.</p>
    </div>
  );
}

function PersonSheet({ person, onClose, onBlock, onReport }: { person: RoomPerson | null; onClose: () => void; onBlock: (p: RoomPerson) => void; onReport: (p: RoomPerson) => void }) {
  const n = nameOf(person);
  return (
    <Dialog open={!!person} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-sm">
        {person && (
          <>
            <DialogHeader className="flex-row items-center gap-4 text-left">
              <Portrait person={person} size={72} />
              <div><DialogTitle className="font-heading text-[26px]">{n}</DialogTitle><DialogDescription className="text-base">{person.verified ? "Identité vérifiée" : "Membre de Guardiens"}{person.with_dog ? ", vient avec son chien" : ""}</DialogDescription></div>
            </DialogHeader>
            <Link to={sitterProfileHref(person.id, "sortie")} className={LINK}>Voir son profil</Link>
            <div className="flex flex-col items-start border-t border-border pt-2">
              <button type="button" className={LINK} onClick={() => onBlock(person)}>Bloquer {n}</button>
              <button type="button" className={LINK} onClick={() => onReport(person)}>Signaler {n}</button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

const People = ({ people, room, onOpen }: { people: RoomPerson[]; room: Room; onOpen: (p: RoomPerson) => void }) => (
  <ul className="flex list-none flex-wrap gap-x-1 gap-y-3 p-0 lg:gap-x-2">
    {people.map((p) => (
      <li key={p.id}>
        {p.me ? <span className="flex w-[64px] flex-col items-center gap-1"><Portrait person={p} size={54} captain={room.captain === p.id} /><span className="text-[15px]">Vous</span></span> : (
          <button type="button" onClick={() => onOpen(p)} aria-label={`${nameOf(p)} : profil, bloquer, signaler`} className="flex w-[64px] flex-col items-center gap-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Portrait person={p} size={54} captain={room.captain === p.id} /><span className="max-w-full truncate text-[15px] underline underline-offset-4">{nameOf(p)}</span>
          </button>
        )}
      </li>
    ))}
  </ul>
);

/** Les rappels par email, pour tous mes groupes. Le rendez-vous et ce qui demande un geste arrivent toujours. */
function MailSwitch() {
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { let stale = false; void groupNews().then((v) => { if (!stale) setOn(v); }); return () => { stale = true; }; }, []);
  if (on === null) return null;
  const change = async (next: boolean) => {
    setBusy(true);
    const saved = await groupNews(next);
    setBusy(false);
    if (saved === null) toast.error("Le réglage n'a pas pu s'enregistrer. Réessayez dans un instant."); else setOn(saved);
  };
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base leading-relaxed">
      <input type="checkbox" checked={on} disabled={busy} onChange={(e) => void change(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-primary" />
      <span>Recevoir les rappels et le résumé des messages par email, pour tous mes groupes. Le rendez-vous et ses changements arrivent toujours.</span>
    </label>
  );
}

const PerronRoom = () => {
  const { slug = "" } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const client = useQueryClient();
  const { enabled, loading, preview } = usePerronsEnabled();
  const key = ["perron-room", slug, user?.id ?? null];
  const { data: room, isPending, isError, refetch } = useQuery({ queryKey: key, queryFn: () => fetchRoom(slug), enabled: enabled && !!user?.id, refetchInterval: ROOM_REFRESH_MS });
  const [view, setView] = useState<View>("room");
  const [person, setPerson] = useState<RoomPerson | null>(null);
  const [report, setReport] = useState<ReportTarget | null>(null);
  const [block, setBlock] = useState<{ id: string; name: string } | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const inside = !!room && room !== "outside";

  useEffect(() => { if (inside) void Promise.resolve(markSeen(slug)).catch(() => {}); }, [inside, slug]);
  useEffect(() => { if (view !== "room") top.current?.focus(); }, [view]);

  if (loading || (enabled && isPending)) return <div className="mx-auto max-w-2xl space-y-4 px-5 py-6" aria-busy="true"><Skeleton className="h-12 w-3/4" /><Skeleton className="h-44 w-full" /><Skeleton className="h-28 w-full" /></div>;
  if (isError && !room) return <div className="mx-auto max-w-2xl px-5 py-10"><LoadFailed what="Le groupe n'a pas pu s'afficher." onRetry={() => void refetch()} /></div>;
  if (!enabled || !room || room === "outside") {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-start gap-4 px-5 py-10">
        <PageMeta title="Un groupe de sortie" description="Un groupe réservé à ses membres." noindex />
        <h1 className={TITLE}>Ce groupe est réservé à ses membres.</h1>
        <p className={TEXT}>Les sorties près de chez vous, elles, sont ouvertes à tous.</p>
        <Button asChild size="lg"><Link to="/sorties">Voir les sorties</Link></Button>
      </div>
    );
  }

  const stage = stageOf(room);
  const who = whoGoes(room);
  const refresh = () => { void client.invalidateQueries({ queryKey: ["perron-room", slug] }); void client.invalidateQueries({ queryKey: ["perron-thread", room.id] }); void client.invalidateQueries({ queryKey: ["perron-idea"] }); };
  const back = () => { setView("room"); refresh(); };
  const left = () => { refresh(); toast.success("Vous avez quitté le groupe."); navigate("/sorties"); };
  const invite = async () => {
    const url = `${window.location.origin}/sorties`;
    const text = `${room.title}, avec Guardiens. Vous venez ?`;
    try {
      if (navigator.share) { await navigator.share({ title: room.title, text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      toast.success("Votre invitation est copiée : collez-la où vous voulez.");
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") toast.error("L'invitation n'a pas pu être copiée.");
    }
  };
  // Une étape passée entre-temps referme son panneau.
  const shown: View = (view === "answer" && room.status !== "open") || (view === "fix" && !(stage === "fix" || stage === "offer" || (stage === "brassard" && !room.outing))) ? "room" : view;

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-28 pt-4 text-foreground sm:px-8" data-testid="perron-room">
      <PageMeta title={room.title} description="Un groupe réservé à ses membres." noindex />
      {preview && <p role="status" className="mb-4 rounded-xl bg-accent/40 px-4 py-3 text-base">Aperçu réservé à l'équipe : les groupes s'ouvrent à tous avec le réglage « perrons ».</p>}
      <header ref={top} tabIndex={-1} className="flex items-center justify-between gap-2 focus:outline-none">
        {shown === "room"
          ? <Link to="/sorties" aria-label="Retour aux sorties" className="-ml-3 flex h-11 w-11 items-center justify-center rounded-full text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronLeft className="h-6 w-6" aria-hidden="true" /></Link>
          : <button type="button" aria-label="Retour au groupe" onClick={() => setView("room")} className="-ml-3 flex h-11 w-11 items-center justify-center rounded-full text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronLeft className="h-6 w-6" aria-hidden="true" /></button>}
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-heading text-xl font-semibold leading-tight">{shortTitle(room)}</h1>
          <p className="truncate text-[15px] text-muted-foreground">{roomWhen(room)}, {room.scope === "near" ? "autour de" : "à"} {room.place_label}</p>
        </div>
        {shown === "room" && <button type="button" className={LINK} onClick={() => setView("settings")}>Réglages</button>}
      </header>

      {shown !== "room" ? (
        <div className="mt-6 max-w-xl">
          {shown === "answer" && <AnswerPanel key={room.month} room={room} onDone={back} onRefused={refresh} />}
          {shown === "fix" && <FixPanel room={room} onDone={back} onRefused={refresh} />}
          {shown === "settings" && <Settings room={room} onInvite={() => void invite()} onLeft={left} onChanged={back} />}
        </div>
      ) : (
        <div className="mt-4 grid items-start gap-x-14 gap-y-6 lg:grid-cols-[400px_1fr]">
          <div className="flex flex-col gap-6">
            <Stage room={room} onChanged={refresh} onAnswer={() => setView("answer")} onFix={() => setView("fix")} onInvite={() => void invite()} />
            <section aria-label="Qui est là">
              <People people={who.going} room={room} onOpen={setPerson} />
              <p className="mt-2 text-base text-muted-foreground">{peopleLine(room)}</p>
              {who.others.length > 0 && <><p className="mb-2 mt-4 text-base text-muted-foreground">Dans la conversation</p><People people={who.others} room={room} onOpen={setPerson} /></>}
              {room.blocked.length > 0 && <p className="mt-1 text-base">{room.people.filter((p) => room.blocked.includes(p.id)).map(nameOf).join(", ")} : vous avez bloqué cette personne, ses messages vous sont masqués. Elle peut venir le jour de la sortie.</p>}
            </section>
          </div>
          <div className="lg:rounded-[28px] lg:bg-accent/30 lg:p-7"><Thread room={room} onReport={(m) => setReport({ person: m.user_id, name: nameOf(m), message: { id: m.id, body: m.body } })} /></div>
        </div>
      )}

      <PersonSheet person={person} onClose={() => setPerson(null)} onBlock={(p) => { setPerson(null); setBlock({ id: p.id, name: nameOf(p) }); }} onReport={(p) => { setPerson(null); setReport({ person: p.id, name: nameOf(p) }); }} />
      {user?.id && <ReportSheet target={report} reporter={user.id} onClose={() => setReport(null)} onBlock={(t) => setBlock({ id: t.person, name: t.name })} />}
      <BlockMemberDialog userId={block?.id} name={block?.name ?? "ce membre"} open={!!block} onOpenChange={(o) => { if (!o) setBlock(null); }} onBlocked={refresh} />
    </div>
  );
};

export default PerronRoom;
