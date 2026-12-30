/** Lot PER3 : le capitaine fixe l'heure et le lieu. Le jour appartient au groupe ; à égalité, il tranche. */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LINK } from "@/components/perrons/PerronUI";
import { answerCaptain, fixOuting } from "@/lib/perronRoomData";
import { captainDays, dayLabel, freeOn, meIn, roomRefusal, weekday, type Room } from "@/lib/perronRoom";
import { count, monthName } from "@/lib/perrons";
import { FIELD, NOTE, Portrait, TEXT, TITLE } from "./RoomParts";

const Ring = () => (
  <svg aria-hidden="true" viewBox="0 0 92 84" preserveAspectRatio="none" fill="none" stroke="#B4653A" strokeWidth="2.600" strokeLinecap="round" className="absolute inset-0 h-full w-full">
    <path d="M58 7C38 1 13 10 7 34c-6 24 14 42 40 42 24 0 41-16 39-38C84 17 66 5 40 6" />
  </svg>
);

function DayTile({ room, day, on, big, onPick }: { room: Room; day: string; on: boolean; big?: boolean; onPick?: () => void }) {
  const free = freeOn(room, day);
  const inner = (
    <>
      <span className="text-base text-muted-foreground">{weekday(day)}</span>
      <span className={cn("relative flex flex-col items-center justify-center", big ? "h-[112px] w-[124px]" : "h-[86px] w-[96px]")}>
        {on && <Ring />}
        <span className={cn("font-heading font-semibold leading-none", big ? "text-[54px]" : "text-[40px]", on ? "text-primary" : "text-foreground")}>{Number(day.slice(8))}</span>
        <span className="font-heading text-base italic text-muted-foreground">{monthName(day)}</span>
      </span>
      <span className="flex pl-2">{free.map((p) => <Portrait key={p.id} person={p} size={34} className="-ml-2" />)}</span>
      <span className="text-[15px] text-muted-foreground">{count(free.length, "personne", "personnes")}</span>
    </>
  );
  const box = "flex min-w-[104px] flex-col items-center gap-1.5";
  return onPick
    ? <button type="button" role="radio" aria-checked={on} aria-label={`${dayLabel(day)}, ${count(free.length, "personne", "personnes")}`} onClick={onPick} className={cn(box, "rounded-2xl p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>{inner}</button>
    : <div className={box}>{inner}</div>;
}

export default function FixPanel({ room, onDone, onRefused }: { room: Room; onDone: () => void; onRefused: () => void }) {
  const days = captainDays(room);
  const best = room.best_days.length > 0;
  // Le brassard m'est proposé, ou je le porte : je peux le rendre. Libre, il n'est encore à personne.
  const mine = room.captain_offered_to_me || (!!room.captain && room.captain === meIn(room)?.id);
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked && days.includes(picked) ? picked : days.length === 1 ? days[0] : null;
  const [time, setTime] = useState("");
  const [place, setPlace] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (act: () => Promise<{ ok: boolean; reason?: string }>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await act();
    setBusy(false);
    if (r.ok) onDone();
    else { setError(roomRefusal(r.reason)); onRefused(); }
  };

  if (days.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4" data-testid="room-fix">
        <h2 className={TITLE}>Il manque un jour commun.</h2>
        <p className={TEXT}>Écrivez au groupe : dès qu'un jour convient à deux personnes, vous pourrez fixer le rendez-vous.</p>
        {mine && <button type="button" className={LINK} disabled={busy} onClick={() => void run(() => answerCaptain(room.id, false))}>{room.captain_offered_to_me ? "Je passe mon tour" : "J'ai un empêchement"}</button>}
        {error && <p role="alert" className="text-base text-destructive">{error}</p>}
      </div>
    );
  }
  return (
    <form className="flex flex-col items-start gap-5" data-testid="room-fix" onSubmit={(e) => { e.preventDefault(); if (day) void run(() => fixOuting(room.id, day, time, place)); }}>
      <h2 className={TITLE}>{best && days.length === 1 ? "Capitaine, le groupe a choisi son jour." : "Capitaine, à vous de trancher."}</h2>
      {days.length > 1 && <p className={TEXT}>{best ? `${count(days.length, "jour arrive", "jours arrivent")} à égalité.` : "Choisissez le jour où quelqu'un vous rejoint."}</p>}
      {days.length === 1 ? <DayTile room={room} day={days[0]} on big />
        : <div role="radiogroup" aria-label="Le jour" className="flex flex-wrap gap-2">{days.map((d) => <DayTile key={d} room={room} day={d} on={day === d} onPick={() => setPicked(d)} />)}</div>}
      <label className="w-full max-w-md font-heading text-xl font-semibold">On part à quelle heure ?
        <input type="time" required step={300} value={time} onChange={(e) => setTime(e.target.value)} className={FIELD} />
      </label>
      <label className="w-full max-w-md font-heading text-xl font-semibold">On se retrouve où ?
        <input type="text" required minLength={2} maxLength={120} value={place} onChange={(e) => setPlace(e.target.value)} placeholder="La mairie, une gare, un parking" className={cn(FIELD, "placeholder:text-muted-foreground/70")} />
        <span className={cn(NOTE, "mt-1.5 block font-body font-normal")}>Un lieu public, facile à trouver. Il sera visible de tous.</span>
      </label>
      <p className={NOTE}>La sortie est publiée à votre nom : votre prénom, votre badge d'identité et la date de votre inscription y sont visibles de tous.</p>
      <Button type="submit" size="lg" className="px-10 text-lg" disabled={!day || !time || place.trim().length < 2 || busy} aria-busy={busy || undefined}>Fixer la sortie</Button>
      {mine && <button type="button" className={LINK} disabled={busy} onClick={() => void run(() => answerCaptain(room.id, false))}>{room.captain_offered_to_me ? "Je passe mon tour" : "J'ai un empêchement"}</button>}
      {error && <p role="alert" className="text-base text-destructive">{error}</p>}
      <p className={NOTE}>{best ? "Le jour va au plus grand nombre. En cas d'empêchement, le brassard passe à quelqu'un d'autre." : "Les personnes libres ce jour-là sont inscrites d'office, et peuvent libérer leur place."}</p>
    </form>
  );
}
